import { portfolioIcon, renderPortfolioHeader, renderPortfolioFooter } from "../../src/professional/portfolio-shell.mjs";
import { notes } from "./program-notes.mjs";
import { station } from "./station.mjs";
import { pages, sectionHTML, escapeHTML as esc, theme } from "./portfolio.mjs";
import { role, record, programs } from "./research-record.mjs";
import { css } from "./research-style.mjs";
export { css };
export const portfolioInteractions = `
const probe = document.querySelector('[data-probe]');
if (probe) {
  const slider = probe.querySelector('input');
  const marker = probe.closest('figure').querySelector('[data-probe-marker]');
  function inspect() {
    const t = Number(slider.value);
    const remaining = 2 ** (-t / Number(probe.dataset.halfLife));
    const x = 32 + 120 * t;
    const line = marker.querySelector('line');
    line.setAttribute('x1', x);
    line.setAttribute('x2', x);
    const point = marker.querySelector('circle');
    point.setAttribute('cx', x);
    point.setAttribute('cy', 163 - 136 * remaining);
    const reading = t.toFixed(2) + ' units · ' + (100 * remaining).toFixed(2) + '% remaining';
    probe.querySelector('output').textContent = reading;
    slider.setAttribute('aria-valuetext', reading);
  }
  inspect();
  marker.setAttribute('visibility', 'visible');
  probe.hidden = false;
  slider.addEventListener('input', inspect);
  probe.querySelector('[data-reset-probe]').addEventListener('click',()=>{ slider.value='1';inspect(); });
}
const search = document.querySelector('#index-search');
if (search) {
  document.querySelector('#search-label').hidden = false;
  const entries = [...document.querySelectorAll('#directory li')];
  search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const entry of entries) {
      entry.hidden = !entry.textContent.toLowerCase().includes(query);
      if (!entry.hidden) count++;
    }
    document.querySelector('#result-count').textContent = count + (count === 1 ? ' result' : ' results');
  });
}
`;

export const script = theme + portfolioInteractions;

const nav = [
  ["Research", "/research/"],
  ["Engineering", "/work/"],
  ["Developer", "/developer/"],
  ["Writing", "/writing/"],
  ["Studio", "/studio/"],
  ["Résumé", "/resume/"],
];
const link = (href, title) => `<a href="${esc(href)}">${esc(title)}</a>`;
const heading = (label, title, description) =>
  `<header class="page-head"><p class="kicker">${esc(label)}</p><h1>${esc(title)}</h1><p class="lede">${esc(description)}</p></header>`;
