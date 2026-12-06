import { renderResume } from "../professional/resume-page.mjs";
import { renderPersonalAbout } from "../professional/about-page.mjs";

const origin = "https://devonakins.com";
const name = "Devon Alan Akins";
const role = "Nonclinical Operations & Technology Lead";
const practice = "Nona Neuropsychology";
const contact = "hello@devonakins.com";
const assets = "/editorial/";
const photo = "/editorial/devon-portrait";
const mission =
  "My work brings together business leadership, accessible technology, software engineering and scientific inquiry.";

const sections = [
  { id: "development", label: "Development" },
  { id: "research", label: "Research" },
  { id: "open-lab-live", label: "Open Lab Live" },
  { id: "personal", label: "Personal" },
];

const portfolio = {
  development: [
    {
      title: "Accessible Technology",
      status: "Software focus",
      image: "accessibility.webp",
      width: 758,
      height: 502,
      summary:
        "Tools and experiences that reduce barriers and expand access for everyday use and participation.",
      links: [
        {
          href: "/work/devonakins/",
          label: "Website accessibility and engineering",
        },
      ],
    },
    {
      title: "Software & Platforms",
      status: "Independent development",
      image: "software.webp",
      width: 640,
      height: 425,
      summary:
        "Apple applications, full-stack engineering and open-source systems. My published work includes Merit, a toolkit for tracing review decisions back to requirements and evidence.",
      links: [
        { href: "/work/merit/", label: "Explore Merit" },
        { href: "/developer/", label: "Development archive" },
      ],
    },
  ],
  research: [
    {
      title: "Computational Cryptography",
      status: "Primary independent research",
      image: "cryptography.svg",
      width: 800,
      height: 450,
      summary:
        "Mathematical and computational study of cryptographic methods, with an initial focus on elliptic curves, hashing and reproducible experiments.",
      links: [{ href: "/research/", label: "Current research direction" }],
    },
    {
      title: "GRAINIT",
      status: "Lifelong scientific passion project",
      image: "grainit-mesh.svg",
      width: 800,
      height: 450,
      summary:
        "An independent inquiry into foundational questions in mathematics and physics. The project documents hypotheses and models as work in progress.",
      links: [
        { href: "/research/grainit/", label: "Read the GRAINIT project notes" },
      ],
    },
  ],
  "open-lab-live": [
    {
      title: "Open Lab Live",
      status: "In development",
      image: "microphone.webp",
      width: 640,
      height: 425,
      summary:
        "A planned podcast and livestream about science, research and engineering, with demonstrations, builds and conversations with the people doing the work.",
      links: [{ href: "/watch/", label: "Browse the existing video archive" }],
    },
  ],
  personal: [
    {
      title: "ANEVUM",
      status: "Creative worldbuilding",
      image: "anevum.webp",
      width: 758,
      height: 502,
      summary:
        "An original science-fiction universe for stories, visual worldbuilding and creative experiments.",
    },
    {
      title: "Books",
      status: "Selected writing",
      image: "books.webp",
      width: 758,
      height: 502,
      summary:
        "Long-form writing across science, technology, human behavior and original fiction.",
      links: [{ href: "/writing/", label: "Browse writing and book projects" }],
    },
    {
      title: "Personal Interests",
      status: "Away from the desk",
      image: "bonsai.webp",
      width: 758,
      height: 502,
      summary:
        "Family is my foundation. Away from the desk, I spend time on bonsai, fitness, gaming and hands-on projects.",
      links: [{ href: "/about/", label: "Read more about Devon" }],
    },
  ],
};

const pillars = [
  {
    title: "Leadership",
    summary:
      "Business operations, organizational strategy and technology leadership.",
    href: "#experience",
  },
  {
    title: "Technology",
    summary: "Accessible tools and practical software for everyday use.",
    href: "/work/#development",
  },
  {
    title: "Research",
    summary:
      "Computational cryptography, mathematics and long-term scientific questions.",
    href: "/work/#research",
  },
  {
    title: "Creation",
    summary: "Science communication, writing and original worlds.",
    href: "/work/#open-lab-live",
  },
];

const arrow = '<span aria-hidden="true">→</span>';
const html = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );

