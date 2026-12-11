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

const societyOutcomes = [
  ['Inequality', 'High country income, narrow citizens’ claims.', 'The country can afford a good life that many of its citizens cannot.'],
  ['Shared security', 'High country income, broad citizens’ claims.', 'Enough to live on, and most people can claim a share.', 'shared-security'],
  ['Exclusion', 'Low country income, narrow citizens’ claims.', 'With little public support, families live on what they can earn or share.'],
  ['Decay', 'Low country income, broad citizens’ claims.', 'People have rights, but there is too little income to honour them all.']
];

const workflow = [
  ['Research', 'Agents gather the evidence on companies and the AI cycle and draft the analysis.'],
  ['Cycle read', 'Every month the system works out again where the AI capital cycle stands.'],
  ['Decision', 'I set the posture and decide every position. No agent places an order.', 'Human gate'],
  ['Portfolio operations', 'Limits, sizing and checks run across the whole book.'],
  ['Reporting', 'The monthly review, the live record and essays go out once I approve them.', 'Human gate']
];

const cadence = [
  ['Every week', 'Holdings, the watchlist and risk limits are checked against the doctrine.'],
  ['Every month', 'The book closes, the cycle read is redone, decisions are made and the review is published.'],
  ['Every quarter', 'Every holding and the watchlist are re-scored against the four routes.']
];

const valueChain = [
  ['Operating model', 'Who owns each outcome, where capacity goes, what AI runs and which decisions stay with people.'],
  ['Unit economics', 'A lower cost to serve and more capacity for every customer and every team.'],
  ['Business case', 'The savings fund a better proposition, faster growth or higher margins.'],
  ['Enterprise value', 'Profitable growth that raises what the business is worth.']
];

const principles = [
  ['Technoserv · 2014–2017', 'Align authority<br>with accountability', 'People who own an outcome need the resources to deliver it. Project managers at Technoserv owned the P&L but had to fight for staff, so I dissolved the separate project management department and moved the work into client portfolios that the resource departments staffed.'],
  ['DEGIRO · 2019–2021', 'Make trade-offs explicit', 'Product, business and compliance should decide together where capacity creates the most value. At DEGIRO one backlog and a quarterly business review replaced trade-offs the founders had been making by hand.'],
  ['Woolsocks · 2021–2025', 'Find what is worth scaling', 'A growth plan needs evidence of where customers get value. When growth at Woolsocks came in below plan, I built the funnel from install to the actions people came back for, and management started deciding on its numbers.'],
  ['When Intelligence Is Free · Now', 'Delegate the work,<br>keep the decisions', 'AI agents can carry an operation end to end when the decision points are designed in from the start. In my practice they run research, portfolio operations, reporting and publication, and every decision goes through me.']
];