function detailBanner({title, description, artwork, icon, label = "", back}) {
  return `<header class="pf-detail-banner pf-detail-${artwork}">
    ${artwork === "merit" ? `<div class="pf-detail-emblem">${portfolioIcon("layers")}</div>` : `<img src="/portfolio/${artwork}.webp" alt="" width="640" height="425" decoding="async">`}
    ${back ? `<a class="pf-detail-back" href="${back[0]}">${portfolioIcon("back")}${back[1]}</a>` : ""}
    <span class="pf-detail-badge">${portfolioIcon(icon)}</span>
    ${label ? `<span class="kicker">${label}</span>` : ""}
    <h1>${title}</h1><p>${description}</p>
  </header>`;
}
function jumpLinks(label, items, destinations = false) {
  return `<nav class="pf-local-nav${destinations ? " pf-destination-nav" : ""}" aria-label="${label}">${items.map(([href,title]) =>
    destinations ? `<a href="${esc(href)}">${esc(title)}${portfolioIcon("chevron")}</a>` : link(href,title)).join("")}</nav>`;
}
function rows(entries) {
  return entries
    .map(
      ([tag, title, body, href, action]) =>
        `<article class="item"><span class="kicker">${esc(tag)}</span><div><h3>${esc(title)}</h3><p>${esc(body)}</p>${href ? link(href, action) : ""}</div></article>`,
    )
    .join("");
}
function chart(halfLife = 1, interactive = false) {
  const path = Array.from(
    { length: 121 },
    (_, i) =>
      `${i ? "L" : "M"}${32 + i * 4},${(163 - 136 * 2 ** (-i / 30 / halfLife)).toFixed(2)}`,
  ).join(" ");
  return `<figure class="plot"><svg viewBox="0 0 550 200" role="img" aria-label="Normalized concentration falls exponentially from one over four time units."><path class="grid" d="M32 27H512 M32 95H512 M32 163H512 M32 27V163 M152 27V163 M272 27V163 M392 27V163 M512 27V163"/><path class="curve" d="${path}"/>${interactive ? '<g data-probe-marker visibility="hidden" aria-hidden="true"><line y1="27" y2="163" stroke="#bedbd2" stroke-dasharray="4 4"/><circle r="5" fill="#ffe1a5" stroke="#0b2636" stroke-width="2"/></g>' : ""}<g fill="currentColor" font-size="13"><text x="7" y="32">1</text><text x="7" y="166">0</text><text x="30" y="185">0</text><text x="430" y="185">4 time units</text></g></svg><figcaption>Relative concentration · idealized first-order elimination</figcaption>${interactive ? `<div class="probe" data-probe data-half-life="${halfLife}" hidden><label for="probe-time">Inspect the curve</label><output for="probe-time" id="probe-output"></output><input type="range" id="probe-time" min="0" max="4" step="0.05" value="1" aria-label="Elapsed time in model units"><button type="button" data-reset-probe>Reset time</button></div>` : ""}</figure>`;
}
function showcase() {
  return `<section class="showcase" aria-labelledby="showcase-heading"><header class="showcase-heading"><div><p class="kicker">Projects, experiments & conversations</p><h2 id="showcase-heading">Explore what I’m building.</h2></div>${link("/work/", "All engineering work →")}</header><div class="showcase-grid">
    <article class="showcase-card merit-showcase"><div class="showcase-copy"><p class="kicker">Software · open source</p><h3>Merit.</h3><p>Trace an engineering claim back to its requirements and evidence. Explore the source and the limits of the verification toolkit.</p>${link("/work/merit/", "Explore Merit →")}</div><figure class="merit-diagram"><div class="diagram-top"><span>REVIEW CONTRACT</span><span>ILLUSTRATION</span></div><ol><li><span>01</span> Requirements</li><li><span>02</span> Test the behavior</li><li><span>03</span> Inspect the evidence</li></ol><figcaption>A review workflow, not a live execution.</figcaption></figure></article>
    <article class="showcase-card native-showcase"><div class="showcase-copy"><p class="kicker">Developer & product lab</p><h3>Made for everyday use.</h3><p>Native Apple-platform experiments, independent product testing and accessible interfaces.</p>${link("/developer/", "Open developer lab →")}</div><div class="device-study" aria-hidden="true"><div class="device-screen"><span class="device-pill"></span><div class="device-caption">DESIGN STUDY</div><div class="device-orbit"><span></span></div><div class="device-lines"><i></i><i></i><i></i></div></div></div></article>
    <article class="showcase-card openlab-showcase"><div class="showcase-copy"><p class="kicker">Show in development · working title</p><h3>Open Lab Live.</h3><p>Science, engineering, building things and conversations with curious people. Follow the studio as I prepare the show.</p><div class="showcase-links">${link("/podcast/", "Podcast")}${link("/live/", "Live channel")}${link("/watch/", "Watch")}</div></div><svg class="broadcast-wave" viewBox="0 0 360 100" aria-hidden="true" focusable="false"><path d="M0 50H360" stroke="currentColor" opacity=".25"/><path d="M0 50H25L32 40L40 61L48 30L58 73L67 18L77 82L86 36L95 58L110 50H139L147 42L155 67L164 22L176 78L188 34L200 57L211 50H235L242 39L253 67L266 25L278 74L290 35L302 61L313 50H360" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><p class="showcase-disclosure">Visit the existing channels for actual publication and broadcast status.</p></article>
  </div></section>`;
}
const featureDestinations = [
  ["/work/merit/", "Engineering / Merit", "Software and verifiable systems.", "code", "merit"],
  ["/research/", "The Open Lab", "Independent research, modeling and computation.", "flask", "research"],
  ["/developer/", "Developer Lab", "Apps, platforms and independent product testing.", "phone", "developer"],
  ["/studio/#open-lab-live", "Open Lab Live", "A show in development.", "audio", "studio"],
];

function publicHome(portrait) {
  const photo = portrait ? `<img class="pf-portrait" src="/professional/devon-portrait.avif" width="420" height="560" alt="Devon Alan Akins" fetchpriority="high">` : "";
  const destinations = featureDestinations.map(([href,title,description,icon,art]) =>
    `<li><a class="pf-tile" href="${href}">
      <img src="/portfolio/${art}.webp" alt="" width="640" height="425" decoding="async">
      <span class="pf-tile-icon pf-tile-${art}">${portfolioIcon(icon)}</span>
      <span class="pf-tile-copy"><strong>${title}</strong><span>${description}</span></span>
      <span class="pf-tile-next">${portfolioIcon("chevron")}</span>
    </a></li>`).join("");
  return `<section class="pf-home-hero" aria-labelledby="homepage-title">
    <div class="pf-home-heading" itemscope itemtype="https://schema.org/Person">
      <div class="pf-home-copy">
        <p class="pf-intro-label">Independent research &amp; engineering</p>
        <h1 id="homepage-title"><span itemprop="name">Devon Alan Akins</span></h1>
        <p class="pf-role">Developer. Researcher. Creator.</p>
        <p class="pf-bio" itemprop="description">Independent full-stack development, product testing and computational research. I build tools and test ideas in software and science.</p>
        <div class="pf-actions"><a class="pf-action pf-action-primary" href="/work/">${portfolioIcon("arrow")}Explore work</a><a class="pf-action" href="/resume/">${portfolioIcon("document")}View résumé</a></div>
      </div>
      <div class="pf-portrait-area"><img class="pf-observatory" src="/portfolio/observatory-1920.webp" srcset="/portfolio/observatory-960.webp 960w, /portfolio/observatory-1920.webp 1920w" sizes="(max-width: 679px) 90vw, 45vw" width="1920" height="739" alt="" decoding="async">${photo}</div>
    </div>
    <header class="pf-destinations-heading"><h2>Explore the work.</h2><p>Research, software, experiments and conversations.</p></header>
    <ul class="pf-feature-strip" aria-label="Featured destinations">${destinations}</ul>
  </section>`;
}