function navigation(path) {
  const work = path === "/work/";
  const home = path === "/";
  const items = [
    { label: "Professional", href: home ? "#professional" : "/#professional" },
    ...sections.map(({ id, label }) => ({
      label,
      href: (work ? "" : "/work/") + "#" + id,
    })),
  ];
  const links =
    items
      .map(
        ({ label, href }, index) =>
          `<a href="${href}"${index === 0 && home ? ' aria-current="page"' : ""}>${label}</a>`,
      )
      .join("") +
    `<a class="nav-contact" href="${home ? "" : "/"}#contact">Contact</a>`;
  return `<header class="site-header"><div class="frame header-inner">
    <a class="brand" href="/"><span class="monogram" aria-hidden="true">DAA</span><span class="brand-name">${name}</span></a>
    <nav class="main-nav desktop-nav" aria-label="Main navigation">${links}</nav>
    <details class="mobile-menu">
      <summary class="menu-toggle"><span>Menu</span><span class="hamburger" aria-hidden="true"></span></summary>
      <nav class="main-nav mobile-nav" aria-label="Main navigation">${links}</nav>
    </details>
  </div><span class="progress" aria-hidden="true"></span></header>`;
}

function footer() {
  return `<footer class="footer scene" id="footer">
    <img class="footer-diagram" src="${assets}golden-geometry.svg" alt="" loading="lazy" width="800" height="400">
    <div class="frame footer-inner">
      <div><a class="brand footer-brand" href="/"><span class="monogram" aria-hidden="true">DAA</span><span>${name}</span></a>
      <p class="footer-disciplines">Leadership <span>·</span> Technology <span>·</span> Research <span>·</span> Creative Work</p></div>
      <div class="footer-links"><a href="/#contact">Contact</a><a href="/resume/">Résumé</a>
      <label class="appearance" hidden>Appearance <select aria-label="Appearance">
        <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
      </select></label></div>
      <div class="footer-bottom"><a href="/christmas/">Christmas ’93 Arcade</a><a href="#top">Back to top <span aria-hidden="true">↑</span></a></div>
    </div>
  </footer>`;
}

function sky({ landing = false } = {}) {
  return `<div class="sky-art" aria-hidden="true">
    <img class="sky-field" data-depth=".08" src="${assets}research-sky-960.webp"
      srcset="${assets}research-sky-960.webp 960w, ${assets}research-sky-1920.webp 1920w, ${assets}research-sky-2880.webp 2880w, ${assets}research-sky-3840.webp 3840w"
      sizes="100vw" alt="" width="3840" height="1440" ${landing ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
    <img class="sky-diagram" src="${assets}golden-geometry.svg" alt="" width="800" height="400" ${landing ? "" : 'loading="lazy"'}>
    <img class="mountain mountain-far" data-depth=".045" src="${assets}mountains-far.svg" alt="" width="800" height="450" loading="lazy">
    <img class="mountain mountain-near" data-depth=".025" src="${assets}mountains-near.svg" alt="" width="800" height="450" loading="lazy">
  </div>`;
}

