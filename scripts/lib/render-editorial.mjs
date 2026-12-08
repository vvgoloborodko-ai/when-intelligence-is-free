import { escapeHtml } from './render-investments.mjs';

const valueRoutes = [
  ['Substitute', 'AI does the work, and its price heads toward zero. Value leaves the businesses that sold it.'],
  ['Amplify', 'AI makes people and assets far more productive. Value moves to what it complements.'],
  ['Reprice', 'What AI cannot produce becomes scarce: power, trusted data, physical capacity. It re-rates.'],
  ['Unlock', 'Work that was too expensive becomes possible. New categories and markets appear.']
];

const phases = [
  ['Now', 'Buildout', 'Capital races to finance and build AI capacity.'],
  ['Next', 'Digestion', 'Cash flows must justify the capital already spent. Prices correct.'],
  ['Then', 'Diffusion', 'Cheap intelligence reshapes businesses across the economy.']
];

const workflow = [
  ['Research', 'Agents screen businesses for how AI changes their costs and pricing power.'],
  ['Cycle read', 'Where the AI capital cycle stands, and what that means for each position.'],
  ['Decision', 'I make every investment decision. No model places an order.', 'Human approval'],
  ['Operations', 'Positions, risk limits and reporting run on the system.'],
  ['Publication', 'Essays, reviews and site updates go out after my review.', 'Human approval']
];

const cadence = [
  ['Every week', 'Holdings, the watchlist and risk limits are checked against the doctrine.'],
  ['Every month', 'The book closes, the cycle read is redone, decisions are made and the review is published.'],
  ['Every quarter', 'Every holding and the watchlist are re-scored against the four routes.']
];

const cases = [
  {
    label: 'Fintech scale-up · Online broker',
    title: 'A founder-led broker had outgrown the way it decided what to build.',
    company: 'DEGIRO',
    role: 'Head of Product & Operating Model · 2019–2021',
    situation: 'DEGIRO was growing fast and still ran like a start-up. Customer features, regulatory obligations and other business requests competed for the same three functional teams, and the founders could no longer weigh them by hand.',
    action: 'I built the product function from scratch: nine Product Owners, 12 cross-functional squads in three tribes and a quarterly business review where business, compliance and product decided together where capacity went.',
    result: '<strong>Growing team could run under professional management,</strong> without the founders in every trade-off. Product and engineering doubled to about 60 people as clients grew into the millions, and I stayed through the 2020 acquisition by flatex and the integration that followed.',
    open: true
  },
  {
    label: 'Consumer fintech · €100M venture builder',
    title: 'When growth fell short, the funnel showed where the value was.',
    company: 'Woolsocks / APC',
    role: 'Head of Product · Shareholder · 2021–2025',
    situation: 'DEGIRO’s founders invited me into their venture builder, APC, as a shareholder to scale product at Woolsocks, a cashback app linked to people’s bank accounts. I built six product teams across Amsterdam and the Baltics for the growth everyone expected. It came in below plan, and the founder cut capacity.',
    action: 'With a smaller team I took the product funnel myself, from install and sign-up to the actions people came back for, and used it to find where users got value. I argued for focusing a broad proposition on cashback and led the integration of five acquired businesses into one app.',
    result: '<strong>Management decisions moved onto funnel numbers,</strong> and over time the business focused on cashback. The app passed three million users, including those from acquired businesses, with about 300,000 active every month.',
    open: true
  },
  {
    label: 'Consulting · Fortune Global 500 banks',
    title: 'Project managers owned the P&L but had to fight for their teams.',
    company: 'Technoserv Consulting',
    role: 'Programme & Portfolio Lead, 2007–2013 · Head of Business Unit, 2014–2017',
    situation: 'I took over a 200-person consulting unit for banks that barely broke even. Project managers owned their P&L but had little say over staffing and no one to mentor them. Inexperienced teams on demanding fixed-price contracts produced loss-making projects.',
    action: 'I dissolved the separate project management department, led the managers myself, replaced about half of my direct reports, changed the incentives and dropped work that could not pay. The work moved into five client portfolios that the resource departments staffed, and I mentored the portfolio leaders in the field while running a portfolio of my own.',
    result: 'Revenue grew from <strong>$7M to $15M</strong> and margin from roughly <strong>breakeven to about 30%</strong> in three years, and the unit grew to about 250 people. After I left, the leaders I had appointed took the model past 1,000 people.',
    open: true
  },
  {
    label: 'Payments start-up · Founder',
    title: 'Paying pilots, four pivots and the decision to close.',
    company: 'SmartPay',
    role: 'Founder · 2018–2019',
    situation: 'My own payments start-up. As a team from Eastern Europe we were accepted into a Dutch accelerator and raised funding to test the first hypothesis with customers.',
    action: 'The first hypothesis failed in pilots. We pivoted four times. Each pivot meant a new hypothesis, a changed product and another round of customer tests.',
    result: 'No version showed enough demand to build a business around, so I wound the company down. I could see the thesis weakening before I was ready to stop.'
  }
];

