import { copyOutput as cp } from './lib/copy-output.mjs';
import { createHash } from "node:crypto";
import { access, copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { assertApprovedCopy } from "./lib/approved-copy.mjs";
import {
  PUBLICATION_PATH,
  assertValidPublication,
  canonicalizePublication,
  parsePublicationBytes,
  parsePublicationText
} from "./lib/investments.mjs";
import {
  derivedEvidence,
  escapeHtml,
  injectInvestments,
  renderHomeProofStrip,
  renderInvestments
} from "./lib/render-investments.mjs";
import { previousDistinctPublicationText } from "./lib/publication-history.mjs";
import { assertInvestmentsDirectory, assertStaticDirectory, STATIC_OUTPUT_ALLOWLIST } from "./lib/repository-boundary.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = resolve(ROOT, "dist");
const RELEASE = resolve(ROOT, ".release");
const TEMPLATE = resolve(ROOT, "src/site.template.html");
const CONTENT = resolve(ROOT, "src/content/approved-public-content.html");
const META = resolve(ROOT, "src/content/site-meta.json");
const SLEEVES = resolve(ROOT, "src/content/investment-sleeves.json");
const V3_WORK_ORDER = resolve(ROOT, "src/content/v3-work-order.json");
const STYLES = resolve(ROOT, "src/styles/site.css");
const CLIENT = resolve(ROOT, "src/scripts/site.js");
const SITES_WORKER = resolve(ROOT, "scripts/sites-worker.mjs");
const STATIC = resolve(ROOT, "src/static");
const IDENTITY_ASSETS = Object.freeze([
  [resolve(ROOT, "logos/social-ai-capital-cycle-v2-1200x630.png"), "social-ai-capital-cycle-v2-1200x630.png"],
  [resolve(ROOT, "logos/social-wide-1200x630.png"), "social-wide-1200x630.png"],
  [resolve(ROOT, "logos/wiif_lighthouse_square_master_v2.svg"), "logo.svg"],
  [resolve(ROOT, "logos/wif-brand-favicon.ico"), "wif-brand-favicon.ico"],
  [resolve(ROOT, "logos/wif-brand-favicon-64.png"), "wif-brand-favicon-64.png"],
  [resolve(ROOT, "logos/wif-brand-apple-touch-icon-180.png"), "wif-brand-apple-touch-icon-180.png"],
  [resolve(ROOT, "logos/social-logo-1200x630.png"), "social-logo.png"],
  [resolve(ROOT, "logos/social-home-1728x910.png"), "social-home.png"],
  [resolve(ROOT, "logos/social-research-1200x630.png"), "social-research.png"],
  [resolve(ROOT, "logos/social-investments-1200x630.png"), "social-investments.png"],
  [resolve(ROOT, "logos/social-about-1200x630.png"), "social-about-1200x630.png"],
  [resolve(ROOT, "logos/social-advisory-1200x630.png"), "social-advisory.png"]
]);

function isWithinWorkspace(path) {
  const rel = relative(ROOT, path);
  return rel && !rel.startsWith("..") && !resolve(path).startsWith(`..`);
}

async function exists(path) {
  try {
    await access(path, constants.R_OK);
    return true;
  } catch (error) {
    if (error?.code === "ENOENT") return false;
    throw error;
  }
}

function injectTemplate(template, values) {
  let output = template;
  for (const [key, value] of Object.entries(values)) {
    output = output.replaceAll(`{{${key}}}`, value);
  }
  const unresolved = output.match(/\{\{[A-Z0-9_]+\}\}/g);
  if (unresolved) throw new Error(`Unresolved template token(s): ${unresolved.join(", ")}`);
  return output;
}

function replaceMarker(content, marker, replacement) {
  const token = `<!-- ${marker} -->`;
  const occurrences = content.split(token).length - 1;
  if (occurrences !== 1) throw new Error(`${marker} boundary expected once; found ${occurrences}.`);
  return content.replace(token, replacement);
}

function addClass(tag, className) {
  if (/\sclass="/.test(tag)) return tag.replace(/\sclass="([^"]*)"/, ` class="$1 ${className}"`);
  return tag.replace(/>$/, ` class="${className}">`);
}

function selectRouteView(source, routeKey) {
  const mainOpen = '<main id="site-content">';
  const mainStart = source.indexOf(mainOpen);
  const mainEnd = source.indexOf("</main>", mainStart);
  if (mainStart < 0 || mainEnd < 0) throw new Error("Missing single site-content main boundary.");
  const innerStart = mainStart + mainOpen.length;
  const inner = source.slice(innerStart, mainEnd);
  const keys = ["home", "research", "investments", "about"];
  const positions = new Map(keys.map((key) => [key, inner.indexOf(`<!-- ==================== ${key.toUpperCase()} ==================== -->`)]));
  if ([...positions.values()].some((position) => position < 0)) throw new Error("Missing approved route-view marker.");
  const start = positions.get(routeKey);
  const next = [...positions.values()].filter((position) => position > start).sort((left, right) => left - right)[0] ?? inner.length;
  const selected = inner.slice(start, next).trim();
  return `${source.slice(0, innerStart)}\n${selected}\n${source.slice(mainEnd)}`;
}

function prepareRouteContent(source, routeKey, surfaces) {
  let content = source;
  for (const [key, surface] of Object.entries(surfaces)) {
    content = content.replaceAll(`href="#${key}"`, `href="${surface.path}"`);
    const expected = `<section id="${key}" class="view" data-view="${key}">`;
    if (!content.includes(expected)) throw new Error(`Missing approved ${key} view boundary.`);
    if (key === routeKey) content = content.replace(expected, `<section id="${key}" class="view active" data-view="${key}">`);
  }
  const subscribeHref = "#subscribe";
  content = content.replace(/<a\b[^>]*data-nav="subscribe"[^>]*>/g, (tag) => tag.replace(/href="[^"]*"/, `href="${subscribeHref}"`));
  const navEnd = content.indexOf("</nav>");
  if (navEnd < 0) throw new Error("Missing approved navigation boundary.");
  let navigation = content.slice(0, navEnd + 6);
  const currentPattern = new RegExp(`<a\\b[^>]*data-nav="${routeKey === 'research' ? 'home' : routeKey}"[^>]*>`, "g");
  let currentCount = 0;
  navigation = navigation.replace(currentPattern, (tag) => {
    currentCount += 1;
    return addClass(tag.replace(/\saria-current="[^"]*"/g, "").replace(/>$/, ' aria-current="page">'), "active");
  });
  if (currentCount !== 1) throw new Error(`Expected one current-page navigation link for ${routeKey}; found ${currentCount}.`);
  content = `${navigation}${content.slice(navEnd + 6)}`;
  return selectRouteView(content, routeKey);
}

function canonicalDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function canonicalUrl(origin, path) {
  return `${origin}${path}`;
}

function structuredData(meta, key, surface) {
  const url = canonicalUrl(meta.canonical_origin, surface.path);
  const websiteId = `${meta.canonical_origin}/#website`;
  const authorId = `${meta.canonical_origin}/#author`;
  const website = {
    "@type": "WebSite",
    "@id": websiteId,
    name: meta.identity.site_name,
    description: meta.surfaces.home.description,
    url: canonicalUrl(meta.canonical_origin, meta.surfaces.home.path),
    inLanguage: "en",
    publisher: { "@id": authorId }
  };
  const author = {
    "@type": "Person",
    "@id": authorId,
    name: meta.author.name,
    url: meta.author.url,
    sameAs: meta.author.same_as
  };
  const page = {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    name: surface.title,
    description: surface.description,
    url,
    inLanguage: "en",
    isPartOf: { "@id": websiteId },
    author: { "@id": authorId },
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: canonicalUrl(meta.canonical_origin, surface.social_image_path),
      width: surface.social_image_width,
      height: surface.social_image_height
    }
  };
  const graph = [website, author, page];
  if (key !== "home") {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: meta.identity.site_name,
          item: canonicalUrl(meta.canonical_origin, meta.surfaces.home.path)
        },
        {
          "@type": "ListItem",
          position: 2,
          name: surface.title.split(" — ")[0],
          item: url
        }
      ]
    });
  }
  const data = { "@context": "https://schema.org", "@graph": graph };
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

function assertNonSyntheticConventionSources(publication) {
  const identifiers = [
    publication?.conventions?.benchmark?.series_identifier,
    publication?.conventions?.strategy_return_basis?.methodology_id
  ].filter((value) => typeof value === "string");
  if (identifiers.some((value) => /(?:^|[._ -])(?:synthetic|fixture|placeholder|example|test)(?:$|[._ -])/i.test(value))) {
    throw new Error("Release preview rejected a synthetic/test convention identifier; source identifiers must come from the official closed methodology.");
  }
}

export async function buildSite({ requirePublication = false, buildDate = process.env.WIIF_BUILD_DATE || new Date().toISOString().slice(0, 10) } = {}) {
  if (!canonicalDate(buildDate)) throw new Error("Build date must be a real canonical YYYY-MM-DD date.");
  const copyEvidence = await assertApprovedCopy();
  const [template, approvedContent, meta, sleeves, workOrder, workOrderText, stylesText, clientText] = await Promise.all([
    readFile(TEMPLATE, "utf8"),
    readFile(CONTENT, "utf8"),
    readFile(META, "utf8").then(JSON.parse),
    readFile(SLEEVES, "utf8").then(JSON.parse),
    readFile(V3_WORK_ORDER, "utf8").then(JSON.parse),
    readFile(V3_WORK_ORDER, "utf8"),
    readFile(STYLES, "utf8"),
    readFile(CLIENT, "utf8")
  ]);
  const assetVersion = createHash("sha256").update(stylesText).update("\0").update(clientText).digest("hex").slice(0, 12);

  let content = approvedContent;
  let publicationEvidence = null;
  let homeProof = "";
  const publicationPath = resolve(PUBLICATION_PATH);
  await Promise.all([
    assertInvestmentsDirectory(resolve(ROOT, "data/investments")),
    assertStaticDirectory(STATIC)
  ]);
  const hasPublication = await exists(publicationPath);
  if (requirePublication && !hasPublication) {
    throw new Error(
      "Release build requires data/investments/publication.json. It must be generated by the Investment project from the official close; do not fabricate the unresolved benchmark-series basis or net methodology."
    );
  }

  if (hasPublication) {
    const actualBuildDate = new Date().toISOString().slice(0, 10);
    if (buildDate !== actualBuildDate) {
      throw new Error(`Publication builds must use the actual UTC build date ${actualBuildDate}; backdated or future staleness checks are forbidden.`);
    }
    const currentBytes = await readFile(publicationPath);
    const publication = parsePublicationBytes(currentBytes);
    assertNonSyntheticConventionSources(publication);
    if (Date.parse(publication.generated_at) > Date.now() + 5 * 60 * 1000) {
      throw new Error("Publication generated_at is in the future; release preview fails closed.");
    }
    const currentText = canonicalizePublication(publication);
    const priorText = previousDistinctPublicationText(ROOT, currentText, {
      baseRef: process.env.WIIF_PUBLICATION_BASE_REF || null
    });
    const previous = priorText ? parsePublicationText(priorText) : null;
    assertValidPublication(publication, { previous });
    const rendered = renderInvestments(publication, sleeves, { buildDate });
    content = injectInvestments(content, rendered);
    homeProof = renderHomeProofStrip(rendered.derived, publication);
    publicationEvidence = {
      input_sha256: createHash("sha256").update(currentText).digest("hex"),
      ...derivedEvidence(rendered.derived)
    };
  }
  content = replaceMarker(content, "HOME_PROOF", homeProof);
  content = content.replaceAll("{{CURRENT_YEAR}}", buildDate.slice(0, 4));
  if ((content.match(/<iframe\b/g) || []).length !== 1 || !content.includes(meta.subscription_embed.src)) {
    throw new Error("Expected one shared subscription iframe with the approved source.");
  }

  if (!isWithinWorkspace(DIST)) throw new Error(`Refusing to replace output outside the workspace: ${DIST}`);
  await rm(DIST, { recursive: true, force: true });
  await mkdir(resolve(DIST, "assets"), { recursive: true });
  await Promise.all([
    copyFile(STYLES, resolve(DIST, "assets/site.css")),
    copyFile(CLIENT, resolve(DIST, "assets/site.js")),
    cp(resolve(ROOT, "src/assets"), resolve(DIST, "assets"), { recursive: true }),
    ...IDENTITY_ASSETS.map(([source, name]) => copyFile(source, resolve(DIST, "assets", name))),
    ...STATIC_OUTPUT_ALLOWLIST.map((name) => copyFile(resolve(STATIC, name), resolve(DIST, name)))
  ]);

  for (const [key, surface] of Object.entries(meta.surfaces)) {
    const routeContent = prepareRouteContent(content, key, meta.surfaces);
    const html = injectTemplate(template, {
      TITLE: escapeHtml(surface.title),
      DESCRIPTION: escapeHtml(surface.description),
      AUTHOR_NAME: escapeHtml(meta.author.name),
      SITE_NAME: escapeHtml(meta.identity.site_name),
      LOCALE: escapeHtml(meta.identity.locale),
      CANONICAL_URL: escapeHtml(canonicalUrl(meta.canonical_origin, surface.path)),
      SOCIAL_IMAGE_URL: escapeHtml(canonicalUrl(meta.canonical_origin, surface.social_image_path)),
      SOCIAL_IMAGE_ALT: escapeHtml(surface.social_image_alt),
      SOCIAL_IMAGE_WIDTH: String(surface.social_image_width),
      SOCIAL_IMAGE_HEIGHT: String(surface.social_image_height),
      STRUCTURED_DATA: structuredData(meta, key, surface),
      ASSET_VERSION: assetVersion,
      INITIAL_VIEW: escapeHtml(key),
      PUBLIC_CONTENT: routeContent.trim()
    });
    const pageDirectory = key === "home" ? DIST : resolve(DIST, surface.path.slice(1));
    await mkdir(pageDirectory, { recursive: true });
    await writeFile(resolve(pageDirectory, "index.html"), html, "utf8");
  }

  const sitesClient = resolve(DIST, "client");
  await mkdir(sitesClient, { recursive: true });
  await Promise.all([
    cp(resolve(DIST, "assets"), resolve(sitesClient, "assets"), { recursive: true }),
    ...Object.values(meta.surfaces)
      .filter(({ path }) => path !== "/")
      .map(({ path }) => cp(resolve(DIST, path.slice(1)), resolve(sitesClient, path.slice(1)), { recursive: true })),
    copyFile(resolve(DIST, "index.html"), resolve(sitesClient, "index.html")),
    ...STATIC_OUTPUT_ALLOWLIST.map((name) => copyFile(resolve(DIST, name), resolve(sitesClient, name)))
  ]);
  await mkdir(resolve(DIST, "server"), { recursive: true });
  await Promise.all([
    copyFile(SITES_WORKER, resolve(DIST, "server/index.js")),
    copyFile(SITES_WORKER, resolve(DIST, "_worker.js"))
  ]);

  const evidence = {
    build_mode: hasPublication ? "sanitized-publication-preview" : "approved-baseline-preview",
    build_date: buildDate,
    approved_baseline_sha256: copyEvidence.baselineHash,
    approved_copy_changes_sha256: copyEvidence.approvedCopyChangesHash,
    approved_investment_sleeves_sha256: copyEvidence.sleevesHash,
    approved_design_work_order_sha256: createHash("sha256").update(workOrderText.replace(/\r\n/g, "\n")).digest("hex"),
    publication: publicationEvidence,
    production_ready: false,
    production_blockers: [
      "No approved analytics configuration was supplied; production analytics and consent behavior remain a deliberate deployment decision.",
      "A known-good production deployment identifier and tested rollback procedure must be recorded before launch.",
      "Production release acceptance and principal approval have not occurred."
    ],
    production_published: false
  };
  await mkdir(RELEASE, { recursive: true });
  await writeFile(resolve(RELEASE, "release-evidence.json"), `${JSON.stringify(evidence, null, 2)}\n`, "utf8");
  console.log(`Built ${DIST} (${evidence.build_mode}).`);
  return evidence;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await buildSite({ requirePublication: true });
  const { renderPartnerPages } = await import('./lib/render-partner.mjs');
  await renderPartnerPages(ROOT, {production:true});
}