function home() {
  return `<section class="hero" aria-labelledby="intro">
    <picture class="studio-layer" data-depth=".04" aria-hidden="true">
      <source media="(max-width: 750px)" srcset="${assets}studio-768.webp">
      <img src="${assets}studio-1200.webp" srcset="${assets}studio-1200.webp 1200w, ${assets}studio-1536.webp 1536w"
        sizes="(min-width: 1700px) 1260px, 84vw" width="1536" height="1024" alt="" decoding="async">
    </picture>
    <div class="frame hero-grid">
      <figure class="hero-portrait">
        <img src="${photo}-576.avif" srcset="${photo}-576.avif 576w, ${photo}-1152.avif 1152w"
          sizes="(max-width: 750px) min(100vw, 475px), (max-width: 1320px) 37vw, 470px" width="1152" height="1536"
          fetchpriority="high" alt="Devon Alan Akins wearing a green hoodie and a black cap">
      </figure>
      <div class="hero-copy">
        <h1 id="intro">${name}</h1>
        <p class="hero-role">${html(role)}, ${practice}</p>
        <p class="hero-disciplines">Software Developer <span>·</span> Independent Researcher <span>·</span> Inventor <span>·</span> Author</p>
        <span class="gold-rule" aria-hidden="true"></span>
        <p class="mission">${mission}</p>
        <div class="actions"><a class="button primary" href="/work/">Explore My Work ${arrow}</a><a class="button secondary" href="#focus">Current Focus</a></div>
      </div>
    </div>
  </section>
  <section id="professional" class="professional-band" aria-labelledby="professional-heading">
    <div class="frame professional-grid" data-reveal>
      <div class="professional-intro"><h2 id="professional-heading">Professional</h2><p>Business leadership, accessible technology and independent research.</p></div>
      ${pillars.map(({ title, summary, href }) => `<div class="pillar"><h3><a href="${href}">${title}</a></h3><p>${summary}</p></div>`).join("")}
    </div>
  </section>
  <section class="editorial-section paper" id="focus" aria-labelledby="focus-heading">
    <div class="frame editorial-grid" data-reveal>
      <div><p class="eyebrow">Current focus</p><h2 id="focus-heading">Making complex systems easier to use.</h2></div>
      <div class="prose" id="experience">
        <h3>${practice}</h3><p>I translate practice needs into administrative workflows and technical requirements. Licensed clinicians direct clinical care and make clinical decisions.</p>
        <div class="actions"><a class="text-link" href="/resume/">View experience and résumé ${arrow}</a><a class="text-link" href="/professional/devon-akins-resume.pdf" download>Download résumé (PDF)</a></div>
      </div>
    </div>
  </section>
  <section class="scene research-transition" aria-labelledby="transition-heading">
    ${sky()}<div class="frame scene-copy" data-reveal>
      <h2 id="transition-heading">Projects &amp; Research</h2><p>A living journal of ongoing work, long-term research, creative worlds and personal pursuits.</p>
      <a class="button scene-button" href="/work/">Open the portfolio journal ${arrow}</a>
    </div>
  </section>
  <section id="contact" class="editorial-section paper" aria-labelledby="contact-heading">
    <div class="frame editorial-grid" data-reveal>
      <div><h2 id="contact-heading">Contact</h2></div>
      <div class="prose"><p>For professional inquiries about software, research or collaboration, reach me at <a class="text-link" href="mailto:${contact}">${contact}</a>.</p>
        <a class="text-link" href="https://github.com/devonalanakins">GitHub profile ${arrow}</a>
      </div>
    </div>
  </section>`;
}

function projectCard({
  title,
  status,
  image,
  width,
  height,
  summary,
  links = [],
}) {
  return `<article class="project" data-reveal>
    <div class="project-image"><img src="${assets + image}" width="${width}" height="${height}" alt="" loading="lazy" decoding="async"></div>
    <div class="project-text"><h3>${html(title)}</h3><p class="project-status">${html(status)}</p>
      <p>${html(summary)}</p>
      ${links.length ? `<ul class="project-links">${links.map(({ href, label }) => `<li><a class="text-link" href="${html(href)}">${html(label)} ${arrow}</a></li>`).join("")}</ul>` : ""}
    </div>
  </article>`;
}

function journal() {
  return `<section class="scene journal-hero" aria-labelledby="journal-title">
    ${sky({ landing: true })}<div class="frame scene-copy">
      <p class="eyebrow">Portfolio</p><h1 id="journal-title">Projects &amp; Research</h1>
      <p>A living journal of ongoing work, long-term research, creative worlds and personal pursuits.</p>
    </div>
  </section>
  <div class="paper">
    <div class="frame journal-grid">
      ${sections
        .map(
          ({
            id,
            label,
          }) => `<section class="journal-section" id="${id}" aria-labelledby="${id}-heading">
        <h2 id="${id}-heading">${label}</h2>
        <div class="project-grid">${portfolio[id].map(projectCard).join("")}</div>
      </section>`,
        )
        .join("")}
    </div>
  </div>
  <section class="scene closing-scene" aria-labelledby="closing-title">
    ${sky()}<div class="frame scene-copy" data-reveal>
      <h2 id="closing-title">Ongoing Work</h2>
      <p>A continuous exploration of ideas, tools and questions across science, technology, creativity and life.</p>
      <a class="text-link" href="/#contact">Get in touch ${arrow}</a>
    </div>
  </section>`;
}