export function rail(id, number, label, content, className = '') {
  return `<section id="${id}" class="rail-section ${className}">
    <div class="wrap rail">
      <p class="rail-label"><span>${number}</span> ${label}</p>
      <div>${content}</div>
    </div>
  </section>`;
}

export function renderResearch({ signup, latestReview, proof, essays, external }) {
  const [reviewDate, title, summary, url] = latestReview;
  const essay = (index, label, summary) => {
    const [title, , url] = essays[index];
    return `<aside class="essay-card">
      <p class="micro">${label}</p>
      <div><h3>${escapeHtml(title)}</h3><p>${summary}</p></div>
      ${external(url, 'Read ↗', `Read ${title}`)}
    </aside>`;
  };
  return `<section class="wrap research-hero">
    <div><h1>Who gets rich when intelligence is free?</h1>
    <p class="lead">Great fortunes are made in the rare moments when a technology changes what everything costs, as railways, electricity and the internet did. Cheap intelligence is the next shift of that size. The value can stay with the companies that sell AI, pass to the businesses that use it or build industries that do not exist yet, and that is the question this research follows.</p></div>
    ${signup}
  </section>
  <section class="navy proof-band">
    <div class="wrap two">
      <article><p class="eyebrow">Latest review · ${escapeHtml(reviewDate)}</p><h2>${escapeHtml(title)}</h2><p>${escapeHtml(summary)}</p>${external(url, 'Read the review ↗')}</article>
      <article><p class="eyebrow">Live portfolio since January 2025</p>
        <h2 class="record">${proof.strategy} <small>vs</small> ${proof.benchmark}</h2>
        <p>The strategy against the Nasdaq-100, about ${proof.annual} a year.</p>
        <p class="micro">${proof.context}</p><a href="/invest/">See investments →</a>
      </article>
    </div>
  </section>
  ${rail('thesis', '01', 'The thesis', `
    <p class="eyebrow">Who captures the value</p>
    <h2>Own what stays scarce when intelligence becomes abundant</h2>
    <p class="intro">When cognition gets cheap, value takes one of four routes. Every business I study, and every holding in the portfolio, is tested against them.</p>
    <div class="editorial-grid value-routes">${valueRoutes.map(([name, text], index) => `<article><p class="eyebrow">0${index + 1}</p><h3>${name}</h3><p>${text}</p></article>`).join('')}</div>
    ${essay(0, 'The founding essay', 'Where profits move as AI erodes the businesses we own today, and how to invest through the change.')}`)}
  ${rail('cycle', '02', 'The cycle', `
    <p class="eyebrow">How much of it is already in the price</p>
    <h2>Where we are in the capital cycle</h2>
    <p class="intro">Every technology boom borrows from the future. Capacity is financed before its returns are proven, so prices overshoot, correct and then the technology spreads. The direction can be right and the price still wrong.</p>
    <div class="editorial-grid phase-grid">${phases.map(([label, name, text], index) => `<article class="${index === 0 ? 'current-phase' : ''}"><p class="micro phase-label">${label}</p><h3>${name}</h3><p>${text}</p></article>`).join('')}</div>
    ${essay(1, 'The cycle essay', 'Why AI can be one of the best technologies of our time and one of the worst investments of its first decade.')}`)}
  ${rail('system', '03', 'The system', `
    <p class="eyebrow">How it runs</p>
    <h2>A one-person investment operation, built like a product</h2>
    <p class="intro">AI agents prepare the work: research, the cycle read, portfolio operations, reporting and publication. The agents work from written rules: an investment doctrine, a process map and publication standards, and together they do the work of an analyst, an operations and reporting desk, an editor and a web developer.</p>
    <div class="editorial-grid workflow">${workflow.map(([name, text, label], index) => `<article><p class="micro">0${index + 1}</p><h3>${name}</h3><p>${text}</p>${label ? `<p class="micro phase-label">${label}</p>` : ''}</article>`).join('')}</div>
    <div class="editorial-grid cadence">${cadence.map(([label, text]) => `<article><h3 class="eyebrow">${label}</h3><p>${text}</p></article>`).join('')}</div>
    <div class="system-link"><a href="/invest/#performance">See the live record →</a></div>`, 'navy')}
  <aside class="wrap rail before-this" id="record">
    <p class="micro">Before this</p>
    <div><p>Two decades building and scaling digital businesses: a 200-person P&L in consulting, a payments start-up I founded, DEGIRO’s first product organisation and six product teams at Woolsocks.</p>
    <a href="/about/">About me →</a></div>
  </aside>`;
}