function home(portrait, _halfLife, _activity, production) {
  return (production ? publicHome(portrait) : `<section class="hero" itemscope itemtype="https://schema.org/Person"><div class="hero-copy"><p class="kicker">Independent developer · Product testing · Research</p><h1><span class="identity-name" itemprop="name">Devon Alan Akins</span></h1><p class="role" itemprop="description">Full-stack software developer. Apple-platform builder. Independent researcher.</p><p>I build, test and improve the tools I use. From accessible web interfaces and Apple-platform software to computational experiments, books and things I make by hand.</p><div class="actions">${link("/work/", "Explore my work")}${link("/resume/", "Experience & résumé")}</div></div>${portrait ? '<figure class="portrait"><img fetchpriority="high" width="480" height="480" src="/portrait.webp" alt="Devon Alan Akins"></figure>' : chart()}</section>`) + `
  ${showcase()}
  <section class="feature homepage-experiment"><div><p class="kicker">Try an experiment from the Open Lab</p><h2>Where does a model stop explaining?</h2><p>Move through four time units in an idealized elimination model. This teaching instrument makes no clinical predictions.</p>${link("/research/psychopharmacology/", "Open the model →")}</div>${chart(1, true)}</section>
  <section class="identity-section" aria-labelledby="identity-heading"><p class="kicker">What I do</p><h2 id="identity-heading">Build. Test. Learn. Share.</h2><div class="identity-grid">
    <article class="identity-tile"><span class="tile-index">01 / Engineering</span><h3>Full-stack development</h3><p>Open-source applications, accessible interfaces, server-side systems and the engineering evidence behind them.</p>${link("/work/", "Explore engineering →")}</article>
    <article class="identity-tile"><span class="tile-index">02 / Apple platforms</span><h3>Products & developer tools</h3><p>Independent Apple product testing, platform development and a focus on the quality of the everyday experience. My archived SwiftUI work is available for review.</p>${link("/developer/", "Apple development & testing →")}</article>
    <article class="identity-tile"><span class="tile-index">03 / The Open Lab</span><h3>Computational research</h3><p>Mathematics, physics, neuroscience and computational psychopharmacology. Experiments, assumptions and limitations in the open.</p>${link("/research/", "Explore research →")}</article>
    <article class="identity-tile"><span class="tile-index">04 / The person</span><h3>Beyond the screen</h3><p>Fatherhood, writing, Formula 1, classic games, gardening and making things in the workshop. Curiosity is part of life, not just work.</p>${link("/studio/", "Explore my studio →")}</article>
  </div></section>
  <section class="selected"><h2>From the personal archive</h2>${rows([
    ["Experience", "From biophysics to software", "Research, mathematics tutoring and nonclinical operations inform how I build and explain systems.", "/resume/", "Read my professional record"],
    ["Manuscript", "The Genius Idiot", "A book about intelligence, judgment and responsibility, currently in proofreading and publication review.", "/writing/", "Visit the library"],
    ["Workshop", "A life in progress", "Practical projects, creative work and the things I enjoy outside software.", "/studio/", "Explore the studio"],
  ])}</section>`;
}

function resume() {
  return (
    heading("Professional record", "Experience & credentials", role) +
    '<p>Devon Alan Akins · Central Florida · github.com/devonalanakins</p><p>Education and employment dates come from my November 2026 professional record.</p><div class="actions screen">' +
    link("/resume.pdf", "Download résumé PDF") +
    "</div>" +
    record
      .map(
        ([name, entries]) =>
          `<section><h2>${esc(name)}</h2>${rows(entries)}</section>`,
      )
      .join("")
  );
}
const researchPath = (slug) => "/research/" + slug + "/";
const method =
  "I start with a question and the literature, write down assumptions, implement the model and run an experiment. I document failures and limitations so another person can check the result before publication.";
