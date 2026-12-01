import { copyOutput as cp } from './copy-output.mjs';
import { readFile, writeFile, mkdir, copyFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { renderInvestments, escapeHtml as e } from './render-investments.mjs';
import { partnerMetrics } from './render-partner.mjs';
import { responsiveCharts } from './partner-charts.mjs';

const R='https://read.whenintelligenceisfree.com/';
const L='https://www.linkedin.com/in/vgoloborodko';
const CALL='https://calendly.com/vlad-whenintelligenceisfree/30min';
const external=(url,text)=>`<a href="${e(url)}" target="_blank" rel="noopener">${text}</a>`;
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
const seats=[
 ['Consulting · Fortune Global 500 banks','Profitable programmes hid<br>an unprofitable business.','Technoserv Consulting','Programme lead, then Head of Business Unit · 2007–2017',
  'I spent seven years delivering greenfield programmes and recovering stalled work for Fortune Global 500 banks. Each programme made money. The unit of ~200 people still sat at breakeven because the rest of its work did not.',
  'I then ran the unit for three years, from 2014 to 2017. I rebuilt it as portfolios and gave each leader ownership of its economics. I replaced about half of the leadership team. I kept a portfolio of my own and coached the other leaders in the field.',
  'Revenue grew from <strong>$7M to $15M</strong> and margin from <strong>~breakeven to ~30%</strong> in three years. The leaders I appointed later scaled the model to more than 1,000 people.'],
 ['Payments start-up · Founder','Four pivots could not find a market.','SmartPay','Founder · 2018–2019',
  'My own payments start-up. As a team from Eastern Europe we were accepted into a Dutch accelerator and raised funding to test the first hypothesis with customers.',
  'The first hypothesis failed in pilots. We pivoted four times. Each pivot meant a new hypothesis, a changed product and another round of customer tests.',
  'No version showed enough demand to build a business around, so I wound the company down. I could see the thesis weakening before I was ready to stop.'],
 ['Fintech scale-up · Hypergrowth and a merger','The business had outgrown the way it worked.','DEGIRO','Product and Delivery Transformation Lead · 2019–2021',
  'One of Europe’s fastest-growing online brokers still ran like a start-up. Three teams built everything and the founders coordinated their work as the customer base grew from hundreds of thousands into the millions.',
  'I built the product function from scratch and organised delivery into 12 cross-functional squads, each with a product owner. One prioritised backlog and explicit capacity allocation tied business demand to delivery.',
  'Product decisions moved from the founders to the teams. Product and engineering <strong>doubled to ~60</strong>. I stayed through the acquisition by flatex and the integration that followed.'],
 ['Venture builder','The growth the plan assumed never arrived.','APC / Woolsocks','Delivery and Platform Integration Lead, shareholder · 2021–2025',
  'APC is a fintech venture builder, and I was a shareholder. Its company Woolsocks was built for growth that did not arrive as planned. Five acquired businesses still ran separately.',
  'I resized delivery capacity to the growth we actually had. Then I brought the five acquisitions and our in-house products onto one platform, organised around the parts that could earn their way.',
  'Woolsocks reached <strong>3M+ acquired users</strong> from zero and found product-market fit. Five businesses ran as one product, and the strategy moved from growth to profitability.']
];

export async function renderPartnerPages(root,{production=false}={}) {
 const read=p=>readFile(resolve(root,p),'utf8');
 const publication=JSON.parse(await read('data/investments/publication.json'));
 const v7=JSON.parse(await read('src/content/partner-v7.json'));
 const rendered=renderInvestments(publication,JSON.parse(await read('src/content/investment-sleeves.json')),{buildDate:new Date().toISOString().slice(0,10)});
 const d=rendered.derived,m=partnerMetrics(d.effectivePerformance);
 const date=value=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'));
 const context=`${date(publication.conventions.inception_date)}–${date(d.asOfDate)} · ${e(publication.conventions.return_currency)} · gross of fees · Nasdaq-100 price return · unaudited · Past performance does not predict future returns`;
 const embed=`<iframe title="Subscribe to the monthly review" src="https://read.whenintelligenceisfree.com/embed?transparent=1" width="480" height="150" style="border: 0; background: transparent" frameborder="0" scrolling="no" loading="lazy"></iframe>`;
 const signup=(hero=false)=>`<section class="signup ${hero?'signup-card':''}" ${hero?'':'id="monthly-letter"'}><div class="${hero?'':'wrap signup-grid'}"><div><p class="eyebrow">The monthly review</p><h2>Follow the cycle</h2><p>Where the cycle stands, what changed and what the portfolio did. One email after every month-end.</p></div><div>${embed}</div></div></section>`;
 const rail=(id,num,label,body,cls='')=>`<section id="${id}" class="rail-section ${cls}"><div class="wrap rail"><p class="rail-label"><span>${num}</span> ${label}</p><div>${body}</div></div></section>`;
 const proof=[['Consulting','$7M → $15M','Consulting unit revenue in three years. Margin from ~breakeven to ~30%.'],['Fintech scale-up','2×','Product and engineering doubled to ~60.'],['Venture builder','0 → 3M+','Users at a fintech venture builder.']];
 const home=`<section class="wrap home-hero"><div><p class="eyebrow"><strong>Vladimir Goloborodko</strong> · Value creation and business transformation</p><h1>I find where value is trapped in a business and lead the change that releases it.</h1><p class="lead">I have been an operator in technology-driven business transformation for two decades. The question stayed the same as the scale grew: first one programme, then a whole business, then a platform of businesses and now, as an investor, the economy AI is changing.</p><div class="actions"><a class="btn" href="#contact">Get in touch ↓</a><a href="#record">See the record ↓</a></div></div><img src="/assets/portrait.jpeg" width="800" height="1000" alt="Vladimir Goloborodko"></section>
 <div class="wrap proof">${proof.map(([label,note,body])=>`<article><p class="eyebrow">${label}</p><p class="stat">${note}</p><p>${body}</p></article>`).join('')}</div>`
 +rail('record','01','Record',`<h2>Where I found trapped value</h2><p class="intro">Four times I have been inside a business while technology changed its economics. I found value held back by unclear economics, weak demand or an operating model the business had outgrown. AI is the next cycle, and most businesses now sit in one of these seats. The question for each is what the business should become, not only what to automate.</p>${seats.map(([label,title,company,role,situation,change,result],i)=>`<details class="seat"${i===0?' open':''}><summary><span class="eyebrow">${label}</span><h3>${title}</h3><p><strong>${company}</strong> · ${role}</p><span class="toggle" aria-hidden="true"></span></summary><div class="seat-grid">${[['Situation',situation],[i===1?'What I did':'What I changed',change],['Result',result]].map(([label,body])=>`<div><p class="micro">${label}</p><p>${body}</p></div>`).join('')}</div></details>`).join('')}<p class="record-close">AI moves value inside a business by changing its unit economics. Acting on that shift takes owners of those economics who know what to stop backing. The operating model must be rebuilt while the business runs, with the plan centred on what still earns.</p><p>${external(L,'Full profile on LinkedIn ↗')}</p>`)
 +rail('now','02','Now',`<p class="eyebrow">When Intelligence Is Free</p><h2>The same question, across<br>the whole economy</h2><p class="lead">Inside a business I ask where value is trapped. Across the economy AI is moving it, so I research where the value goes and how to invest in public markets through the transition.</p><div class="now-grid"><article><p class="eyebrow">01 · The opportunity</p><h3>Where AI moves value</h3><p>Which businesses gain as intelligence gets cheap, which lose and what price is worth paying. I publish essays and a review after every month-end.</p>${external(R,'Read the research ↗')}</article><article><p class="eyebrow">02 · The system</p><h3>An operation<br>run on AI</h3><p>An agentic system that runs research, portfolio operations, reporting and publication end to end with human gates.</p></article><article><p class="eyebrow">03 · Track record</p><h3>A live portfolio since January 2025</h3><p>${pct(d.summary.strategyCumulativePct)} strategy return vs ${pct(d.summary.benchmarkCumulativePct)} for the Nasdaq-100.</p><p class="micro context">${context}</p><a href="/invest/#performance">See the track record →</a></article></div><p class="now-close">I bring a current view of how AI changes a business’s economics and practical experience of running an operation on AI.</p>`,'navy')
 +rail('working-together','03','How I work',`<h2>How I work</h2><p class="intro">First I make the economics visible. Then I find the real constraint and rebuild the business around it together with its management team. It works when a sponsor wants the outcome and gives me the authority to change how the business works. The aim is a business that keeps producing the result after I leave.</p><div class="open-to"><p class="eyebrow">Ways of working</p><div class="three">${[['Interim leadership','A defined problem and a measurable objective. I diagnose, redesign and stay through the hard part of execution. Then I hand over to the team.'],['A permanent<br>role with equity','A leadership role where the problem keeps evolving. Decision rights and equity mean I share in the value I help create.'],['Co-founding','A partnership with real ownership in a new business that cheap intelligence makes possible.']].map(([title,body])=>`<article><h3>${title}</h3><p>${body}</p></article>`).join('')}</div><p class="fit"><span class="micro">Roles that fit</span>Interim COO or transformation lead · Portfolio-company operating role · COO or CPO in fintech</p></div>`)
 +rail('contact','04','Contact',`<div class="contact-grid"><div><h2>What needs<br>to change?</h2><p class="intro">Tell me what’s at stake and where it is stuck.</p></div><div><div class="email-row"><a class="btn email-link" aria-describedby="email-copy-status" href="mailto:&#118;&#108;&#97;&#100;&#64;&#119;&#104;&#101;&#110;&#105;&#110;&#116;&#101;&#108;&#108;&#105;&#103;&#101;&#110;&#99;&#101;&#105;&#115;&#102;&#114;&#101;&#101;&#46;&#99;&#111;&#109;">Email</a><span id="email-copy-status" class="copy-status" role="status" aria-live="polite" aria-atomic="true"></span></div><p class="contact-secondary">${external(CALL,'Book a call ↗')}</p></div></div>`);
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
 const essays=[['Essay','Who gets rich when intelligence is free?','What becomes worth owning when intelligence stops being scarce.',R+'p/thesis'],['Essay','Every technology boom borrows from the future','How the rush to finance a technology changes who profits from it.',R+'p/time-path']];
 const invest=`<section class="wrap invest-hero"><div><p class="eyebrow">AI Capital Cycle Strategy</p><h1>Investing through<br>the AI capital cycle</h1><p class="lead">Railways and the internet changed the economy and followed the same capital cycle: money arrived before the earnings, prices ran ahead and then corrected. The lasting fortunes went to investors who owned the right assets at the right point in the cycle.</p><p class="lead">I expect AI to follow the same path over the coming decade. For public-market investors I think it is a once-in-a-generation opportunity, but not one to buy and wait on. This portfolio follows the cycle month by month.</p></div></section>


 <section id="performance" class="wrap invest-section"><div class="section-heading"><h2>Returns and risk</h2><p class="micro">Month-end · ${date(d.asOfDate)} · Unaudited</p></div>${chartViews}<div class="two results"><div><h3>Returns</h3>${returns}</div><div><h3>Risk</h3>${risk}<p>A concentrated portfolio moves more than the index. The reserve provides capital to buy the correction.</p></div></div><p class="micro context">Month-end, ${context.replace('gross of fees','gross of fees, after trading costs')}</p></section>
 <section id="portfolio" class="wrap invest-section"><div class="section-heading"><h2>Where the portfolio stands</h2><p class="micro">${date(d.asOfDate)}</p></div>${currentAllocation ? '' : '<p class="intro">AI equities are below their long-term range while prices run ahead of profits. The balance sits in reserve and in hard assets.</p>'}<div class="two portfolio"><div><h3>${currentAllocation ? 'Allocation by sleeve' : 'Allocation by part'}</h3>${allocation}<p class="micro allocation-key"><b></b> ${currentAllocation ? 'Weight ·' : 'Today <i></i> Long-term range ·'} Scale 0–${allocationScale}%</p></div><div><h3>${currentAllocation ? 'Largest published positions' : 'Largest positions'}</h3>${holdings}</div></div>${currentAllocation ? '' : `<div class="three portfolio-notes">${[['AI parts below range','The AI parts are filled from the reserve when prices correct, on signals set in advance.'],['Macro above range','The macro weight falls as new money goes to the AI parts.'],['Reserve above range','Cash, short-term bonds and put options, held for the correction.']].map(([title,body])=>`<article><h3>${title}</h3><p>${body}</p></article>`).join('')}</div>`}</section>
 <section id="reviews" class="wrap invest-section"><div class="section-heading"><h2>Monthly reviews</h2>${external(R+'archive','All reviews ↗')}</div><p class="intro">Each review says where the cycle stands, what changed and what the portfolio did.</p><div class="reviews">${[...essays,...v7.reviews.slice(0,3)].map(([date,title,body,url],i)=>`<article><p class="eyebrow">${i===2?'Latest · ':''}${e(date)}</p><div><h3>${external(url,e(title))}</h3><p>${e(body)}</p></div>${external(url,'Read ↗')}</article>`).join('')}</div></section>${signup()}`;
 const original=await read('dist/index.html');
 const assetVersion=createHash('sha256').update(await read('src/styles/landing.css')).update(await read('src/scripts/landing.js')).digest('hex').slice(0,12);
 const header=key=>`<a class="skip-link" href="#site-content">Skip to content</a><header id="top" class="wrap header"><a class="brand" href="/" aria-label="When Intelligence Is Free home"><img class="brand-logo" src="/assets/brand/WIF_brandmark_research_investments_advisory.png" width="2172" height="724" alt="When Intelligence Is Free · Research, Investments, Advisory"></a><nav aria-label="Main navigation"><a href="/#record">Record</a>${external(R,'Research ↗')}<a href="/invest/"${key==='invest'?' aria-current="page"':''}>Invest</a><a class="btn" href="/#contact">Contact</a></nav></header>`;
 const footer=`<footer class="wrap footer"><p>© 2026 When Intelligence Is Free</p><p class="footer-disclaimer">Not investment advice or an offer</p><div>${external(R,'Research ↗')}${external(L,'LinkedIn ↗')}<a href="#top">Back to top ↓</a></div></footer>`;
 // Remove old generated routes from both publishing layouts; financial inputs stay untouched.
 for(const base of ['dist','dist/client']) for(const old of ['research','advisory','investments','about','strategy','performance','certificate','letter']) await rm(resolve(root,base,old),{recursive:true,force:true});
 const pages={home,invest};
 for(const [key,body] of Object.entries(pages)){
  const path=key==='home'?'/':'/invest/';
  const title=key==='home'?'Vladimir Goloborodko · When Intelligence Is Free':'Invest · When Intelligence Is Free';
  const description=key==='home'?'I find where value is trapped in a business and lead the change that releases it.':'Investing through the AI capital cycle. Returns, risk, portfolio and monthly reviews.';
  let head=original.slice(0,original.indexOf('</head>')).replace(/<title>[\s\S]*?<\/title>/,`<title>${title}</title>`).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,'').replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g,`$1${e(description)}"`).replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*"/g,`$1${e(title)}"`).replace(/(<meta property="og:url" content=")[^"]*"/,`$1https://whenintelligenceisfree.com${path}"`).replace(/<link rel="canonical"[^>]*>/,`<link rel="canonical" href="https://whenintelligenceisfree.com${path}">`).replace(/<meta name="robots"[^>]*>/,`<meta name="robots" content="${production?'index,follow,max-image-preview:large':'noindex,nofollow'}">`);
  // Owner chose to retain the current sharing card on 17 November 2026 (M1).
  const socialImage='social-ai-capital-cycle-v2-1200x630.png';
  const socialAlt='When Intelligence Is Free · AI Capital Cycle Strategy. Buildout · Digestion · Diffusion.';
  head=head.replace(/en_US/g,'en_GB').replace(/(<meta (?:property|name)="(?:og:image(?::secure_url)?|twitter:image)" content=")[^"]*"/g,`$1https://whenintelligenceisfree.com/assets/${socialImage}"`).replace(/(<meta (?:property|name)="(?:og:image:alt|twitter:image:alt)" content=")[^"]*"/g,`$1${e(socialAlt)}"`).replace(/—/g,'·');
  if(key==='home')head+=`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Person',name:'Vladimir Goloborodko',url:'https://whenintelligenceisfree.com/',image:'https://whenintelligenceisfree.com/assets/portrait.jpeg',sameAs:[L,R]})}</script>`;
  const dest=resolve(root,'dist',key==='home'?'':key);await mkdir(dest,{recursive:true});
  await writeFile(resolve(dest,'index.html'),`${head}<link rel="stylesheet" href="/assets/landing.css?v=${assetVersion}"></head><body>${header(key)}<main id="site-content">${body}</main>${footer}<script src="/assets/site.js?v=${assetVersion}" defer></script><script src="/assets/landing.js?v=${assetVersion}" defer></script></body></html>`);
 }
 await copyFile(resolve(root,'src/styles/landing.css'),resolve(root,'dist/assets/landing.css'));
 await copyFile(resolve(root,'src/scripts/landing.js'),resolve(root,'dist/assets/landing.js'));
 // A real 404 prevents Cloudflare Pages' SPA fallback serving Home at retired URLs.
 await writeFile(resolve(root,'dist/404.html'),'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found · When Intelligence Is Free</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/assets/landing.css"></head><body><main class="wrap rail-section"><h1>Page not found</h1><p><a href="/">Home</a> · <a href="/invest/">Invest</a></p></main></body></html>');
 const redirects='/about / 301\n/about/ / 301\n/about/index.html / 301\n';
 await writeFile(resolve(root,'dist/_redirects'),redirects);
 let worker=await read('scripts/sites-worker.mjs');
 worker=worker.replace('if (["/advisory", "/advisory/", "/advisory/index.html"].includes(url.pathname))','if (["/about", "/about/", "/about/index.html"].includes(url.pathname))').replace('url.pathname = "/about/";','url.pathname = "/";').replace(/    if \(\["\/research"[\s\S]*?\n    }\n/,'');
 for(const file of ['dist/_worker.js','dist/server/index.js'])await writeFile(resolve(root,file),worker);
 await writeFile(resolve(root,'dist/robots.txt'),production?'User-agent: *\nAllow: /\nSitemap: https://whenintelligenceisfree.com/sitemap.xml\n':'User-agent: *\nDisallow: /\n');
 await writeFile(resolve(root,'dist/sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://whenintelligenceisfree.com/</loc></url><url><loc>https://whenintelligenceisfree.com/invest/</loc></url></urlset>');
 await cp(resolve(root,'dist/invest'),resolve(root,'dist/client/invest'),{recursive:true});
 await cp(resolve(root,'dist/assets'),resolve(root,'dist/client/assets'),{recursive:true});
 for(const file of ['index.html','404.html','_redirects','robots.txt','sitemap.xml'])await copyFile(resolve(root,'dist',file),resolve(root,'dist/client',file));
 const evidence=JSON.parse(await read('.release/release-evidence.json'));
 Object.assign(evidence,{build_mode:'landing-production',production_ready:production,production_blockers:[],approval_record:'docs/landing-release-2026-11-16.md',production_published:false});
 await writeFile(resolve(root,'.release/release-evidence.json'),JSON.stringify(evidence,null,2)+'\n');
 console.log('Built Home and Invest landing pages.');
}
