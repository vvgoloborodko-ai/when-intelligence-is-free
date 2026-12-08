import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildSite } from "./build.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = resolve(ROOT, "dist");
const META = resolve(ROOT, "src/content/site-meta.json");
const PORT = Number(process.env.PORT || 4173);
const TYPES = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
  [".jpeg", "image/jpeg"],
  [".jpg", "image/jpeg"],
  [".pdf", "application/pdf"],
  [".ico", "image/x-icon"],
  [".webp", "image/webp"],
  [".xml", "application/xml; charset=utf-8"],
  [".txt", "text/plain; charset=utf-8"]
]);

const meta = JSON.parse(await readFile(META, "utf8"));
await buildSite({ requirePublication: process.argv.includes("--require-publication") });
const partnerPreview = process.argv.includes('--partner-preview');
const landingRedirects = new Map();
if (partnerPreview) {
  const { renderPartnerPages } = await import('./lib/render-partner.mjs');
  await renderPartnerPages(ROOT);
  const rules = await readFile(resolve(DIST, '_redirects'), 'utf8');
  for (const rule of rules.trim().split('\n')) {
    const [from, to] = rule.split(' ');
    landingRedirects.set(from, to);
  }
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
    const landingRedirect = landingRedirects.get(url.pathname);
    if (landingRedirect) {
      response.writeHead(301, { Location: `${landingRedirect}${url.search}` });
      response.end();
      return;
    }
    if (!partnerPreview && ["/advisory", "/advisory/", "/advisory/index.html"].includes(url.pathname)) {
      response.writeHead(301, { Location: `/about/${url.search}` });
      response.end();
      return;
    }
    if (!partnerPreview && ["/research", "/research/", "/research/index.html"].includes(url.pathname)) {
      response.writeHead(301, { Location: `/${url.search}` });
      response.end();
      return;
    }
    if (url.pathname === "/thesis" || url.pathname === "/thesis/") {
      response.writeHead(302, { Location: meta.thesis_url });
      response.end();
      return;
    }
    const decoded = decodeURIComponent(url.pathname);
    let path = resolve(DIST, `.${decoded}`);
    if (path !== DIST && !path.startsWith(`${DIST}${sep}`)) {
      response.writeHead(400);
      response.end("Bad request");
      return;
    }
    let info;
    try {
      info = await stat(path);
    } catch {
      response.writeHead(404);
      response.end("Not found");
      return;
    }
    if (info.isDirectory()) path = resolve(path, "index.html");
    info = await stat(path);
    response.writeHead(200, {
      "Content-Type": TYPES.get(extname(path)) || "application/octet-stream",
      "Content-Length": info.size,
      "Cache-Control": "no-store"
    });
    createReadStream(path).pipe(response);
  } catch (error) {
    response.writeHead(500);
    response.end("Preview server error");
    console.error(error);
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Preview: http://127.0.0.1:${PORT}/`);
});