function numericalCheck(h) {
  const exact = (h / Math.log(2)) * (1 - 2 ** (-4 / h));
  const values = [4, 8, 16, 32].map((n) => {
    const width = 4 / n;
    let area = 0;
    for (let i = 0; i < n; i++) area += width * 2 ** (-((i + 0.5) * width) / h);
    return `<tr><th scope="row">${n}</th><td>${area.toFixed(5)}</td><td>${Math.abs(exact - area).toFixed(5)}</td></tr>`;
  });
  return `<details class="integration"><summary>Check the integral numerically</summary><p>The area under this normalized curve over four time units is h(1 − 2<sup>−4/h</sup>)/ln 2 = ${exact.toFixed(5)} time units. Divide that interval into equal bins and evaluate each rectangle at its midpoint. Change the half-life above to compare results.</p><table><caption>Midpoint integration for h = ${h}</caption><thead><tr><th>Bins</th><th>Area</th><th>Absolute error</th></tr></thead><tbody>${values.join("")}</tbody></table><p><a href="https://github.com/devonalanakins/devonakins.com/blob/main/preview/january-2027/jan27.mjs">Read the calculation in source</a></p></details>`;
}
function programPage(program, h) {
  const [slug, title, status, question, body] = program;
  const [assumption, evidence, next, credit, reference] = notes[slug];
  return (
    heading(status, title, question) +
    "<p>" +
    esc(body) +
    "</p>" +
    (slug === "psychopharmacology"
      ? `<h2>One compartment, one curve</h2><p>Assume instantaneous mixing, no additional input and a constant elimination rate. Relative concentration follows C(t)/C(0) = 2<sup>−t/h</sup>, where h is the half-life in arbitrary time units. At t = h, one half remains.</p><nav class="actions presets" aria-label="Choose half-life">${[0.5, 1, 2].map((n) => `<a href="?h=${n}"${h === n ? ' aria-current="true"' : ""}>Half-life ${n}</a>`).join("")}</nav>${chart(h, true)}${numericalCheck(h)}<p>With h = ${h}, ${(100 * 2 ** (-4 / h)).toFixed(2)}% remains after four units. This teaching model uses no patient data and predicts neither dose nor clinical response.</p>${link("https://www.ncbi.nlm.nih.gov/books/NBK557744/", "Background reading · StatPearls, Pharmacokinetics")}`
      : "<h2>Method</h2><p>" + method + "</p>") +
    "<p>" +
    link(reference, credit) +
    "</p>" +
    rows([
      ["Assumption", "Starting point", assumption],
      ["Evidence & limitations", "What can be checked", evidence],
      ["Next milestone", "Planned work", next],
    ]) +
    "<p>" +
    link("/research/", "All research programs") +
    "</p>"
  );
}
const meritSource =
  "https://github.com/devonalanakins/merit/tree/172da56de88e3f3c78b3c4137efc7568839373bd";
function merit(_portrait, _h, _activity, production) {
  const hero = production ? detailBanner({
    title: "Merit", description: "An open-source toolkit for connecting engineering requirements, checks and review evidence.",
    artwork: "merit", icon: "layers", back: ["/work/", "Work"],
  }) : heading(
      "Engineering case study · open source",
      "Merit",
      "A passing check is easy to cite. Did it test the requirement the reviewer actually approved?",
    );
  const workflow = [
    ["document", "Source", "Record the requirements."],
    ["search", "Check", "Compare the receipt to the contract."],
    ["layers", "Evidence", "Inspect sources and test results."],
    ["check", "Review", "Record the human decision."],
  ];
  return hero + (production ? jumpLinks("Merit sections", [["#merit-workflow","Workflow"],["#merit-details","Implementation"],[meritSource,"Repository"]]) +
    `<section class="pf-workflow" id="merit-workflow" aria-labelledby="merit-workflow-title"><h2 id="merit-workflow-title">Source and evidence workflow</h2>
      <ol>${workflow.map(([icon,title,description]) => `<li>${portfolioIcon(icon)}<strong>${title}</strong><span>${description}</span></li>`).join("")}</ol>
      <p>Illustration of a review workflow.</p>
    </section>` : "") + `<section id="merit-details" aria-label="Merit implementation">` + rows([
      [
        "Problem",
        "Keep the original requirements in view",
        "I developed Merit to compare a review receipt with the contract that defined the work. A changed acceptance criterion or a check from an older commit can invalidate the claim.",
      ],
      [
        "Architecture",
        "A small, offline core",
        "A Node.js CLI validates versioned contracts and receipts. A separate, read-only GitHub adapter inspects pull-request metadata. The original aiei command remains available for compatibility.",
      ],
      [
        "Verification",
        "Run the negative cases",
        "At revision 172da56, all 46 repository tests passed locally. Inspect the fixtures and run npm test with Node.js 22 or newer. The suite includes deliberately inconsistent receipts.",
        meritSource + "/tests",
        "Inspect test cases",
      ],
      [
        "Limitations",
        "The reviewer owns the decision",
        "Passing these tests establishes behavior on the included cases. A human reviewer still has to inspect the evidence and verify the deployed system.",
        meritSource,
        "Inspect the tested source",
      ],
    ]) + "</section>";
}
const catalog = new Map(
  Object.entries(pages).map(([path, page]) => [
    path,
    [page.heading, () => sectionHTML(page)],
  ]),
);
catalog.set("/", ["Full-stack developer, product tester & researcher", home]);
catalog.set("/resume/", ["Experience & credentials", resume]);
catalog.set("/research/", [
  "Research",
  (_portrait, _h, _activity, production) =>
    (production ? detailBanner({
      title: "The Open Lab", label: "Research", description: "Independent inquiry into brains, behavior and computation.",
      artwork: "research", icon: "flask",
    }) + jumpLinks("Open Lab sections", [["#research-programs","Programs"],["#research-method","Methods"],["#learning-model","Learning model"]]) +
    `<section class="pf-learning-panel" id="learning-model" aria-labelledby="learning-model-title">
      <div><h2 id="learning-model-title">Computational psychopharmacology</h2>
      <p>Work through the assumptions and calculations of a simple elimination model.</p></div>
      <ol>${[
        ["/research/psychopharmacology/", "Foundations", "Read the model and its assumptions."],
        ["/research/psychopharmacology/?h=2", "Computation", "Change the half-life and inspect the curve."],
        ["/research/criticality/", "Neural systems", "Explore the criticality literature study."],
        ["/research/mathematics/", "Mathematics", "See how calculations and limitations are recorded."],
      ].map(([href,title,description]) => `<li><a href="${href}"><strong>${title}</strong><span>${description}</span></a></li>`).join("")}</ol>
    </section>` :
    heading("Independent laboratory", "Research programs", "Questions about brains, behavior and computation, with room for uncertain answers.")) +
    '<section id="research-programs" class="pf-programs" aria-label="Research programs">' + rows(
      programs.map(([slug, title, status, q]) => [
        status,
        title,
        q,
        researchPath(slug),
        "Read program",
      ]),
    ) +
    '</section><h2 id="research-method">Research methodology</h2><p>' +
    method +
    "</p>",
]);
for (const p of programs)
  catalog.set(researchPath(p[0]), [p[1], (_portrait, h) => programPage(p, h)]);
