import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildSite} from './build.mjs';
import {renderPartnerPages} from './lib/render-partner.mjs';
import {allocationTenths,chartAxisLabels} from './lib/render-landing.mjs';
const root=fileURLToPath(new URL('..',import.meta.url));
const read=p=>readFile(resolve(root,p),'utf8');
await buildSite({requirePublication:true});
const baseline=await read('dist/investments/index.html');
const baselineMonthly=baseline.match(/<div class="chart publication-chart monthly-return-chart"[\s\S]*?<\/svg>/)[0].match(/<svg[\s\S]*?<\/svg>/)[0];
const points=[...baseline.match(/<div class="chart publication-chart"[\s\S]*?<\/svg>/)[0].matchAll(/points="([^"]+)"/g)].map(x=>x[1]);
await renderPartnerPages(root,{production:true});
const homeFooter=(await read('dist/index.html')).match(/<footer[\s\S]*?<\/footer>/)[0].replace(' aria-current="page"','');
for(const route of ['', 'invest/', 'about/']){
 const html=await read(`dist/${route}index.html`);
 assert.equal((html.match(/<h1>/g)||[]).length,1);
 assert.match(html,/index,follow/);
 assert.ok(html.includes(`rel="canonical" href="https://whenintelligenceisfree.com/${route}"`));
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
 assert.equal(new Set(ids).size,ids.length,'unique ids');
 for(const match of html.matchAll(/(?:href|src)="([^"?]+)(?:\?[^"]*)?"/g)){
  const url=match[1];
  if(url.startsWith('#'))assert.ok(ids.includes(url.slice(1)),`anchor ${url}`);
  if(url.startsWith('/')){
   const path=url.split('#')[0];
   await access(resolve(root,'dist',path.slice(1)+(path.endsWith('/')?'index.html':'')));
   if(url.includes('#'))assert.ok((await read(`dist/${path.slice(1)}${path.endsWith('/')?'index.html':''}`)).includes(`id="${url.split('#')[1]}"`));
  }
 }
 assert.ok(!/href="\/(strategy|performance|certificate|letter)\//.test(html));
 assert.equal(html,await read(`dist/client/${route}index.html`));
 assert.match(html,/assets\/site.css/);
 assert.ok(!html.includes('brand-tagline'));
 assert.match(html,/<p class="footer-disclaimer">Not investment advice or an offer<\/p>/);
 assert.match(html,/<a class="brand" href="\/"><img src="\/assets\/brand\/WIF_brandmark_research_investments_advisory\.png" width="2172" height="724" alt="When Intelligence Is Free"><\/a>/);
 const nav = html.match(/<nav aria-label="Main navigation">([\s\S]*?)<\/nav>/)[1];
 assert.match(nav,new RegExp(`href="/${route}" aria-current="page"`));
 assert.match(nav,/href="#subscribe">Subscribe<\/a>/);
 assert.doesNotMatch(html,/Subscribe on Substack|monthly-letter/);
 const footer = html.match(/<footer[\s\S]*?<\/footer>/)[0];
 assert.equal(footer.replace(' aria-current="page"',''),homeFooter);
 assert.match(footer,/<h2>The AI Capital Cycle<\/h2><p>Each month I track where capital is flowing, where it’s paying off and what that means for my portfolio\.<\/p>/);
 const embeds = [...html.matchAll(/<iframe class="signup-embed" title="Subscribe to the monthly review" src="([^"]+)" width="480" height="150" style="border: 0; background: transparent" frameborder="0" scrolling="no" loading="(eager|lazy)"><\/iframe>/g)];
 const bright = ['https://read.whenintelligenceisfree.com/embed?transparent=1','eager'];
 const dark = ['https://read.whenintelligenceisfree.com/embed?transparent=1&amp;light=1','lazy'];
 assert.deepEqual(embeds.map(([,src,loading])=>[src,loading]),route==='about/'?[dark]:[bright,dark]);
 if(route==='invest/'){
  assert.match(html,/<p class="eyebrow">The monthly review<\/p><h2>What I own and why<\/h2><p>How my view of the AI capital cycle shapes what I buy, hold and sell\.<\/p>/);
  const positions=['invest-hero','class="wrap research-strip"','class="wrap section-nav"','id="performance"','id="portfolio"','id="reviews"'].map(marker=>html.indexOf(marker));
  assert.ok(positions.every((p,i)=>p>=0&&(!i||p>positions[i-1])),'Investments sections follow the reading order');
  assert.ok(html.indexOf('Who Gets Rich When Intelligence Is Free?')<html.indexOf('id="performance"'));
  assert.match(html,/September 2026/);
  assert.match(html,/Latest · November 2026<\/p><div><h3><a href="https:\/\/read.whenintelligenceisfree.com\/p\/2611"[^>]*>The chipmaker co-signed the lease<\/a>/);
  assert.ok(!/<h3>[^<]*↗/.test(html));
  assert.match(html,/<th colspan="3" scope="rowgroup">Recent periods<\/th>/);
  assert.match(html,/aria-describedby="cumulative-description"/);
  assert.match(html,/aria-describedby="monthly-description"/);
  assert.match(html,/Strategy · gross of fees/);
  assert.equal((html.match(/class="allocation-track"/g)||[]).length,9);
  assert.match(html,/Cash &amp; reserves: 30\.7%/);
  assert.match(html,/Other holdings: 3\.2%/);
  assert.match(html,/<th scope="row">Options overlay<\/th><td>Options<\/td><td>13\.6%<\/td>/);
  assert.doesNotMatch(html,/Long-term range|Macro above range/);
  const desktop=html.match(/<svg[^>]*class="v7-chart-desktop"[\s\S]*?<\/svg>/)[0];
  assert.deepEqual([...desktop.matchAll(/points="([^"]+)"/g)].map(x=>x[1]),points,'financial chart points unchanged');
  assert.match(html,/30 Nov 2026/);
  assert.match(html,/data-performance-view-target="monthly"/);
  assert.match(html,/monthly-return-chart/);
  assert.match(html,/monthly-history-table/);
  const monthlyDesktop=html.match(/<div class="chart publication-chart monthly-return-chart"[\s\S]*?<\/svg>/)[0].match(/<svg[\s\S]*?<\/svg>/)[0].replace(' class="v7-chart-desktop"','').replace(' aria-describedby="monthly-description"','');
  assert.equal(monthlyDesktop,chartAxisLabels(baselineMonthly),'monthly bars and values unchanged; axis labels standardised');
  assert.match(html,/<th scope="row">Last month<\/th><td>−1.3%<\/td><td>−4.6%<\/td>/);
 }else if(route==='about/'){
  assert.match(html,/<h1>I build digital businesses <span>and redesign how they scale<\/span><\/h1>/);
  assert.match(html,/Head of Product · CPO · AI-native Product &amp; Operations<\/p>/);
  assert.deepEqual(ids.filter(id=>['how-i-work','record','now','contact'].includes(id)),['how-i-work','record','now','contact']);
  assert.match(html,/<h2>Selected decisions<\/h2>/);
  const openCases = [...html.matchAll(/<details class="seat" open>[\s\S]*?<strong>([^<]+)<\/strong>/g)];
  assert.deepEqual(openCases.map(([,company])=>company),['DEGIRO','Technoserv Consulting','Woolsocks / APC']);
  assert.equal((html.match(/<details class="seat">/g)||[]).length,1);
  assert.match(html,/<details class="seat">\s*<summary>[^]*?<strong>SmartPay<\/strong>[^]*?<span class="seat-stat">4 pivots<\/span>/);
  assert.match(html,/assets\/portrait.jpeg/);
  assert.match(html,/href="mailto:&#118;/);
  assert.match(html,/<div class="actions"><a href="https:\/\/calendly\.com\/[^"]+"[^>]*>Book a call ↗<\/a><a class="email-link"[^>]*>Email<\/a><\/div>/);
  assert.match(html,/<h2>An AI-native operation, built like a product<\/h2>/);
  assert.match(html,/<summary>How the system runs →<\/summary>/);
  assert.match(html,/href="\/invest\/#performance">The live record →/);
  assert.doesNotMatch(html,/href="\/#system"/);
  const person=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
  assert.equal(person['@type'],'Person');assert.ok(!('jobTitle' in person));
  assert.ok(!html.includes('Works internationally'));
  assert.match(html,/>Book a call ↗<\/a>/);
 }else{
  assert.match(html,/<h1>Who gets rich when intelligence is free\?<\/h1>/);
  assert.match(html,/<p class="eyebrow">The monthly review<\/p><h2>The AI Capital Cycle<\/h2><p>Each month I track where capital is flowing, where it’s paying off and what that means for my portfolio\.<\/p>/);
  assert.match(html,/<p class="micro">1 Jan 2025–30 Nov 2026 · USD · Nasdaq-100 price return · Unaudited<\/p>/);
  assert.match(html,/Latest review · November 2026/);
  assert.match(html,/\+71\.5% <small>vs<\/small> \+28\.8%/);
  const homeSections=['thesis','cycle','society','record'];
  assert.deepEqual(ids.filter(id=>homeSections.includes(id)),homeSections);
  const society=html.match(/<section id="society"[\s\S]*?<\/section>/)[0];
  assert.deepEqual([...society.matchAll(/<h3>([^<]+)<\/h3>/g)].map(([,heading])=>heading),['Inequality','Shared security','Exclusion','Decay','Who Owns the Machines That Replace You?']);
  assert.match(society,/<a href="https:\/\/read\.whenintelligenceisfree\.com\/p\/social"[^>]+>Read ↗<\/a>/);
  assert.ok(!ids.includes('system'));
  assert.match(html,/<aside class="wrap rail before-this" id="record">\s*<p class="micro">Before this<\/p>\s*<div><p>I’ve spent two decades building digital businesses and redesigning how they scale/);
 }
 assert.ok(!html.includes('—'),'no em dashes in published HTML');
 assert.match(html,/property="og:locale" content="en_GB"/);
 const socialImage = route==='about/' ? 'social-about-1200x630.png' : 'social-ai-capital-cycle-v2-1200x630.png';
 for(const field of ['og:image','og:image:secure_url','twitter:image']){
  assert.ok(html.includes(`"${field}" content="https://whenintelligenceisfree.com/assets/${socialImage}"`));
 }
 assert.match(html,/property="og:image:width" content="1200"/);
 assert.match(html,/property="og:image:height" content="630"/);
 assert.doesNotMatch(html.replace('The savings fund a better proposition', ''), /\b(?:fund|certificate|LeverageAI)\b/i);
 assert.match(html,/rel="apple-touch-icon"/);assert.match(html,/rel="icon"/);
}
const weights=[13.103518,12.798137,9.020065,1.953474,29.269537,33.855269];
assert.deepEqual(allocationTenths(weights),[13.1,12.8,9,1.9,29.3,33.9]);
assert.equal(allocationTenths(weights).reduce((sum,v)=>sum+Math.round(v*10),0),1000);
assert.deepEqual(allocationTenths([1,1,1]),[33.4,33.3,33.3],'stable tie order');
for(const old of ['research','advisory','strategy','performance','certificate','letter','investments']){
 await assert.rejects(access(resolve(root,`dist/${old}/index.html`)));
}
const sitemap=await read('dist/sitemap.xml');
assert.equal((sitemap.match(/<loc>/g)||[]).length,3);
const worker=await import('../dist/_worker.js?landing');
const aboutImage=await readFile(resolve(root,'dist/assets/social-about-1200x630.png'));
assert.deepEqual(aboutImage,await readFile(resolve(root,'logos/social-about-1200x630.png')));
assert.deepEqual([aboutImage.readUInt32BE(16),aboutImage.readUInt32BE(20)],[1200,630]);
const aboutHtml=await read('dist/about/index.html');
const whatsappAbout=await worker.default.fetch(new Request('https://example.test/about/',{
 headers:{'User-Agent':'WhatsApp/2.26.1'}
}),{ASSETS:{fetch:async()=>new Response(aboutHtml,{headers:{'Content-Type':'text/html'}})}});
assert.equal(await whatsappAbout.text(),aboutHtml);
for(const [from,to] of [['/research','/'],['/advisory','/about/'],['/investments','/invest/']]){
 for(const path of [from,from+'/',from+'/index.html']){
  const response=await worker.default.fetch(new Request('https://example.test'+path+'?from=old'),{});
  assert.equal(response.status,301);
  assert.equal(response.headers.get('Location'),`https://example.test${to}?from=old`);
 }
}
console.log('Landing checks passed: routes, anchors, assets, embeds, chart provenance, allocation, indexing and redirects.');