const cases = [
  {
    label: 'Fintech scale-up · Online broker',
    title: 'A founder-led broker had outgrown the way it decided what to build.',
    company: 'DEGIRO',
    role: 'Head of Product & Operating Model · 2019–2021',
    situation: 'DEGIRO was growing fast and still ran like a start-up. Customer features, regulatory obligations and other business requests competed for the same three functional teams, and the founders could no longer weigh them by hand.',
    action: 'I built the product function from scratch: nine Product Owners, 12 cross-functional squads in three tribes and a quarterly business review where business, compliance and product decided together where capacity went.',
    result: '<strong>A growing team could run under professional management,</strong> without the founders in every trade-off. Product and engineering doubled to about 60 people as clients grew into the millions, and I stayed through the 2020 acquisition by flatex and the integration that followed.',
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
    label: 'Consumer fintech · €100M venture builder',
    title: 'When growth fell short, the funnel showed where the value was.',
    company: 'Woolsocks / APC',
    role: 'Head of Product · Shareholder · 2021–2025',
    situation: 'DEGIRO’s founders invited me into their venture builder, APC, as a shareholder to scale product at Woolsocks, a cashback app linked to people’s bank accounts. I built six product teams across Amsterdam and the Baltics for the growth everyone expected. It came in below plan, and the founder cut capacity.',
    action: 'With a smaller team I took the product funnel myself, from install and sign-up to the actions people came back for, and used it to find where users got value. My team also took on the remaining product work. I led the integration of five acquired businesses into one app and argued for focusing a broad proposition on cashback.',
    result: '<strong>Management decisions moved onto funnel numbers,</strong> and over time the business focused on cashback. The app passed three million users, including those from acquired businesses, with about 300,000 active every month.',
    open: true
  },
  {
    label: 'Payments start-up · Founder',
    title: 'Paying pilots, four pivots and the decision to close.',
    company: 'SmartPay',
    role: 'Founder · 2018–2019',
    stat: '4 pivots',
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
  const essay = (index, label, summary = essays[index][1]) => {
    const [title, , url] = essays[index];
    return `<aside class="essay-card">
      <p class="micro">${label}</p>
      <div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(summary)}</p></div>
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
  ${rail('society', '03', 'The society', `
    <p class="eyebrow">Who has a claim on it</p>
    <h2>What kind of society AI leaves behind</h2>
    <p class="intro">As AI and robots do more of the work, I expect a smaller share of income to come from wages and a larger share to flow to those who own the assets doing the work. How countries navigate that shift will depend on their values and what their public finances allow.</p>
    <figure class="outcome-chart" aria-label="Four possible outcomes by country income and citizens’ claims">
      <div class="outcome-axis-y micro" aria-hidden="true">
        <span>High</span><span class="outcome-axis-title">Country income</span><span>Low</span>
      </div>
      <div class="outcome-grid">
        ${societyOutcomes.map(([name, position, text, className = '']) => `<article${className ? ` class="${className}"` : ''}>
          <h3>${name}</h3>
          <span class="outcome-position">${position}</span>
          <p>${text}</p>
        </article>`).join('')}
      </div>
      <div class="outcome-axis-x micro" aria-hidden="true">
        <span>Narrow</span><span class="outcome-axis-title">Citizens’ claims</span><span>Broad</span>
      </div>
    </figure>
    ${essay(2, 'The society essay')}`)}
  <aside class="wrap rail before-this" id="record">
    <p class="micro">Before this</p>
    <div><p>I’ve spent two decades building digital businesses and redesigning how they scale, from building DEGIRO’s first product organisation to refocusing Woolsocks when growth fell short. Today I use the same approach to run an AI-native research and investment practice.</p>
    <a href="/about/">About me →</a></div>
  </aside>`;
}

export function renderAbout({ bookCall, email }) {
  const milestones = [
    ['Value creation', '$7M <span>→</span> $15M', 'Revenue in three years, with margin from breakeven to about 30%.'],
    ['Product scale-up', '12 squads', 'DEGIRO’s first product organisation, built for rapid growth.'],
    ['Product integration', '5 businesses', 'Integrated into one Woolsocks app with 3M+ users.'],
    ['AI-native operations', '1 operator', 'Research, portfolio operations, reporting and publication, run with AI agents.']
  ];
  return `<section class="wrap home-hero">
    <div><p class="eyebrow"><strong>Vladimir Goloborodko</strong> · Head of Product · CPO · AI-native Product &amp; Operations</p>
    <h1>I build digital businesses <span>and redesign how they scale</span></h1>
    <p class="lead">I look at product and operating decisions as an owner would, by what they add to the value of the business. Over two decades I have taken a 200-person consulting unit from breakeven to about 30% margin and built DEGIRO’s first product organisation as the broker grew into the millions. At Woolsocks I refocused the product when growth came in below plan. Today I run my own research and investment practice on an AI-native operating model I designed.</p>
    <div class="actions"><a class="btn" href="#contact">Get in touch ↓</a><a href="#how-i-work">How I work ↓</a></div></div>
    <img src="/assets/portrait.jpeg" width="800" height="1000" alt="Vladimir Goloborodko">
  </section>
  <div class="wrap proof">${milestones.map(([label, stat, body]) => `<article><p class="eyebrow">${label}</p><p class="stat">${stat}</p><p>${body}</p></article>`).join('')}</div>
  ${rail('how-i-work', '01', 'How I work', `<h2>Product and operations, <span>designed as one system</span></h2>
    <p class="intro">As AI moves into products and workflows, much of the work an operations team does becomes part of the product. I treat operating model design as part of product leadership and judge it as an owner would: by the business case it makes possible and what that adds to the value of the company.</p>
    <div class="value-panel"><p class="eyebrow">Where the value comes from</p>
      <div class="editorial-grid value-chain">${valueChain.map(([title, body], index) => `<article><p class="eyebrow">0${index + 1}</p><h3>${title}</h3><p>${body}</p></article>`).join('')}</div>
    </div>
    <div class="principles">${principles.map(([label, title, body]) => `<article><p class="eyebrow">${label}</p><h3>${title}</h3><p>${escapeHtml(body)}</p></article>`).join('')}</div>`)}
  ${rail('record', '02', 'Record', `<h2>Selected decisions</h2>
    ${cases.map(({ label, title, company, role, situation, action, result, open, stat }) => `<details class="seat"${open ? ' open' : ''}>
      <summary>
        <div class="seat-heading"><span class="eyebrow">${label}</span><h3>${escapeHtml(title)}</h3><p><strong>${company}</strong> · ${escapeHtml(role)}</p></div>
        ${stat ? `<span class="seat-stat">${stat}</span>` : ''}
        <span class="toggle" aria-hidden="true"></span>
      </summary>
      <div class="seat-grid"><div><p class="micro">Situation</p><p>${escapeHtml(situation)}</p></div><div><p class="micro">What I did</p><p>${escapeHtml(action)}</p></div><div><p class="micro">Result</p><p>${result}</p></div></div>
    </details>`).join('')}`)}
  ${rail('now', '03', 'Now', `<p class="eyebrow">When Intelligence Is Free</p>
    <h2>An AI-native operation, built like a product</h2>
    <p class="intro">I research how AI changes what businesses can charge for, invest on what I find and publish a review every month. I designed the operation like a product: AI agents run it end to end on a weekly, monthly and quarterly cycle, with a human gate at every decision, and it takes a fraction of my time.</p>
    <div class="editorial-grid workflow">${workflow.map(([name, body, label], index) => `<article><p class="micro">0${index + 1}</p><h3>${name}</h3><p>${body}</p>${label ? `<p class="micro phase-label">${label}</p>` : ''}</article>`).join('')}</div>
    <p class="now-close">Building it showed me where most of the value of AI sits for a business: in an operating model redesigned around a much lower cost of intelligence, and in what the business chooses to do with the savings.</p>
    <div class="system-links"><details class="system-details">
      <summary>How the system runs →</summary>
      <div class="editorial-grid cadence">${cadence.map(([label, body]) => `<article><h3 class="eyebrow">${label}</h3><p>${body}</p></article>`).join('')}</div>
    </details><a href="/invest/#performance">The live record →</a></div>`, 'navy')}
  ${rail('contact', '04', 'Contact', `<h2>Get in touch</h2>
    <p class="intro">I am looking for a digital business where AI is changing how it works and a better operating model can carry a bigger business case: a CPO or Head of Product role, or a combined product and operations remit. A permanent role with meaningful equity, so that I share in the value I help create, or an interim product executive mandate. When Intelligence Is Free runs on a fraction of my time, so the role would have my full attention. Based in the Netherlands and open to relocation worldwide.</p>
    <div class="actions">${bookCall}${email}</div>
    <p id="email-copy-status" class="copy-status" role="status" aria-live="polite" aria-atomic="true"></p>`)}`;
}