const detailPages = {
  "/resume/": {
    title: "Résumé",
    description: "Devon Alan Akins’s professional experience, engineering projects, research, education and credentials.",
    body: () => renderResume(true, { editorial: true }),
  },
  "/about/": {
    title: "About",
    description: "Meet Devon Alan Akins, a nonclinical operations and technology lead, independent researcher, developer and creator.",
    body: () => renderPersonalAbout({ editorial: true }),
  },
  "/research/": {
    title: "Research",
    description: "Current independent research in computational cryptography, long-term GRAINIT inquiry, and archived research notes.",
    body: () => `<header class="detail-intro">
      <p class="eyebrow">Independent research</p><h1>The Open Lab</h1>
      <p>Mathematical reasoning, computational experiments and reproducible research.</p>
      </header>
      <section class="journal-section" aria-labelledby="current-research">
        <h2 id="current-research">Current research direction</h2>
        <div class="project-grid">${portfolio.research.map(projectCard).join("")}</div>
      </section>
      <section class="detail-archive" aria-labelledby="research-archive">
        <p class="eyebrow">Research archive</p><h2 id="research-archive">Earlier studies and notes</h2>
        <p>These records document previous questions and exploratory work, not the current research priority or established results.</p>
        <ul>
          <li><a class="text-link" href="/research/criticality/">Neural criticality — parked research notes</a></li>
          <li><a class="text-link" href="/research/psychopharmacology/">Psychopharmacology — illustrative mathematical model</a></li>
          <li><a class="text-link" href="/research/mathematics/">Mathematics — foundational notes</a></li>
        </ul>
        <p><a class="text-link" href="/work/#research">Return to Projects &amp; Research ${arrow}</a></p>
      </section>`,
  },
};

export const editorialPaths = new Set(["/", "/work/", "/404/", ...Object.keys(detailPages)]);

export function renderEditorialPage(path, { review = false } = {}) {
  const work = path === "/work/";
  const missing = path === "/404/";
  const detail = Object.hasOwn(detailPages, path) ? detailPages[path] : null;
  const title =
    (detail ? detail.title : missing
      ? "Page not found"
      : work
        ? "Projects & Research"
        : "Professional Portfolio") +
    " · " +
    name;
  const description = detail ? detail.description : work
    ? "Devon Alan Akins’s work in accessible technology, software development, computational cryptography, science communication and writing."
    : "Devon Alan Akins’s professional portfolio, spanning operations and technology leadership, accessible software and independent research.";
  return `<!doctype html>
<html lang="en" id="top">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${html(title)}</title><meta name="description" content="${html(description)}">
  ${review || missing ? '<meta name="robots" content="noindex,nofollow">' : ""}
  ${
    missing
      ? ""
      : `<link rel="canonical" href="${origin + path}"><meta property="og:type" content="website">
  <meta property="og:title" content="${html(title)}"><meta property="og:description" content="${html(description)}">
  <meta property="og:url" content="${origin + path}"><meta property="og:image" content="${origin}${assets}social-card.jpg">`
  }
  <link rel="icon" href="${assets}favicon.svg" type="image/svg+xml">
  <link rel="preload" as="font" type="font/woff2" href="${assets}source-serif-4.woff2" crossorigin>
  <script src="${assets}appearance.js"></script>
  <link rel="stylesheet" href="/src/editorial/style.css">
  <script type="module" src="/src/editorial/browser.js"></script>
</head>
<body${work ? " data-journal" : ""}>
  <a class="skip" href="#main-content">Skip to content</a>
  ${navigation(path)}
  <main id="main-content" tabindex="-1">${missing ? `<div class="frame missing"><h1>Page not found</h1><p>This address may have moved. You can return to the portfolio or browse the work journal.</p><div class="actions"><a class="button primary" href="/">Home ${arrow}</a><a class="button secondary" href="/work/">Projects &amp; Research</a></div></div>` : detail ? `<div class="paper"><div class="frame detail-content">${detail.body()}</div></div>` : work ? journal() : home()}</main>
  ${footer()}
</body></html>`;
}