catalog.set("/work/merit/", ["Merit", merit]);
catalog.set("/work/", [
  "Engineering",
  () =>
    heading(
      "Software engineering",
      "Engineering",
      "Source, decisions and evidence from my software projects.",
    ) +
    `<section class="apple-practice" id="apple-development"><p class="kicker">Apple platforms</p><h2>Developing and testing products.</h2><p>My work includes independent Apple product testing and Apple-platform development. I care about responsive, accessible interfaces, privacy, useful feedback and the details that make software feel natural to use.</p><p>Explore my archived IREN iOS source for SwiftUI, WidgetKit and ActivityKit experiments. It is historical source work, not a current App Store release. Apple employment, formal certification, developer-program enrollment and product-review arrangements are not asserted here.</p><div class="actions">${link("https://github.com/devonalanakins/anevum-web/tree/main/native/iren-ios", "Explore archived iOS source")}${link("/developer/", "Developer & product lab")}</div></section>` +
    rows([
      [
        "Case study",
        "Merit",
        "An offline requirements checker with a read-only GitHub adapter.",
        "/work/merit/",
        "Read the case study",
      ],
      [
        "Public repository",
        "Rhen",
        "An unmerged language prototype translates a small source language and represents its operations in a versioned intermediate form. I checked the M1A reference evaluator at 361985c. All 37 tests passed.",
        "https://devonakins.com/work/rhen-language/",
        "Read the language case study",
      ],
      [
        "Project archive",
        "Engineering case studies",
        "Read the existing public architecture and verification notes for individual systems.",
        "https://devonakins.com/portfolio/",
        "Visit the engineering archive",
      ],
      ...pages["/work/"].items.filter(
        (row) => !["Merit", "Rhen", "DevonAkins.com"].includes(row[1]),
      ),
      [
        "Web engineering",
        "DevonAkins.com",
        "A Cloudflare Worker serves a public portfolio alongside separately controlled private routes.",
        "https://github.com/devonalanakins/devonakins.com",
        "Inspect website source",
      ],
    ]),
]);

