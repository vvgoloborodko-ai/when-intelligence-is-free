import { copyOutput as cp } from './copy-output.mjs';
import { readFile, writeFile, mkdir, copyFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { renderInvestments, escapeHtml as e } from './render-investments.mjs';
import { partnerMetrics } from './render-partner.mjs';
import { responsiveCharts } from './partner-charts.mjs';
import { renderAbout, renderResearch } from './render-editorial.mjs';

const R='https://read.whenintelligenceisfree.com/';
const L='https://www.linkedin.com/in/vgoloborodko';
const CALL='https://calendly.com/vlad-whenintelligenceisfree/30min';
const external=(url,text,label)=>`<a href="${e(url)}" target="_blank" rel="noopener"${label ? ` aria-label="${e(label)}"` : ''}>${text}</a>`;
const pct=(n,sign=true)=>`${n<0?'−':sign&&n>0?'+':''}${Math.abs(n).toFixed(1)}%`;
const table=(heads,rows)=>`<div class="table-scroll"><table><thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map((v,i)=>i?`<td>${v}</td>`:`<th scope="row">${v}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
// Hamilton's largest-remainder method: display tenths that sum to exactly 100.0%.
export function allocationTenths(weights) {
 const total=weights.reduce((sum,w)=>sum+w,0);
 const scaled=weights.map(w=>w/total*1000);
 const result=scaled.map(Math.floor);
 const order=scaled.map((v,i)=>({i,remainder:v-result[i]})).sort((a,b)=>b.remainder-a.remainder||a.i-b.i);
 const remaining=1000-result.reduce((sum,v)=>sum+v,0);
 for(let i=0;i<remaining;i++)result[order[i].i]++;
 return result.map(v=>v/10);
}
export function chartAxisLabels(html) {
 return html.replace(/text-anchor="end">([+−]?[\d.]+)%<\/text>/g,(_,value)=>`text-anchor="end">${Number(value.replace('−','-')).toFixed(1).replace('-','−')}%</text>`);
}
const describeChart=(html,id,description)=>html.replace(/<svg /g,`<svg aria-describedby="${id}" `)+`<p id="${id}" class="micro chart-description">${description}</p>`;
export async function renderPartnerPages(root,{production=false}={}) {
 const read=p=>readFile(resolve(root,p),'utf8');
 const publication=JSON.parse(await read('data/investments/publication.json'));
 const v7=JSON.parse(await read('src/content/partner-v7.json'));
 const rendered=renderInvestments(publication,JSON.parse(await read('src/content/investment-sleeves.json')),{buildDate:new Date().toISOString().slice(0,10)});
 const d=rendered.derived,m=partnerMetrics(d.effectivePerformance);
 const date=value=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'));
 const dateAndCurrency = `${date(publication.conventions.inception_date)}–${date(d.asOfDate)} · ${e(publication.conventions.return_currency)}`;
 const context = `${dateAndCurrency} · gross of fees, after trading costs · Nasdaq-100 price return · unaudited · Past performance does not predict future returns`;
 const reviewEyebrow = 'The monthly review';
 const embed = (dark = false) => `<iframe class="signup-embed" title="Subscribe to the monthly review" src="${R}embed?transparent=1${dark ? '&amp;light=1' : ''}" width="480" height="150" style="border: 0; background: transparent" frameborder="0" scrolling="no" loading="${dark ? 'lazy' : 'eager'}"></iframe>`;
 const signup = (title, description) => `<aside class="signup-card">
   <p class="eyebrow">${reviewEyebrow}</p><h2>${title}</h2><p>${description}</p>${embed()}
 </aside>`;
 const researchReviewTitle = 'The AI Capital Cycle';
 const researchReviewDescription = 'Each month I track where capital is flowing, where it’s paying off and what that means for my portfolio.';
 const essays = [
  ['Who Gets Rich When Intelligence Is Free?', 'What becomes worth owning when intelligence stops being scarce.', R+'p/thesis'],
  ['Every Technology Boom Borrows From the Future', 'How the rush to finance a technology changes who profits from it.', R+'p/time-path']
 ];
 const home = renderResearch({
  signup: signup(researchReviewTitle, researchReviewDescription),
  latestReview: v7.reviews[0],
  essays: [...essays, ['Who Owns the Machines That Replace You?', 'How the ownership of AI could reshape income, rights and power, and what keeps a society in shared security.', R+'p/social']],
  external,
  proof: {
   strategy: pct(d.summary.strategyCumulativePct), benchmark: pct(d.summary.benchmarkCumulativePct),
   annual: pct(m.annual(m.s)), context: `${dateAndCurrency} · Nasdaq-100 price return · Unaudited`
  }
 });
 const about = renderAbout({
  bookCall: external(CALL,'Book a call ↗'),
  email: `<a class="email-link" aria-describedby="email-copy-status" href="mailto:&#118;&#108;&#97;&#100;&#64;&#119;&#104;&#101;&#110;&#105;&#110;&#116;&#101;&#108;&#108;&#105;&#103;&#101;&#110;&#99;&#101;&#105;&#115;&#102;&#114;&#101;&#101;&#46;&#99;&#111;&#109;">Email</a>`
 });
 const rowFor=(name,rows,annual=false)=>[name,...['strategyReturnPct','benchmarkReturnPct'].map(key=>pct((annual?m.annual:m.compound)(rows.map(r=>r[key]))))];
 const year=d.currentPeriod.slice(0,4);
 const groups=[['Recent periods',[rowFor('Last month',d.effectivePerformance.slice(-1)),rowFor('Last 3 months',d.effectivePerformance.slice(-3)),rowFor('Year to date',d.effectivePerformance.filter(r=>r.period.startsWith(year))),rowFor('Last 12 months',d.effectivePerformance.slice(-12))]],['Since inception',[rowFor('Cumulative',d.effectivePerformance),rowFor('Annualised',d.effectivePerformance,true)]],['Calendar years',[...new Set(d.effectivePerformance.map(r=>r.period.slice(0,4)))].filter(y=>y<year&&d.effectivePerformance.filter(r=>r.period.startsWith(y)).length===12).map(y=>rowFor(y,d.effectivePerformance.filter(r=>r.period.startsWith(y))))]];
 const returns=`<div class="table-scroll"><table><thead><tr><th scope="col">Period</th><th scope="col">Strategy</th><th scope="col">Nasdaq-100</th></tr></thead>${groups.map(([label,rows])=>`<tbody><tr class="table-group"><th colspan="3" scope="rowgroup">${label}</th></tr>${rows.map(([name,strategy,benchmark])=>`<tr><th scope="row">${name}</th><td>${strategy}</td><td>${benchmark}</td></tr>`).join('')}</tbody>`).join('')}</table></div>`;
 const risk=table(['','Strategy','Nasdaq-100'],[['Volatility, annualised',pct(m.vol(m.s),false),pct(m.vol(m.b),false)],['Max drawdown, month-end',pct(m.dd(m.s)),pct(m.dd(m.b))],['Beta to Nasdaq-100',m.beta.toFixed(2),'1.00'],['Correlation',m.correlation.toFixed(2),'1.00']]);
 const chart=describeChart(chartAxisLabels(responsiveCharts(rendered.performance.match(/<div class="chart publication-chart"[\s\S]*?<\/svg>\s*<\/div>/)[0].replace('Strategy · net','Strategy · gross of fees'),d.performanceRows.map(r=>r.period))),'cumulative-description',`Cumulative strategy return and Nasdaq-100 price return from ${date(publication.conventions.inception_date)} to ${date(d.asOfDate)}. Month-end observations in ${e(publication.conventions.return_currency)}. Strategy gross of fees, after trading costs. Unaudited.`);
 const monthlyStart=rendered.performance.indexOf('<div class="performance-view performance-monthly-view"');
 const monthlyPanel=chartAxisLabels(responsiveCharts(rendered.performance.slice(monthlyStart,rendered.performance.lastIndexOf('    </div>')),d.performanceRows.map(r=>r.period))).replaceAll('Strategy · net','Strategy · gross of fees').replace(/<svg /g,'<svg aria-describedby="monthly-description" ').replace('<div class="chart publication-chart monthly-return-chart"',`<p id="monthly-description" class="micro chart-description">Monthly strategy returns and Nasdaq-100 price returns from ${date(publication.conventions.inception_date)} to ${date(d.asOfDate)} in ${e(publication.conventions.return_currency)}. Strategy gross of fees, after trading costs. Unaudited. The table gives each month’s returns.</p><div class="chart publication-chart monthly-return-chart"`);
 const chartViews=`<div data-investments-block="performance"><div class="performance-view-control" data-performance-view-control hidden role="group" aria-label="Performance view"><button class="performance-view-button" type="button" data-performance-view-target="cumulative" aria-pressed="true" aria-controls="performance-cumulative-view">Cumulative</button><button class="performance-view-button" type="button" data-performance-view-target="monthly" aria-pressed="false" aria-controls="performance-monthly-view">Monthly</button></div><div id="performance-cumulative-view" data-performance-view="cumulative" role="region" aria-label="Cumulative">${chart}</div>${monthlyPanel}</div>`;

 const currentAllocation = publication.portfolio_allocations?.findLast(record => record.period === d.currentPeriod);
 const sleeveNames = {
  'power-energy': 'Power & energy', 'ai-build-cycle': 'AI build cycle', 'quality-value': 'Quality value',
  'software-rails-robotics': 'Software rails & robotics', china: 'China', 'hard-assets': 'Hard assets',
  options: 'Options', 'cash-reserves': 'Cash & reserves'
 };
 const composition = currentAllocation
  ? [...currentAllocation.composition.map(item => [sleeveNames[item.sleeve_id], Number(item.weight_pct_nav)]),
     ['Other holdings', Number(currentAllocation.other_holdings_weight_pct_nav)]]
  : v7.sleeves.map(([id, name, , range]) => [name, Number(d.latestRelease.composition.find(item => item.sleeve_id === id).weight_pct_nav), range]);
 const displayWeights = allocationTenths(composition.map(([, weight]) => weight));
 const allocationScale = Math.max(40, Math.ceil(Math.max(...displayWeights) / 10) * 10);
 const allocation = table(currentAllocation ? ['Sleeve', '', 'Weight'] : ['Part', '', 'Today', 'Long-term range'], composition.map(([name, , range], index) => {
  const weight = displayWeights[index];
  const bar = `<span style="width:${weight / allocationScale * 100}%"></span>`;
  const [lo, hi] = range?.replace('%','').split('–').map(Number) ?? [];
  const marker = range ? `<i style="left:${lo/allocationScale*100}%;width:${(hi-lo)/allocationScale*100}%"></i>` : '';
  const label = range ? `${name}: ${pct(weight,false)}, long-term range ${range}` : `${name}: ${pct(weight,false)}`;
  const row = [e(name), `<div class="allocation-track" role="img" aria-label="${e(label)}">${bar}${marker}</div>`, pct(weight,false)];
  if (range) row.push(range);
  return row;
 }));
 const holdings = table(['Holding', currentAllocation ? 'Sleeve' : 'Part', 'Weight'],
  [...(currentAllocation ?? d.latestRelease).holdings].sort((a,b) => Number(b.weight_pct_nav) - Number(a.weight_pct_nav)).slice(0,10).map(holding => [
   e(holding.name), e(currentAllocation ? sleeveNames[holding.sleeve_id] : v7.sleeves.find(sleeve => sleeve[0] === holding.sleeve_id)[1]),
   pct(Number(holding.weight_pct_nav),false)
  ]));
 const invest=`<section class="wrap invest-hero"><div><p class="eyebrow">AI Capital Cycle Strategy</p><h1>Investing through<br>the AI capital cycle</h1><p class="lead">Railways and the internet changed the economy and followed the same capital cycle: money arrived before the earnings, prices ran ahead and then corrected. The lasting fortunes went to investors who owned the right assets at the right point in the cycle.</p><p class="lead">I expect AI to follow the same path over the coming decade. For public-market investors I think it is a once-in-a-generation opportunity, but not one to buy and wait on. This portfolio follows the cycle month by month.</p></div>${signup('What I own and why', 'How my view of the AI capital cycle shapes what I buy, hold and sell.')}</section>
 <div class="wrap research-strip"><p class="micro">The research behind it</p>${essays.map(([title,summary,url],i)=>`<article><p class="eyebrow">${['Where will the profits go?', 'When does it become an investment?'][i]}</p><h2>${external(url, e(title)+' ↗')}</h2><p>${e(summary)}</p></article>`).join('')}</div>
 <nav class="wrap section-nav" aria-label="Investments sections"><a href="#performance">Performance ↓</a><a href="#portfolio">Portfolio ↓</a><a href="#reviews">Reviews ↓</a></nav>
 <section id="performance" class="wrap invest-section"><div class="section-heading"><h2>Returns and risk</h2><p class="micro">Month-end · ${date(d.asOfDate)} · Unaudited</p></div>${chartViews}<div class="two results"><div><h3>Returns</h3>${returns}</div><div><h3>Risk</h3>${risk}<p>A concentrated portfolio moves more than the index. The reserve provides capital to buy the correction.</p></div></div><p class="micro context">Month-end, ${context}</p></section>
 <section id="portfolio" class="wrap invest-section"><div class="section-heading"><h2>Where the portfolio stands</h2><p class="micro">${date(d.asOfDate)}</p></div>${currentAllocation ? '' : '<p class="intro">AI equities are below their long-term range while prices run ahead of profits. The balance sits in reserve and in hard assets.</p>'}<div class="two portfolio"><div><h3>${currentAllocation ? 'Allocation by sleeve' : 'Allocation by part'}</h3>${allocation}<p class="micro allocation-key"><b></b> ${currentAllocation ? 'Weight ·' : 'Today <i></i> Long-term range ·'} Scale 0–${allocationScale}%</p></div><div><h3>${currentAllocation ? 'Largest published positions' : 'Largest positions'}</h3>${holdings}</div></div>${currentAllocation ? '' : `<div class="three portfolio-notes">${[['AI parts below range','The AI parts are filled from the reserve when prices correct, on signals set in advance.'],['Macro above range','The macro weight falls as new money goes to the AI parts.'],['Reserve above range','Cash, short-term bonds and put options, held for the correction.']].map(([title,body])=>`<article><h3>${title}</h3><p>${body}</p></article>`).join('')}</div>`}</section>
 <section id="reviews" class="wrap invest-section"><div class="section-heading"><h2>Monthly reviews</h2>${external(R+'archive','All reviews ↗')}</div><p class="intro">Each review says where the cycle stands, what changed and what the portfolio did.</p><div class="reviews">${v7.reviews.slice(0,3).map(([date,title,body,url],i)=>`<article><p class="eyebrow">${i===0?'Latest · ':''}${e(date)}</p><div><h3>${external(url,e(title))}</h3><p>${e(body)}</p></div>${external(url,'Read ↗', `Read ${title}`)}</article>`).join('')}</div></section>`;
 const original=await read('dist/index.html');
 const assetVersion=createHash('sha256').update(await read('src/styles/landing.css')).update(await read('src/scripts/landing.js')).digest('hex').slice(0,12);
 const pages = {
  home: {path:'/', label:'Research', title:'When Intelligence Is Free', description:'Research on who captures value when intelligence becomes cheap, the AI capital cycle and the live investment record.', body:home},
  invest: {path:'/invest/', label:'Investments', title:'Investments · When Intelligence Is Free', description:'Investing through the AI capital cycle. Returns, risk, portfolio and monthly reviews.', body:invest},
  about: {path:'/about/', label:'About', title:'About Vladimir Goloborodko · When Intelligence Is Free', description:'Vladimir Goloborodko builds digital businesses and redesigns how they scale. Product leadership, operating model design and value creation.', body:about}
 };
 const links = Object.entries(pages);
 const navLinks = key => links.map(([route,{path,label}])=>`<a href="${path}"${route===key?' aria-current="page"':''}>${label}</a>`).join('');
 const header = key => `<a class="skip-link" href="#site-content">Skip to content</a>
 <header id="top" class="wrap header"><a class="brand" href="/"><img src="/assets/brand/WIF_brandmark_research_investments_advisory.png" width="2172" height="724" alt="When Intelligence Is Free"></a>
 <nav aria-label="Main navigation">${navLinks(key)}<a class="btn" href="#subscribe">Subscribe</a></nav></header>`;
 const copyrightYear = new Date().getUTCFullYear();
 const footerLine = `<div class="footer-line"><p>© ${copyrightYear} When Intelligence Is Free</p><p class="footer-disclaimer">Not investment advice or an offer</p><a href="#top">Back to top ↑</a></div>`;
 const footer = key => `<footer class="navy editorial-footer" id="subscribe"><div class="wrap"><div class="footer-grid">
     <section><p class="eyebrow">${reviewEyebrow}</p><h2>${researchReviewTitle}</h2><p>${researchReviewDescription}</p>${embed(true)}</section>
     <nav aria-label="Site"><p class="micro">Site</p>${navLinks(key)}</nav>
     <nav aria-label="Elsewhere"><p class="micro">Elsewhere</p>${external(R,'Substack ↗')}${external(L,'LinkedIn ↗')}</nav>
    </div>${footerLine}</div></footer>`;
 // Retire baseline routes from both publishing layouts before writing the current pages.
 for(const base of ['dist','dist/client']) for(const old of ['research','advisory','investments','about','strategy','performance','certificate','letter']) await rm(resolve(root,base,old),{recursive:true,force:true});
 for(const [key,{path,title,description,body}] of links){
  let head=original.slice(0,original.indexOf('</head>')).replace(/<title>[\s\S]*?<\/title>/,`<title>${title}</title>`).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,'').replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g,`$1${e(description)}"`).replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*"/g,`$1${e(title)}"`).replace(/(<meta property="og:url" content=")[^"]*"/,`$1https://whenintelligenceisfree.com${path}"`).replace(/<link rel="canonical"[^>]*>/,`<link rel="canonical" href="https://whenintelligenceisfree.com${path}">`).replace(/<meta name="robots"[^>]*>/,`<meta name="robots" content="${production?'index,follow,max-image-preview:large':'noindex,nofollow'}">`);
  const [socialImage,socialAlt] = key==='about'
   ? ['social-about-1200x630.png','Vladimir Goloborodko · I build and scale digital products. 12 squads at DEGIRO, 5 acquisitions at Woolsocks, and breakeven to 30% margin at Technoserv.']
   : ['social-ai-capital-cycle-v2-1200x630.png','When Intelligence Is Free · AI Capital Cycle Strategy. Buildout · Digestion · Diffusion.'];
  head=head.replace(/en_US/g,'en_GB').replace(/(<meta (?:property|name)="(?:og:image(?::secure_url)?|twitter:image)" content=")[^"]*"/g,`$1https://whenintelligenceisfree.com/assets/${socialImage}"`).replace(/(<meta (?:property|name)="(?:og:image:alt|twitter:image:alt)" content=")[^"]*"/g,`$1${e(socialAlt)}"`).replace(/—/g,'·');
  if(key==='about')head+=`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Person',name:'Vladimir Goloborodko',url:'https://whenintelligenceisfree.com/about/',image:'https://whenintelligenceisfree.com/assets/portrait.jpeg',sameAs:[L,R]})}</script>`;
  const dest=resolve(root,'dist',key==='home'?'':key);await mkdir(dest,{recursive:true});
  await writeFile(resolve(dest,'index.html'),`${head}<link rel="stylesheet" href="/assets/landing.css?v=${assetVersion}"></head><body>${header(key)}<main id="site-content">${body}</main>${footer(key)}<script src="/assets/site.js?v=${assetVersion}" defer></script><script src="/assets/landing.js?v=${assetVersion}" defer></script></body></html>`);
 }
 await copyFile(resolve(root,'src/styles/landing.css'),resolve(root,'dist/assets/landing.css'));
 await copyFile(resolve(root,'src/scripts/landing.js'),resolve(root,'dist/assets/landing.js'));
 // A real 404 prevents Cloudflare Pages' SPA fallback serving Home at retired URLs.
 await writeFile(resolve(root,'dist/404.html'),'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found · When Intelligence Is Free</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/assets/landing.css"></head><body><main class="wrap rail-section"><h1>Page not found</h1><p><a href="/">Home</a> · <a href="/invest/">Invest</a></p></main></body></html>');
 const redirects = { '/research':'/', '/advisory':'/about/', '/investments':'/invest/' };
 await writeFile(resolve(root,'dist/_redirects'),Object.entries(redirects).flatMap(([from,to])=>[from,from+'/',from+'/index.html'].map(path=>`${path} ${to} 301`)).join('\n')+'\n');
 const worker = (await read('scripts/sites-worker.mjs')).replace('    if (!env.ASSETS', `    if (["/investments", "/investments/", "/investments/index.html"].includes(url.pathname)) {
      url.pathname = "/invest/";
      return Response.redirect(url.href, 301);
    }
    if (!env.ASSETS`);
 for(const file of ['dist/_worker.js','dist/server/index.js'])await writeFile(resolve(root,file),worker);
 await writeFile(resolve(root,'dist/robots.txt'),production?'User-agent: *\nAllow: /\nSitemap: https://whenintelligenceisfree.com/sitemap.xml\n':'User-agent: *\nDisallow: /\n');
 await writeFile(resolve(root,'dist/sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.values(pages).map(({path})=>`<url><loc>https://whenintelligenceisfree.com${path}</loc></url>`).join('')}</urlset>`);
 for(const key of ['invest','about']) await cp(resolve(root,'dist',key),resolve(root,'dist/client',key),{recursive:true});
 await cp(resolve(root,'dist/assets'),resolve(root,'dist/client/assets'),{recursive:true});
 for(const file of ['index.html','404.html','_redirects','robots.txt','sitemap.xml'])await copyFile(resolve(root,'dist',file),resolve(root,'dist/client',file));
 const evidence=JSON.parse(await read('.release/release-evidence.json'));
 Object.assign(evidence,{build_mode:'landing-production',production_ready:production,production_blockers:[],production_published:false});
 await writeFile(resolve(root,'.release/release-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
 console.log('Built Research, Investments and About.');
}