export function renderAbout({ bookCall, email }) {
  const milestones = [
    ['Fintech scale-up', '12 squads', 'DEGIRO’s first product organisation, built from scratch.'],
    ['Consumer fintech', '5 acquisitions', 'Integrated into one Woolsocks app with 3M+ users.'],
    ['Business unit P&L', 'Breakeven <span>→</span> 30%', 'Margin in three years, with revenue from $7M to $15M.']
  ];
  return `<section class="wrap home-hero">
    <div><p class="eyebrow"><strong>Vladimir Goloborodko</strong> · Head of Product / CPO / GM · Fintech &amp; digital platforms</p>
    <h1>I build and scale digital products</h1>
    <p class="lead">One of DEGIRO’s founders hired me to build the broker’s first product organisation. After the sale to flatex, the founders brought me into Woolsocks to scale its teams, and when growth came in below plan, I rebuilt the product around one funnel to find where users got value. Before that I ran a 200-person consulting business with full P&amp;L responsibility.</p>
    <div class="actions"><a class="btn" href="#contact">Get in touch ↓</a><a href="#record">See the record ↓</a></div></div>
    <img src="/assets/portrait.jpeg" width="800" height="1000" alt="Vladimir Goloborodko">
  </section>
  <div class="wrap proof">${milestones.map(([label, stat, body]) => `<article><p class="eyebrow">${label}</p><p class="stat">${stat}</p><p>${body}</p></article>`).join('')}</div>
  ${rail('record', '01', 'Record', `<h2>Selected decisions</h2>
    ${cases.map(({ label, title, company, role, situation, action, result, open }) => `<details class="seat"${open ? ' open' : ''}>
      <summary><span class="eyebrow">${label}</span><h3>${title}</h3><p><strong>${company}</strong> · ${escapeHtml(role)}</p>${open ? '' : '<span class="seat-stat">4 pivots</span>'}<span class="toggle" aria-hidden="true"></span></summary>
      <div class="seat-grid"><div><p class="micro">Situation</p><p>${situation}</p></div><div><p class="micro">What I did</p><p>${action}</p></div><div><p class="micro">Result</p><p>${result}</p></div></div>
    </details>`).join('')}`)}
  ${rail('now', '02', 'Now', `<h2>When Intelligence Is Free</h2>
    <p class="intro">I research how AI changes what businesses can charge for, invest on what I find and publish a review every month. The whole operation runs on a system of AI agents I designed, and I make every decision.</p>
    <div class="actions"><a href="/#system">How the system runs →</a><a href="/invest/#performance">The live record →</a></div>`)}
  ${rail('contact', '03', 'Contact', `<h2>Get in touch</h2>
    <p class="intro">When Intelligence Is Free now runs on a fraction of time, so I am open to another interesting challenge: Head of Product / CPO / GM role of digital product with meaningful equity or interim Product executive mandate. Based in the Netherlands and open to relocation worldwide.</p>
    <div class="actions">${bookCall}${email}</div><p id="email-copy-status" class="copy-status" role="status" aria-live="polite" aria-atomic="true"></p>`)}`;
}