catalog.set("/developer/", [
  "Developer & product lab",
  (_portrait, _h, _activity, production) =>
    (production ? detailBanner({
      title: "Developer Lab", description: "Applications, Apple platforms and independent product testing.",
      artwork: "developer", icon: "code",
    }) + jumpLinks("Developer Lab sections", [["#practice-heading","Apps and tools"],["#testing","Product testing"],["#resources-heading","Resources"]], true) :
    `<section class="developer-hero"><p class="kicker">Developer & product lab</p><h1>Built to be used.<br>Designed to be tested.</h1><p class="lede">I’m an independent full-stack developer and Apple product tester. I explore how software and hardware work together in everyday life, then use those lessons to improve what I build.</p><div class="actions">${link("/work/", "Engineering portfolio")}${link("https://github.com/devonalanakins", "Public GitHub profile")}</div></section>`) + `
    <section class="developer-practice" aria-labelledby="practice-heading"><h2 id="practice-heading">From idea to experience.</h2><div class="developer-grid">
      <article class="developer-card developer-card-wide"><p class="kicker">01 / Build</p><h3>Full-stack software</h3><p>Accessible web interfaces, native Apple-platform experiments, server-side applications and self-hostable systems.</p><div class="developer-tags"><span>SwiftUI</span><span>WidgetKit</span><span>ActivityKit</span><span>JavaScript</span></div><p>My historical IREN iOS source is archived and depends on retired services. It is not a current distributable app.</p>${link("https://github.com/devonalanakins/anevum-web/tree/main/native/iren-ios", "Inspect archived native source →")}</article>
      <article class="developer-card" id="testing"><p class="kicker">Product testing</p><h3>Everyday technology</h3><p>Independent Apple product testing with attention to accessibility, reliability, integration and usability. My interests include smart-home systems and more accessible everyday technology.</p></article>
      <article class="developer-card"><p class="kicker">03 / Verify</p><h3>Evidence over claims</h3><p>State the expected behavior, record reproducible steps, compare outcomes, and separate a defect from an untested assumption.</p>${link("/work/merit/", "Explore Merit →")}</article>
    </div></section>
    <section aria-labelledby="resources-heading"><h2 id="resources-heading">Developer ecosystem.</h2><p class="lede">Official resources for development and testing. These are reference links, not claims of enrollment or certification.</p><div class="developer-resources">
      ${rows([
        ["Apple", "Apple Developer Program", "Native application development and distribution resources.", "https://developer.apple.com/programs/", "Visit Apple Developer"],
        ["Apple", "Apple Beta Software Program", "Pre-release operating system testing and feedback.", "https://beta.apple.com/", "Visit Apple Beta"],
        ["Apple", "TestFlight", "Beta application testing and feedback.", "https://developer.apple.com/testflight/", "Explore TestFlight"],
        ["Open source", "GitHub", "My public repositories and engineering history.", "https://github.com/devonalanakins", "Explore my GitHub profile"],
      ])}
    </div></section><section class="developer-note"><h2>Testing in public, responsibly.</h2><p>I share my own code, reproducible observations and appropriate public information. Private beta material, credentials and unpublished third-party work stay private. Program memberships and released apps require evidence before they appear here.</p></section>`,
]);
catalog.set("/writing/", [
  "Writing",
  () =>
    heading("Library", "Writing", "Books in progress and public fieldnotes.") +
    rows([
      [
        "Manuscript · proofreading",
        "The Genius Idiot",
        "Autobiographical nonfiction about intelligence, judgment and learning how to live. Final publication review is ahead.",
        "/writing/the-genius-idiot/",
        "Read the author note",
      ],
      [
        "Fiction · in development",
        "Trans Cosmic",
        "An original fictional universe. The manuscript remains private.",
        "/writing/trans-cosmic/",
        "Explore the book",
      ],
      [
        "Manuscript",
        "The Reply",
        "A writing project in development. Publication details have not been announced.",
      ],
      ...pages["/writing/"].items.slice(1),
    ]),
]);
catalog.set("/studio/", [
  "Living workshop",
  (_portrait, _h, _activity, production) =>
    (production ? '<div id="open-lab-live">' + detailBanner({
      title: "Open Lab Live", label: "Studio", description: "A show in development about science, engineering and making things.",
      artwork: "studio", icon: "audio",
    }) + '</div>' + jumpLinks("Open Lab Live destinations", [["/podcast/","The show and episodes"],["#studio-topics","Topics"],["#studio-guests","Guests"],["/watch/","Watch"]], true) +
    `<section class="pf-studio-notes" aria-label="Open Lab Live details">
      <article id="studio-topics"><h2>Topics</h2><p>Science, software engineering and practical builds.</p></article>
      <article id="studio-guests"><h2>Guests</h2><p>Guest announcements will appear as interviews are confirmed.</p></article>
      ${jumpLinks("Studio tools", [["/live/","Live channel"],["/setup/","Studio setup"]])}
    </section>` :
    heading("Studio", "The living workshop", "Explore the places where I read, build, play and learn. Open any room to see the work behind it.")) +
    station() +
    workshopRooms(),
]);
function workshopRooms() {
  const rooms = [
    [
      "Observatory",
      "Questions about mathematical physics and computation.",
      "/research/grainit/",
      "Explore GRAINIT",
    ],
    [
      "Neuroscience laboratory",
      "Change the timescale of a model and read the assumptions behind the result.",
      "/research/psychopharmacology/",
      "Experiment with half-life",
    ],
    [
      "Engineering garage",
      "An incremental plan for the physical workshop.",
      "/workshop/",
      "Visit the garage",
    ],
    [
      "Library",
      "Books in development and public fieldnotes.",
      "/writing/",
      "Browse the shelves",
    ],
    [
      "Arcade",
      "I want to build a shared tabletop environment with a game-master board, character sheets and accessible maps. This is a product concept.",
      "/learn/",
      "Explore educational work",
    ],
    [
      "Audio studio",
      "I’m interested in touch-first music tools, MIDI controls and recording conversations.",
      "/live/",
      "Visit the broadcast desk",
    ],
    [
      "Garden",
      "Bonsai, fitness and family gaming are part of my life beyond software.",
      "/about/",
      "Meet Devon",
    ],
  ];
  return (
    '<div class="rooms">' +
    rooms
      .map(
        ([name, body, href, action]) =>
          `<details><summary>${esc(name)}</summary><p>${esc(body)}</p>${link(href, action)}</details>`,
      )
      .join("") +
    "</div>"
  );
}
catalog.set("/workshop/", [
  "Engineering garage",
  () =>
    heading(
      "Workshop roadmap",
      "The garage",
      "A growing space for computing, recording and making. Each stage starts with a workload and a measurement.",
    ) +
    rows([
      [
        "Currently owned",
        "Document the baseline",
        "Inventory and photographs are awaiting public review.",
      ],
      [
        "Starter setup",
        "Measure one machine",
        "Record memory use, wall-clock time and storage throughput on a repeatable simulation before buying equipment.",
      ],
      [
        "Next upgrade",
        "Add capacity where measured",
        "Choose storage, RAM or an accelerator based on the observed bottleneck. Keep a dated quote and total operating cost with each proposed purchase.",
      ],
      [
        "Advanced laboratory",
        "Distribute independent jobs",
        "Networked nodes can run independent parameter sweeps. Their combined RAM does not act as one large local address space.",
      ],
      [
        "Long-term infrastructure",
        "Plan around data movement",
        "Tightly coupled workloads can require high-bandwidth interconnects or memory on a single accelerator. Benchmark before scaling.",
      ],
    ]),
]);
catalog.set("/index/", [
  "Portfolio index",
  () =>
    heading(
      "Directory",
      "Find work",
      "Search by title or browse every section.",
    ) +
    '<label hidden id="search-label">Search titles <input type="search" id="index-search"></label><p role="status" id="result-count"></p><ul id="directory">' +
    [...catalog]
      .filter(([url]) => url !== "/index/")
      .map(([url, [name]]) => "<li>" + link(url, name) + "</li>")
      .join("") +
    "</ul>",
]);
catalog.set("/activity/", [
  "Development activity",
  (_portrait, _halfLife, activity) =>
    heading(
      "Public development",
      "Development activity",
      "Recent default-branch commits attributed to my GitHub account in Merit and DevonAkins.com. GitHub responses may be cached for 15 minutes.",
    ) +
    (activity.length
      ? rows(
          activity.map(({ date, repo, sha }) => [
            date.slice(0, 10),
            repo,
            "Commit " + sha.slice(0, 7),
            "https://github.com/devonalanakins/" + repo + "/commit/" + sha,
            "Inspect commit",
          ]),
        )
      : "<p>No recent commits available here.</p>") +
    link("https://github.com/devonalanakins", "Explore public GitHub history"),
]);
catalog.set("/writing/the-genius-idiot/", [
  "The Genius Idiot",
  () =>
    heading(
      "Nonfiction manuscript",
      "The Genius Idiot",
      "A book about the distance between understanding something and knowing how to live with it.",
    ) +
    "<h2>From the author</h2><p>I’m working through the manuscript’s final proofreading and publication review for Kindle Direct Publishing. Its questions concern intelligence, responsibility and judgment in ordinary life.</p>" +
    link("/writing/", "Return to the library"),
]);
catalog.set("/writing/trans-cosmic/", [
  "Trans Cosmic",
  () =>
    heading(
      "Fiction in development",
      "Trans Cosmic",
      "My developing fictional universe and book project.",
    ) +
    "<p>The story and its world are in development. Chapters and plot details remain in my private writing workspace.</p>" +
    link("/writing/", "Return to the library"),
]);
catalog.set("/learn/", [
  "Learning library",
  () =>
    heading(
      "Learn",
      "Learning library",
      "Practical skills and computational experiments you can try today.",
    ) +
    rows([
      [
        "Household skills",
        "Before I Change the World",
        "Start with a walk-through. Observe what needs attention, take responsibility for one task and follow through.",
        "https://devonakins.com/courses/man-of-the-house/start/",
        "Read the free lesson",
      ],
      [
        "Scientific computing",
        "Exponential decay",
        "Choose a half-life and inspect how much remains after a given interval.",
        "/research/psychopharmacology/",
        "Open the instrument",
      ],
    ]),
]);
export const routes = [...catalog.keys()];
export function renderJanuary(
  path,
  portrait = false,
  h = 1,
  activity = [],
  production = false,
) {
  const [title, render] = catalog.get(path) ?? [
    "Page not found",
    () =>
      heading(
        "404",
        "Page not found",
        "Use the navigation to return to the portfolio.",
      ),
  ];
  const canonical = "https://devonakins.com" + path;
  const description =
    path === "/"
      ? "Independent full-stack software developer, Apple-platform builder, product tester, writer and computational researcher."
      : pages[path]?.intro ||
        programs.find((p) => researchPath(p[0]) === path)?.[3] ||
        title +
          " from Devon Alan Akins’s independent research and engineering portfolio.";
  const metadata = production
    ? `<link rel="canonical" href="${esc(canonical)}"><meta name="description" content="${esc(description)}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)} · Devon Alan Akins"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="https://devonakins.com/social-card.jpg"><link rel="icon" href="/favicon.svg" type="image/svg+xml">`
    : '<meta name="robots" content="noindex,nofollow">';
  if (production) {
    const programDetail = path.startsWith("/research/") && path !== "/research/";
    const pageClass = path === "/" ? "pf-home" : programDetail ? "pf-inner pf-program-page" : "pf-inner";
    return `<!doctype html><html lang="en" data-appearance-family="portfolio"><head>
      <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
      <meta name="theme-color" content="#f5f5f7"><meta name="color-scheme" content="light dark">
      <script src="/laboratory-theme.js"></script>${metadata}<title>${esc(title)} · Devon Alan Akins</title>
      <link rel="stylesheet" href="/portfolio.css"><link rel="stylesheet" href="/portfolio-shell.css">
      <script defer src="/portfolio-theme.js"></script></head>
      <body class="pf-page ${pageClass}"><a class="skip pf-skip" href="#main">Skip to content</a>${renderPortfolioHeader(path)}
      <main id="main" tabindex="-1">${render(portrait,h,activity,true)}</main>${renderPortfolioFooter()}</body></html>`;
  }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#f5f5f7"><meta name="color-scheme" content="light dark">${metadata}<title>${esc(title)} · Devon Alan Akins</title><link rel="stylesheet" href="/portfolio.css"><script defer src="${production ? "/portfolio-theme.js" : "/theme.js"}"></script></head><body><a class="skip" href="#main">Skip to content</a><header class="mast"><a class="brand" href="/" aria-label="Devon Alan Akins, home"><span class="seal" aria-hidden="true">DA</span> Devon Akins</a><nav class="desktop-nav" aria-label="Primary">${nav.map(([name, url]) => `<a href="${url}"${path === url ? ' aria-current="page"' : path.startsWith(url) ? ' aria-current="location"' : ""}>${esc(name)}</a>`).join("")}</nav><div class="mast-tools"><a href="/contact/">Contact</a><a href="/index/">Search</a><select class="mast-appearance" data-portfolio-appearance aria-label="Appearance" hidden><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></div><details class="mobile-menu"><summary>Menu</summary><nav aria-label="Mobile primary">${nav.map(([name, url]) => `<a href="${url}"${path === url ? ' aria-current="page"' : path.startsWith(url) ? ' aria-current="location"' : ""}>${esc(name)}</a>`).join("")}<a href="/contact/">Contact</a><a href="/index/">Search</a></nav></details></header><main id="main" tabindex="-1">${render(portrait, h, activity)}</main><footer>${production ? "Devon Alan Akins" : "January 2027 · Portfolio design review"}<nav aria-label="More">${[
    ["Christmas ’93 Arcade", "https://devonakins.com/christmas/"],
    ["About", "/about/"],
    ["Developer", "/developer/"],
    ["Live", "/live/"],
    ["Activity", "/activity/"],
    ["Search", "/index/"],
    ["Contact", "/contact/"],
    ["GitHub", "https://github.com/devonalanakins"],
  ]
    .map(([n, u]) => link(u, n))
    .join("")}</nav></footer></body></html>`;
}
const headers = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy":
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};
export function handleJanuary(
  request,
  portrait = null,
  pdf = null,
  activity = [],
) {
  const url = new URL(request.url);
  const reply = (
    body,
    status = 200,
    type = "text/plain; charset=utf-8",
    extra = {},
  ) =>
    new Response(request.method === "HEAD" ? null : body, {
      status,
      headers: { ...headers, "Content-Type": type, ...extra },
    });
  if (url.hostname !== "jan27.devonakins.com") return reply("Not found.", 404);
  if (!["GET", "HEAD"].includes(request.method))
    return reply("Method not allowed.", 405, "text/plain; charset=utf-8", {
      Allow: "GET, HEAD",
    });
  const path = url.pathname;
  if (path === "/resume.pdf" && pdf)
    return reply(pdf, 200, "application/pdf", {
      "Content-Disposition": "attachment; filename=Devon-Alan-Akins-Resume.pdf",
    });
  if (path === "/robots.txt") return reply("User-agent: *\nDisallow: /\n");
  if (path === "/portfolio.css")
    return reply(css, 200, "text/css; charset=utf-8");
  if (path === "/theme.js")
    return reply(script, 200, "application/javascript; charset=utf-8");
  if (path === "/portrait.webp" && portrait)
    return reply(portrait, 200, "image/webp");
  if (!path.endsWith("/") && routes.includes(path + "/"))
    return reply(null, 308, "text/plain; charset=utf-8", {
      Location: path + "/" + url.search,
    });
  return reply(
    renderJanuary(
      path,
      Boolean(portrait),
      [0.5, 2].includes(Number(url.searchParams.get("h")))
        ? Number(url.searchParams.get("h"))
        : 1,
      activity,
    ),
    routes.includes(path) ? 200 : 404,
    "text/html; charset=utf-8",
  );
}
