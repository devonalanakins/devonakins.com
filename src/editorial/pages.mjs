import { approvedLaboratoryProjects } from "../publication-manifest.mjs";
import { spatialStage } from "./spatial-markup.mjs";
import { heroLattice, latticeStudy } from "./studies.mjs";
import { articleEvidence, articleSections, publicationAssetPath } from "./article-content.mjs";
import { publications, reviewedArticles, createPublicationCatalog, renderRss, feedPaths, displayDate, kindLabel, siteOrigin as origin } from "./publications.mjs";
import { languageTargets, languageFor } from "./languages.mjs";
import { approvedEditions, editionSource, indexEditions, renderReviewedEdition, validateEditionSource } from "./editions.mjs";
import { editorialRedirects } from "./routes.mjs";
import { profile, relevantExperience, resume, resumeDownloads } from "./profile.mjs";

const {name, headline, email, github, region} = profile;
const discipline = "Cryptography and secure computing";
const migration = publications.find(record => record.id === "cryptographic-migration");
if (!migration) throw new Error("The existing study requires an approved publication record");
const notePath = migration.path;
function approvedProject(slug) {
  const project = approvedLaboratoryProjects.find(entry => entry.slug === slug);
  if (!project) throw new Error("Selected project lacks publication approval: " + slug);
  return project;
}
const selected = ["devonakins", "merit", "knowledge", "anevum"].map(approvedProject);
const learnPath = "/writing/#learn";

const html = value => String(value).replace(/[&<>"']/g, char =>
  ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
const arrow = '<span aria-hidden="true">→</span>';
const link = (href, label) => `<a class="text-link" href="${html(href)}">${html(label)} ${arrow}</a>`;
const contact = `<a href="mailto:${email}">${email}</a>`;
const nav = [
  ["/research/", "Research"], ["/engineering/", "Engineering"], ["/writing/", "Writing"],
  [learnPath, "Learn"], ["/about/", "About"],
];
const mobileNav = [...nav, ["/professional/", "Professional"], ["/journal/", "Journal"], ["/publications/", "Publications"], ["/books/", "Books"], ["/library/", "Library"], ["/resume/", "Résumé"], ["/#contact", "Contact"]];
const utilityIcons = {
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
  languages: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c4 4 4 12 0 16-4-4-4-12 0-16Z"/>',
  appearance: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/>',
};
const utilityLink = (href, label, icon, path) =>
  `<a class="header-utility" href="${html(href)}" aria-label="${label}"${icon === "languages" ? " data-language-switch" : ""}${href === path ? ' aria-current="page"' : ""}>
    <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round">${utilityIcons[icon]}</svg></a>`;

function navigation(path) {
  const section = path === "/resume/" ? "/about/" :
    /^\/(?:journal|publications|books|library)\//.test(path) ? "/writing/" :
    path.startsWith("/research/") ? "/research/" : "";
  const links = collection => collection.map(([href, label]) => {
    const current = path === href ? ' aria-current="page"' :
      href === section && !collection.some(([target]) => target === path) ? ' aria-current="true"' : "";
    return `<a href="${href}"${current}>${label}</a>`;
  }).join("");
  return `<header class="site-header"><div class="frame header-inner">
    <a class="brand" href="/"${path === "/" ? ' aria-current="page"' : ""}><span class="monogram" aria-hidden="true">DAA</span><span class="brand-name">Devon Akins</span></a>
    <nav class="main-nav desktop-nav" aria-label="Main navigation">${links(nav)}</nav>
    <div class="header-tools">
      ${utilityLink("/search/", "Search", "search", path)}
      ${utilityLink(path === "/languages/" ? path : "/languages/?from=" + encodeURIComponent(path), "Languages", "languages", path)}
      <details class="header-appearance" hidden>
        <summary class="header-utility" aria-label="Appearance settings"><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round">${utilityIcons.appearance}</svg></summary>
        <div class="appearance-panel"><label for="quick-appearance">Site appearance</label>
          <select id="quick-appearance"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select>
        </div></details>
      <details class="mobile-menu"><summary aria-label="Menu"> <span aria-hidden="true">☰</span></summary>
        <nav class="main-nav mobile-nav" aria-label="Main navigation">${links(mobileNav)}</nav></details>
    </div>
  </div><span class="progress" aria-hidden="true"></span></header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="frame footer-inner">
    <a class="brand" href="/">${name}</a>
    <div class="footer-links"><a href="/resume/">Résumé</a><a href="/professional/">Professional</a><a href="${learnPath}">Learn</a><a href="/writing/">Writing</a><a href="/books/">Books</a><a href="/library/">Library</a><a href="/publications/">Publications</a><a href="/search/">Search</a><a href="${feedPaths.all}">RSS</a><a href="/#contact">Contact</a><a href="/languages/">Languages</a>
      <label class="appearance" id="appearance" hidden>Appearance <select aria-label="Appearance">
        <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
      </select></label>
    </div>
    <div class="footer-secondary">${contact}<a href="${github}">GitHub</a><a href="#top">Back to top <span aria-hidden="true">↑</span></a></div>
  </div></footer>`;
}

function intro(title, description, category = "") {
  return `<header class="detail-intro">${category ? `<p class="eyebrow">${html(category)}</p>` : ""}
    <h1>${html(title)}</h1><p class="lede">${html(description)}</p></header>`;
}

function portraitImage(sizes, priority = false) {
  return `<img src="/editorial/devon-portrait-576.avif"
    srcset="/editorial/devon-portrait-576.avif 576w, /editorial/devon-portrait-1152.avif 1152w"
    sizes="${html(sizes)}" alt="Devon Alan Akins wearing a green hoodie and black cap" width="576" height="768"
    decoding="async"${priority ? ' fetchpriority="high"' : ""}>`;
}

function hero() {
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-art" aria-hidden="true"><div class="hero-depth">${heroLattice()}</div></div>
    <div class="frame hero-copy">
      <div class="hero-intro">
      <p class="eyebrow hero-kicker">${html(region)}</p>
      <h1 id="hero-title">${name}</h1>
      <p class="hero-role">${html(headline)}</p>
      <p class="hero-tagline">Think independently. Create freely.</p>
      <p class="hero-question">I explore how mathematics, accessible technology and secure computing can help people learn, create and retain control of their information. I share what I learn through writing, software and open education.</p>
      <div class="actions"><a class="button primary" href="#explore">Explore my work ${arrow}</a><a class="button" href="/writing/">Read my writing</a></div>
      <div class="inline-links hero-resume"><a class="text-link" href="/resume/">View résumé</a><a class="text-link" href="${resumeDownloads.application.path}" download="${resumeDownloads.application.filename}">Download résumé (PDF)</a></div>
      <button class="orbit-toggle" type="button" data-hero-motion aria-pressed="false" hidden><span data-hero-play>Play lattice motion</span><span data-hero-stop hidden>Stop lattice motion</span></button>
      </div>
      <figure class="hero-portrait">${portraitImage("(max-width: 639px) min(66vw, 240px), (max-width: 1100px) 32vw, 390px", true)}</figure>
    </div>
    <div class="frame hero-spatial-panel">${spatialStage("hero", heroLattice("identity-lattice-light"), "A spatial illustration of a regular lattice. Use the camera controls or drag inside the illustration.")}</div>
  </section>`;
}

const pathways = [
  {title: "Research", path: "/research/", label: "Explore research", art: "research",
    description: "I study computational cryptography, post-quantum cryptography (PQC), quantum information and the mathematics of secure computing."},
  {title: "Engineering", path: "/engineering/", label: "See selected projects", art: "engineering",
    description: "Browse accessible software and open-source tools for reviewing and verifying engineering work."},
  {title: "Writing", path: "/writing/", label: "Browse writing", art: "writing",
    description: "Read the published study note and explore the nonfiction manuscript in development."},
  {title: "Education", path: learnPath, label: "Start learning", art: "education",
    description: "Try a lattice illustration, read a worked example and follow the original sources."},
];

function featureNote() {
  return `<article class="feature-panel feature-research">
    <p class="eyebrow">${html(kindLabel(migration.kind))} · ${html(displayDate(migration.publishedAt))}</p>
    <h2>${html(migration.title)}</h2><p>${html(migration.excerpt)}</p>
    ${link(notePath, "Read the study note")}</article>`;
}

function personalInterests() {
  return `<section class="reading-width content-section"><h2>Away from the desk</h2>
    <p>I enjoy bonsai, languages, chess, making things by hand and following the engineering behind Formula One.</p></section>`;
}

function home() {
  return `${hero()}
    <div class="frame home-content">
      <section id="explore" class="editorial-jump" aria-labelledby="pathways-heading">
        <div class="section-heading"><h2 id="pathways-heading">Explore the portfolio</h2>
          <p>I use worked examples and reproducible code to make mathematics and software easier to learn, verify and apply.</p></div>
        <div class="directions">${pathways.map(({title, path, label, art, description}) => `<article class="pathway-${art}">
          <h3>${html(title)}</h3><p>${html(description)}</p>${link(path, label)}</article>`).join("")}</div>
      </section>
      <section aria-label="Featured work" class="featured-grid">
        ${featureNote()}
        <article class="feature-panel feature-book">${bookConcept()}<div>
          <p class="eyebrow">Nonfiction manuscript · In development</p><h2>The Genius Idiot</h2>
          <p>A manuscript on intelligence, learning, judgment, and the human experience.</p>
          <p class="project-status">Typographic cover concept</p>
          ${link("/books/the-genius-idiot/", "Explore the manuscript")}</div></article>
      </section>
      <div class="featured-grid">
        <section class="feature-panel"><h2>Selected engineering</h2><p>Explore the source and review evidence for this portfolio and Merit, an open-source toolkit for checking engineering evidence.</p>
          <div class="inline-links">${link("/engineering/#portfolio", "This portfolio")}${link("/engineering/#merit", "Merit")}</div></section>
        <section class="feature-panel"><h2>Professional background</h2><p>I lead nonclinical operations and technology at Nona Neuropsychology. My background includes mathematics tutoring and undergraduate biophysics research.</p>
          <div class="inline-links">${link("/professional/", "Professional experience")}${link("/about/", "About Devon")}</div></section>
      </div>
      <section class="contact-panel" id="contact" aria-labelledby="contact-title">
        <div><h2 id="contact-title">Contact & collaboration</h2>
        <p>Get in touch about cryptography, accessibility, open-source engineering, writing or education. For appointments or referrals, use the practice’s own contact channels.</p></div>
        <div class="contact-links">${link("mailto:" + email, email)}${link(github, "GitHub profile")}${link(feedPaths.all, "Journal RSS")}</div>
      </section>
    </div>`;
}

function topicIntro(title, description, {tone, category, links = []}) {
  return `<header class="detail-intro topic-intro topic-${tone}">
    <div><p class="eyebrow">${html(category)}</p><h1>${html(title)}</h1><p class="lede">${html(description)}</p>
    ${links.length ? `<div class="actions">${links.map(([href, label], index) =>
      `<a class="button${index ? "" : " primary"}" href="${html(href)}">${html(label)} ${arrow}</a>`).join("")}</div>` : ""}</div>
    ${tone === "research" ? `<div aria-hidden="true" class="topic-art">${heroLattice()}</div>` : ""}</header>`;
}

function research(records) {
  return `${topicIntro(discipline, "Independent research in computational cryptography, post-quantum cryptography (PQC), quantum information and AI-assisted mathematical inquiry. A broader interest is trustworthy, accessible computing.", {
    tone: "research", category: "Research", links: [["#lattice", "Explore the lattice"], ["/publications/", "Browse publications"]],
  })}
    <div class="research-overview">${featureNote()}<section class="feature-panel">
      <h2>Research scope</h2><p>My primary focus is computational cryptography. I study how mathematical assumptions and computational limits affect the confidentiality, integrity and authenticity of long-lived information.</p>
      <p>AI can help generate questions and check steps. Published references, reproducible methods and independent verification support any resulting claims.</p>
    </section></div>
    <section class="reading-width content-section"><h2>Future investigations</h2>
      <p>Further questions include information-theoretic security, AI security, formal verification and how security properties compose across systems. I am interested in local-first computing and data sovereignty. These are areas of inquiry, not established discoveries or guarantees.</p>
    </section>
    <section class="content-section" aria-labelledby="study-path">
      <div class="section-heading"><h2 id="study-path">Study path</h2><p>Current and planned study</p></div>
      <ol class="study-path">
        <li><h3>Foundations</h3><p>Number theory, discrete mathematics, algebra, probability and proof.</p></li>
        <li><h3>Classical cryptography</h3><p>Primitives, their assumptions and how systems use them.</p></li>
        <li><h3>Quantum information</h3><p>Algorithms, computation and the physical resources they require.</p></li>
        <li><h3>Post-quantum methods</h3><p>Reproduce results for established methods using synthetic data.</p></li>
        <li><h3>Verification</h3><p>Apply formal methods where appropriate and submit claims to independent review.</p></li>
        <li><h3>Secure computing</h3><p>Study threat models, cryptographic composition, privacy, accessibility and user-controlled systems.</p></li>
      </ol>
    </section>
    ${latticeStudy()}
    <section class="content-section" aria-labelledby="evidence-heading">
      <div class="section-heading"><h2 id="evidence-heading">How to read the evidence</h2></div>
      <dl class="evidence-grid"><div><dt>Established result</dt><dd>An established finding with a source and stated assumptions.</dd></div>
      <div><dt>Reproduced result</dt><dd>A specific method and artifact with enough detail for an independent repeat.</dd></div>
      <div><dt>Independent hypothesis</dt><dd>A testable claim with its assumptions, limits, and remaining questions.</dd></div>
      <div><dt>Future investigation</dt><dd>A planned line of inquiry. Earlier speculative physics work remains separate from this program.</dd></div></dl>
    </section>
    <section class="reading-width content-section"><h2>Public research</h2>${publicationList(records.filter(record => record.category === "research"))}
      <div class="inline-links">${link("/publications/", "All publications")}${link(feedPaths.research, "Research RSS")}</div></section>`;
}

function articlePage(record, sections, source = null, {privatePreview = false} = {}) {
  const research = record.category === "research";
  const index = research ? "/research/" : record.category === "books" ? "/books/" : "/journal/";
  return `<article class="reading-width note" data-reader><p>${link(index, research ? "Research program" : record.category === "books" ? "Books" : "Journal")}</p>
    ${intro(record.title, record.excerpt, kindLabel(record.kind))}
    <p class="publication-meta">By ${html(name)} · <time datetime="${html(record.publishedAt)}">${html(displayDate(record.publishedAt))}</time>${record.revisedAt ? ` · Revised <time datetime="${html(record.revisedAt)}">${html(displayDate(record.revisedAt))}</time>` : ""} · ${link("/publications/", "Publication index")}</p>
    ${source ? `<p class="article-evidence">${html(articleEvidence(source))}</p>${source.body.assets.filter(asset => !privatePreview && asset.role === "download").map(asset =>
      `<a class="button article-download" href="${publicationAssetPath(record.id, asset)}" download="${html(asset.file)}">${html(asset.label)} (PDF)</a>`).join("")}` : ""}
    <details class="reader-settings"><summary>Reading preferences</summary>
      <p data-reader-nojs>The article is readable without scripts; adjustable reading preferences require JavaScript.</p>
      <div data-reader-controls hidden class="reader-controls">
        <div class="reader-field"><label for="reader-paper">Paper</label>
          <select id="reader-paper" data-reader-paper><option value="system">Follow website</option><option value="light">Light</option><option value="sepia">Sepia</option><option value="dark">Dark</option></select></div>
        <div class="reader-field"><label for="reader-size">Text size</label>
          <select id="reader-size" data-reader-size><option value="regular">Default</option><option value="large">Large</option><option value="largest">Extra large</option></select></div>
        <div class="reader-field"><label for="reader-width">Reading width</label>
          <select id="reader-width" data-reader-width><option value="regular">Comfortable</option><option value="narrow">Compact</option><option value="wide">Wide</option></select></div>
        <button type="button" class="filter-reset reader-reset" data-reader-reset>Reset reading preferences</button>
      </div></details>
    <div class="reader-layout"><nav class="reader-contents" id="reader-contents" tabindex="-1" aria-label="Article contents"><p class="eyebrow">${record.kind === "study-note" ? "In this note" : "On this page"}</p>
      <div class="reader-progress" data-reader-progress hidden><label id="article-progress-label" for="article-progress">Article scroll progress</label>
        <progress id="article-progress" aria-labelledby="article-progress-label" max="100" value="0"></progress></div><ol>
      ${sections.map(section => `<li><a href="#${html(section.id)}">${html(section.title)}</a></li>`).join("")}</ol></nav>
    <div class="reader-sections">${sections.map(section => `<section class="reader-body" id="${html(section.id)}" tabindex="-1"><h2>${html(section.title)}</h2>
      ${section.content}</section>`).join("\n")}
    <a class="reader-return" href="#reader-contents">Back to contents</a>
    <section class="reader-body"><h2>Read more</h2><div class="inline-links">${link(index, research ? "Research program" : record.category === "books" ? "Books" : "Journal")}${link("/publications/", "Publication index")}${link(research ? feedPaths.research : feedPaths.all, research ? "Research RSS" : "Journal RSS")}</div></section></div></div></article>`;
}

export function renderPrivateArticleReview(article) {
  const title = html(article.metadata.title);
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; form-action 'none'; style-src 'unsafe-inline'">
<title>Private draft review · ${title}</title>
<style>body{max-width:68ch;margin:2rem auto;padding:0 1rem;font:1.1rem/1.6 Georgia,serif;overflow-wrap:anywhere}
pre,.article-scroll{overflow:auto;background:#eee;padding:1rem}th,td{padding:.4rem;text-align:start}
[hidden]{display:none}body>p:first-child{padding:.8rem;border:1px solid currentColor}</style>
<p>Private draft for review. Asset previews show alternative text and captions.</p>
<main>${articlePage(article.metadata, articleSections(article, {privatePreview: true}), article, {privatePreview: true})}</main></html>`;
}

function migrationNote() {
  return articlePage(migration, [
    {id: "security-lifetime", title: "Start with what the system protects", content: `<p data-reader-paragraph id="retention-horizon">Someone who records an encrypted connection today could keep the ciphertext and revisit it if the key-establishment scheme later becomes practical to break. For information that must stay confidential for decades, the retention horizon is part of migration planning. Stored information protected by a symmetric key has a different exposure. For example, risk can reappear if a quantum-vulnerable public-key scheme wraps that key.</p>`},
    {id: "primitives", title: "Separate the primitives", content: `<p data-reader-paragraph id="quantum-assumptions">A sufficiently capable fault-tolerant quantum computer could use Shor’s algorithms against the factoring or discrete-logarithm assumptions underlying common RSA and elliptic-curve schemes. Physical resource estimates depend on hardware, error correction and operating assumptions. Symmetric encryption has a different security analysis.</p>
      <p data-reader-paragraph id="primitive-roles">NIST’s ML-KEM establishes shared secrets. ML-DSA and SLH-DSA are digital signature standards. Signatures help check origin and integrity, while applications normally use symmetric algorithms to encrypt bulk data. These roles belong in separate inventories before migration.</p>`},
    {id: "reproduce", title: "What I want to reproduce", content: `<p data-reader-paragraph id="reproduction-scope">My starting point is to map which algorithms appear in a synthetic record system, identify dependencies such as certificates and key wrapping, and document a repeatable test of existing implementations. The lattice drawing illustrates geometry. It gives no evidence about the security of a real scheme.</p>
      <p>${link("/research/#lattice", "Explore the lattice model")}</p>`},
    {id: "references", title: "References", content: `<ul>
      <li>${link("https://csrc.nist.gov/pubs/ir/8547/final", "NIST IR 8547 · Transition to Post-Quantum Cryptography Standards")}</li>
      <li>${link("https://csrc.nist.gov/pubs/fips/203/final", "FIPS 203 · ML-KEM")}</li>
      <li>${link("https://csrc.nist.gov/pubs/fips/204/final", "FIPS 204 · ML-DSA")}</li>
      <li>${link("https://csrc.nist.gov/pubs/fips/205/final", "FIPS 205 · SLH-DSA")}</li>
      <li>${link("https://arxiv.org/abs/quant-ph/9508027", "Peter Shor · Quantum computation for factoring and discrete logarithms")}</li>
      <li>${link("https://doi.org/10.22331/q-2021-04-15-433", "Gidney and Ekerå · An example of conditional quantum resource estimation")}</li>
    </ul>`},
  ]);
}

function professional() {
  return `${topicIntro("Professional background", "My background spans nonclinical practice operations, undergraduate biophysics research, mathematics tutoring and student leadership.", {
    tone: "professional", category: "Professional experience", links: [["/resume/", "View résumé"], ["/#contact", "Get in touch"]],
  })}
    <div class="professional-grid experience-timeline">
      ${relevantExperience.map(({category, title, organization, period, description}) => `<section>
        <p class="eyebrow">${html(category)}</p>
        <h2>${html(organization)}</h2>
        <p class="project-status">${html(title)} · ${html(period)}</p>
        <p>${html(description)}</p></section>`).join("")}
    </div><section class="reading-width content-section"><h2>Clinical responsibility and information privacy</h2>
    <p>Licensed clinicians direct clinical care and are responsible for evaluations, interpretation, and clinical decisions. Clinical and patient records stay outside portfolio demonstrations. Use the practice’s own channels for appointments and referrals.</p></section>`;
}

const projectDiagrams = {
  merit: ["Git revision", "Review contract and receipt", "Independent review"],
  knowledge: ["Owner edits", "Encrypted revisions", "Recovery and backups"],
  devonakins: ["Reviewed content", "Static build and browser checks", "Cloudflare Worker"],
  anevum: ["Original fiction", "Worldbuilding", "Selected interactive work"],
};

function projectDiagram(project) {
  return `<figure class="project-diagram project-diagram-${project.slug}">
    <figcaption>${project.slug === "anevum" ? "Studio work" : "System overview"}</figcaption>
    <ol>${projectDiagrams[project.slug].map(step => `<li>${html(step)}</li>`).join("")}</ol></figure>`;
}

function engineering() {
  return `${topicIntro("Engineering", "I build accessible software and open-source tools with attention to privacy, repeatable testing and owner control of data. My interests include assistive technology, local-first computing and secure connected devices.", {
    tone: "engineering", category: "Selected software and systems", links: [["/resume/", "View résumé"], ["/#contact", "Get in touch"]],
  })}
    <nav aria-label="Selected projects" class="inline-links project-index">${selected.map(project =>
      link("#" + (project.slug === "devonakins" ? "portfolio" : project.slug), project.title)).join("")}</nav>
    <div class="engineering-list">${selected.map(project => {
      const label = project.slug === "devonakins" ? "portfolio" : project.slug;
      const source = project.url ? link(project.url, project.urlLabel) : "";
      const evidence = project.publication.sourceLinkApproved && project.evidencePath &&
        /^\/(?:tree\/main\/tests|pull\/\d+|actions\/runs\/\d+)$/.test(project.evidencePath)
        ? link(project.url + project.evidencePath, project.evidenceLabel) : "";
      return `<article id="${label}"><div class="project-heading">
        <h2>${html(project.title)}</h2><p class="project-status">${html(project.status)}</p><p class="project-role">${html(project.role)}</p></div>
        <div><p class="project-summary">${html(project.summary)}</p>${projectDiagram(project)}<p>${html(project.detail)}</p><p>${html(project.boundary)}</p>
        <div class="inline-links">${source}${evidence}</div></div></article>`;
    }).join("")}</div>
    <div class="foundation-grid content-section">
      <section class="feature-panel"><h2>Technical foundation</h2><ul class="skills-list">${resume.skills.map(skill => `<li>${html(skill)}</li>`).join("")}</ul></section>
      <section class="feature-panel"><h2>Engineering principles</h2><ul>
        <li>Support keyboard use and accessible reading from the first release.</li>
        <li>Minimize data collection and keep records under owner control.</li>
        <li>Link test evidence to the version under review.</li>
        <li>Use open source and document how to recover or move data.</li>
        <li>Design for independent use: accommodate different abilities, devices and learning environments.</li>
      </ul></section>
    </div>`;
}

function publicationList(records, { directory = false, filterBy = "category" } = {}) {
  if (!records.length) return '<p class="project-status">No public entries in this collection yet.</p>';
  return `<div class="publication-list">${records.map(record =>
    `<article class="publication-card"${directory ? ` data-search-entry data-category="${html(record[filterBy])}"` : ""}><p class="eyebrow">${html(kindLabel(record.kind))}</p>
    <h3><a class="text-link" href="${html(record.path)}">${html(record.title)}</a></h3>
    <p class="publication-meta"><time datetime="${html(record.publishedAt)}">${html(displayDate(record.publishedAt))}</time>${record.revisedAt ? ` · Revised <time datetime="${html(record.revisedAt)}">${html(displayDate(record.revisedAt))}</time>` : ""}</p>
    <p>${html(record.excerpt)}</p></article>`).join("")}</div>`;
}

function directoryControls(id, label, example, categories = [], filterLabel = "Category", allLabel = "All categories", { ranked = false } = {}) {
  return `<div class="search-controls" data-search-controls hidden>
    <div class="search-fields"><div><label for="${id}">${label}</label>
      <input id="${id}" data-search-query type="search" maxlength="120" autocomplete="off" spellcheck="false" dir="auto"${ranked ? ` enterkeyhint="search" aria-describedby="${id}-hint"` : ""} placeholder="${example}"></div>
    ${categories.length ? `<div><label for="${id}-category">${html(filterLabel)}</label>
      <select id="${id}-category" data-search-category><option value="">${html(allLabel)}</option>
      ${categories.map(([key, value]) => `<option value="${key}">${value}</option>`).join("")}</select></div>` : ""}
    <button type="button" class="filter-reset" data-search-clear>Clear</button></div>
    <p role="status" data-search-count class="project-status"><span data-search-label>Results</span>: <span data-search-total></span></p>
    ${ranked ? `<p id="${id}-hint" class="search-hint">Press Enter to focus the first result.</p>` : ""}</div>`;
}

function journal(records) {
  return `${intro("Journal", "An independent collection of research notes, writing and educational work.", "Public reading room")}
    <section class="reading-width" data-search-directory><h2>Latest writing</h2>
      ${directoryControls("journal-query", "Search journal entries", "Try quantum or migration", [["research", "Research"], ["journal", "Essays and writing"], ...(records.some(record => record.category === "books") ? [["books", "Books"]] : [])])}
      ${publicationList(records, { directory: true })}
      <p data-search-empty hidden>No journal entries match these filters.</p></section>
    <section class="reading-width content-section"><h2>Follow the publication</h2><p>Subscribe through your preferred RSS reader. No account is required.</p>
      <div class="actions"><a class="button primary" href="${feedPaths.all}">RSS feed ${arrow}</a><a class="button" href="/publications/">Publication index</a><a class="button" href="/books/">Books and manuscripts</a><a class="button" href="/library/">Reading library</a></div></section>`;
}

function publicationIndex(records) {
  const kinds = [...new Set(records.map(record => record.kind))];
  return `${intro("Publications", "Browse approved public work by publication type. Study notes document independent educational work.", "Publication index")}
    <div class="publishing-grid">
      <section data-search-directory><h2>Public catalog</h2>
        ${directoryControls("publications-query", "Search publications", "Try migration or cryptography", kinds.map(kind => [kind, kindLabel(kind)]), "Publication type", "All types")}
        ${publicationList(records, {directory: true, filterBy: "kind"})}
        <p data-search-empty hidden>No publications match these filters.</p>
      </section>
      <aside class="feature-panel publishing-aside"><h2>Essays and other writing</h2>${records.some(record => record.category === "journal")
      ? `<p>${link("/journal/", "Browse writing by date")}</p>`
      : "<p>No public entries in this collection yet.</p>"}
      ${link(feedPaths.research, "Research RSS")}${link(feedPaths.all, "All publications RSS")}</aside>
    </div>`;
}

function bookConcept(interactive = false) {
  const cover = '<div class="book-stage" aria-hidden="true"><div class="book-volume"><span>DEVON ALAN AKINS</span><strong>The Genius Idiot</strong><span>MANUSCRIPT</span></div></div>';
  if (!interactive) return cover;
  return `<div class="book-display" data-book>${cover}
    <div class="book-controls" role="group" aria-label="Manuscript preview" data-book-controls hidden>
      <button type="button" class="button" data-book-angle="-54">Show page edges</button>
      <button type="button" class="button" data-book-angle="48">Show spine</button>
      <button type="button" class="button" data-book-angle="-14">Reset cover</button>
    </div></div>`;
}

function books(records) {
  const released = records.filter(record => record.category === "books");
  return `${intro("Books", "Original writing and manuscripts in development.", "Author's study")}
    <section class="book-feature">${bookConcept(true)}
      <div class="book-copy"><p class="eyebrow">In development</p><h2>The Genius Idiot</h2><p>A nonfiction manuscript about intelligence, learning and the human experience, including the role of judgment.</p>
      <p class="project-status">Typographic study · not the final cover</p>${link("/books/the-genius-idiot/", "About the manuscript")}</div></section>
    ${released.length ? `<section class="reading-width"><h2>Published books</h2>${publicationList(released)}</section>` : ""}
    <section class="reading-width"><h2>Other writing</h2><p><em>Trans Cosmic</em> is speculative fiction in development.</p><p>${link("/journal/", "Read public writing")}</p></section>`;
}

function geniusIdiot() {
  return `${intro("The Genius Idiot", "A nonfiction manuscript about intelligence, learning and the human experience.", "Book · in development")}
    <section class="book-feature">${bookConcept(true)}
      <div class="book-copy"><p class="eyebrow">Devon Alan Akins</p><h2>Publication status</h2>
      <p>The manuscript is in development. No release date, excerpt, or purchase link has been announced here.</p>
      <p class="project-status">Typographic cover concept</p>
      <div class="inline-links">${link("/books/", "Back to books")}${link("/journal/", "Public writing")}${link(feedPaths.all, "Subscribe to published updates")}</div></div></section>`;
}

function library(records) {
  return `${intro("Library", "A space for reading, references and the connections between ideas.", "Reading room")}
    <div class="collection-grid">
      <section class="feature-panel collection-notes"><h2>Study notes</h2><p>Public notes on mathematical and computational ideas.</p>${link("/research/", "Browse research")}</section>
      <section class="feature-panel collection-sources"><h2>References</h2><p>Source material cited in the published work.</p>${link(notePath + "#references", "Sources on cryptographic migration")}</section>
      <section class="feature-panel collection-books"><h2>Books and manuscripts</h2><p>Original long-form writing and manuscript updates.</p>${link("/books/", "Browse books")}</section>
    </div>
    <section class="reading-width content-section"><h2>Available reading</h2>
    ${publicationList(records)}</section>`;
}

function searchPage(editions, pages, topics) {
  // This directory is built exclusively from the existing public renderer map.
  // Do not index drafts, private routes, repository data, or live activity.
  const category = path => path.startsWith("/research/") ? "research" :
    /^\/(?:books|writing|journal|publications|library)\//.test(path) ? "writing" :
    /^\/(?:professional|engineering|about|resume)\//.test(path) ? "work" : "site";
  const records = [...pages].filter(([path]) => path !== "/404/" && path !== "/search/")
    .map(([path, [title, description]]) => ({ path, title, description, type: category(path), locale: "en", topics: topics.get(path) }));
  for (const edition of editions.values()) records.push({
    path: edition.route, title: edition.title, description: edition.description,
    type: category(edition.sourcePath), locale: edition.locale,
  });
  return `<div class="site-search-page">${intro("Search", "Find public pages, research notes and books. Queries stay in this browser.", "Explore the publication")}
    <section class="site-search" data-search-directory>
      ${directoryControls("site-query", "Search public titles and descriptions", "Try cryptography, books or engineering", [["research", "Research"], ["writing", "Writing and reading"], ["work", "Professional and engineering"], ["site", "Site information"]], "Category", "All categories", { ranked: true })}
      <h2>Public directory</h2><div class="publication-list" data-search-results>${records.map(({path, title, description, type, locale, topics}) =>
        `<article class="publication-card" data-search-entry data-category="${type}"${topics?.length ? ` data-search-topics="${html(topics.join(" "))}"` : ""} lang="${html(locale)}" dir="auto" translate="no"><h3><a class="text-link" href="${html(path)}">${html(title)}</a></h3><p>${html(description)}</p></article>`).join("")}</div>
      <div class="search-empty" data-search-empty hidden><p>No matching public pages. Try another search term.</p>
      <button class="filter-reset" type="button" data-search-empty-reset>Reset search</button></div></section></div>`;
}

function languagesPage(editions, pages) {
  const originalPaths = [...pages.keys()].filter(path => path !== "/404/" && path !== "/languages/");
  return `${intro("Languages", "Find the original and reviewed language editions of this publication.", "Reading across languages")}
    <div class="locale-intro"><p>English is the original edition. A translation becomes available after review against the matching source revision.</p>
    <p><a data-language-original href="/" hreflang="en">Open the English original</a></p></div>
    <section data-search-directory data-language-directory>
      ${directoryControls("language-query", "Search languages by name", "Try Deutsch, العربية or Korean")}
      <h2>Language directory</h2>
      <p class="publication-meta">Course references checked December 10, 2026. Course listings and this site’s editions are tracked separately.</p>
      <ul class="locale-grid">${languageTargets.map(target => {
        const matches = [...editions.values()].filter(edition => edition.locale === target.locale);
        const total = pages.size - 1;
        const available = target.locale === "en" ? total : matches.length;
        const status = target.locale === "en" ? "English original" : matches.length === total ? "Complete reviewed edition" : matches.length ? "Some reviewed pages available" : "Translation unavailable";
        const catalog = target.catalogStatus === "listed" ? "Course listing" : "Course availability unconfirmed";
        return `<li class="locale-entry" data-search-entry data-translation-id="language-${html(target.locale)}">
          <h3 lang="${html(target.locale)}" dir="${target.dir}" translate="no">${html(target.autonym)}</h3>
          <p>${html(target.name)} <span class="locale-code">${html(target.locale)}</span></p>
          <p class="locale-status">${status}</p><p class="locale-coverage">${available} of ${total} pages available</p>
          ${matches.map(edition => `<p><a lang="${html(edition.locale)}" dir="${target.dir}" translate="no" href="${html(edition.route)}">${html(edition.title)}</a></p>`).join("")}
          <a class="locale-source" href="${html(target.source)}">${catalog} <span class="visually-hidden">for ${html(target.name)}</span></a>
        </li>`;
      }).join("")}</ul>
      <p data-search-empty hidden>No languages match your search.</p>
    </section>
    <details class="original-directory"><summary>All pages in English</summary><ul>
      ${originalPaths.map(path => `<li><a data-language-path href="${html(path)}" lang="en" dir="ltr" translate="no">${html(pages.get(path)[0])}</a></li>`).join("")}
    </ul></details>`;
}

function writing(records) {
  return `${topicIntro("Writing", "Essays, public study notes, open technical education and original manuscripts in development.", {
    tone: "writing", category: "Writing and reading", links: [["/library/", "Explore the library"], ["/publications/", "Publication index"]],
  })}
    <div class="publishing-grid">
      <section><h2>Available to read</h2>${publicationList(records)}</section>
      <aside class="feature-panel publishing-aside"><h2>Educational mission</h2><p>I use worked examples and reproducible code to explain mathematical and computational ideas. My broader writing explores learning, independent judgment and the human experience. I want more people to have the tools to develop and express their own ideas. Future technical publications will identify the evidence and assumptions behind each claim.</p>
      ${link("/journal/", "Browse the journal")}${link(feedPaths.all, "Journal RSS")}</aside>
    </div>
    <section id="learn" class="content-section editorial-jump" aria-labelledby="learn-heading">
      <div class="section-heading"><h2 id="learn-heading">Start learning</h2><p>Free illustrations and readings to explore at your own pace.</p></div>
      <div class="featured-grid">
        <article class="feature-panel"><h3>Explore a lattice</h3><p>See how two vectors generate a repeating grid. Change the basis and compare the area of one cell. The diagram includes numerical values and instructions.</p><div class="inline-links">${link("/research/#lattice", "Open the lattice illustration")}${link(approvedProject("devonakins").url + "/blob/main/src/editorial/studies.mjs", "Read the model source")}</div></article>
        <article class="feature-panel"><h3>Read a cryptography study note</h3><p>Start with why organizations plan to replace encryption and signature algorithms. Follow the references to compare the note with the published standards.</p><div class="inline-links">${link(notePath, "Read the study note")}${link(notePath + "#references", "Open the references")}</div></article>
      </div>
    </section>
    <section class="book-feature content-section">${bookConcept(true)}<div class="book-copy">
      <p class="eyebrow">Nonfiction manuscript · In development</p><h2>The Genius Idiot</h2>
      <p>Intelligence, judgment, learning and the human experience.</p><p class="project-status">Typographic cover concept</p>
      ${link("/books/the-genius-idiot/", "About the manuscript")} ${link("/books/", "Browse books")}</div></section>`;
}

function about() {
  return `<section class="about" aria-label="About Devon"><div>
    ${intro(name, headline, "About")}
    <p>I work across software development, computational cryptography, accessible education and writing. My engineering interests include open-source systems, assistive technology and user-controlled computing. My writing explores mathematics, learning, judgment and the human experience. I lead nonclinical operations and technology at Nona Neuropsychology.</p>
    <div class="actions"><a class="button primary" href="/resume/">View résumé ${arrow}</a><a class="button" href="/#contact">Contact</a></div>
    </div><figure>${portraitImage("(max-width: 760px) min(80vw, 360px), 340px")}</figure></section>
    <section class="content-section" aria-labelledby="background-heading">
      <div class="section-heading"><h2 id="background-heading">Background and experience</h2></div>
      <div class="professional-grid">
        <article class="feature-panel"><h3>Education</h3><ul><li>${html(resume.education[0])}</li><li>Undergraduate studies in mathematics at the University of Arkansas and in physics at the University of Central Florida.</li></ul>${link("/resume/", "Education and training")}</article>
        <article class="feature-panel"><h3>Research and teaching</h3><ul>${relevantExperience.slice(1).map(({title, organization, period}) => `<li>${html(title)} · ${html(organization)} (${html(period)})</li>`).join("")}</ul>${link("/research/", "Research program")}</article>
        <article class="feature-panel"><h3>Professional work</h3><p>Nonclinical operations and technology at Nona Neuropsychology, alongside engineering work in open-source tools and accessible software.</p>${link("/professional/", "Professional experience")}${link("/engineering/", "Engineering projects")}</article>
      </div>
    </section>
    ${personalInterests()}
    <section class="contact-panel content-section"><div><h2>Contact & collaboration</h2><p>Reach out about software, accessibility, mathematics education, cryptography or writing.</p></div>
      <div class="contact-links">${link("mailto:" + email, email)}${link(github, "GitHub profile")}${link(feedPaths.all, "Journal RSS")}</div></section>`;
}

function résumé() {
  const {application, print} = resumeDownloads;
  return `<article class="reading-width resume">${intro(name, headline, "Résumé")}
    <p class="project-status"><time datetime="${application.date}">${application.label}</time> · ${html(region)}</p>
    <p>${contact} · <a href="${origin}">devonakins.com</a> · <a href="${github}">GitHub</a></p>
    <div class="resume-download">
      <div class="actions"><a class="button primary" href="${application.path}" download="${application.filename}">Download application résumé (PDF)</a></div>
      <p class="project-status">For a printout of this version, download the current PDF or use your browser’s print command.</p>
    </div>
    <section><h2>Professional profile</h2><p>${html(resume.profile)}</p></section>
    <section><h2>Relevant experience</h2>
      ${relevantExperience.map(({key, title, organization, period, description}) => `<div data-translation-id="resume-${key}"><h3>${html(organization)} · ${html(title)}</h3>
        <p class="project-status">${html(period)}</p><p>${html(description)}</p></div>`).join("")}</section>
    <section><h2>Selected independent engineering</h2>
      ${resume.engineering.map(([slug, title, role, description]) => `<h3>${link("/engineering/#" + slug, title)} · ${html(role)}</h3><p>${html(description)}</p>`).join("")}</section>
    <section><h2>Research &amp; writing</h2><ul>
      <li><strong>Independent research</strong> · ${html(resume.research)}</li>
      <li><strong>Public study note (${html(migration.publishedAt.slice(0, 4))})</strong> · <a href="${notePath}">${html(migration.title)}</a>. Educational technical writing.</li>
      <li><strong>The Genius Idiot</strong> · ${html(resume.manuscript)}</li>
    </ul></section>
    <section><h2>Education &amp; training</h2><ul>${resume.education.map(item => `<li>${html(item)}</li>`).join("")}</ul></section>
    <section><h2>Technical skills</h2><p>${html(resume.skills.join(", "))}. ${html(resume.practices)}</p></section>
    <p class="resume-download project-status"><a href="${print.path}" download="${print.filename}">Download print edition (PDF) — earlier edition</a></p>
  </article>`;
}

function pageRegistry(records, articles) {
  const topics = new Map(articles.map(article => [article.metadata.path, article.body.topics.map(topic => topic.replaceAll("-", " "))]));
  const pages = new Map([
  ["/", ["Portfolio", "Devon Alan Akins: independent software developer, researcher and writer. Cryptography, accessible technology, open education and nonclinical business technology.", home]],
  ["/research/", [discipline, "Early-stage research in cryptography, quantum information, AI security, formal verification and user-controlled computing.", () => research(records)]],
  [notePath, [migration.title, migration.excerpt, migrationNote]],
  ["/journal/", ["Journal", "Public research notes, writing and educational work.", () => journal(records)]],
  ["/publications/", ["Publications", "Public writing indexed by its publication type.", () => publicationIndex(records)]],
  ["/professional/", ["Professional", "Nonclinical operations at Nona Neuropsychology, undergraduate research, mathematics tutoring and student leadership.", professional]],
  ["/engineering/", ["Engineering", "Accessible software, open-source projects, owner-controlled computing and engineering evidence from Devon Alan Akins.", engineering]],
  ["/writing/", ["Writing", "Public study notes, free learning resources and manuscripts in development.", () => writing(records)]],
  ["/books/", ["Books", "Original books and manuscripts in development.", () => books(records)]],
  ["/books/the-genius-idiot/", ["The Genius Idiot", "A manuscript in development about judgment and understanding.", geniusIdiot]],
  ["/library/", ["Library", "Reading collection and public study notes.", () => library(records)]],
  ["/search/", ["Search", "Find public pages, research notes and books.", editions => searchPage(editions, pages, topics)]],
  ["/languages/", ["Languages", "Find the original and reviewed language editions.", editions => languagesPage(editions, pages)]],
  ["/about/", ["About", "Devon Alan Akins’s background in software development, cryptography, accessible education, writing and nonclinical technology leadership.", about]],
  ["/resume/", ["Résumé", "Devon Alan Akins’s résumé. Nonclinical operations, undergraduate biophysics research, mathematics tutoring, independent engineering, writing and education.", résumé]],
  ["/404/", ["Page not found", "The requested page could not be found.", () => `${intro("Page not found", "This address no longer opens a portfolio page.")}<div class="inline-links">${link("/", "Return to the portfolio")}${link("/search/", "Search the publication")}</div>`]],
]);

  for (const article of articles) {
    const {metadata} = article;
    if (pages.has(metadata.path) || Object.hasOwn(editorialRedirects, metadata.path))
      throw new Error("Publication route collision: " + metadata.path);
    pages.set(metadata.path, [metadata.title, metadata.excerpt,
      () => articlePage(metadata, articleSections(article), article)]);
  }
  return pages;
}
const publicPages = pageRegistry(publications, reviewedArticles);

function renderOriginalPage(path, review, editions, pages = publicPages, records = publications) {
  if (!pages.has(path)) throw new RangeError("Unknown editorial source route: " + path);
  const [title, description, render] = pages.get(path);
  const fullTitle = title + " · " + name;
  const publication = records.find(record => record.path === path);
  return `<!doctype html>
<html lang="en" id="top">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${html(fullTitle)}</title><meta name="description" content="${html(description)}">
${review || path === "/404/" ? '<meta name="robots" content="noindex,nofollow">' : ""}
${path === "/404/" ? "" : `<link rel="canonical" href="${origin + path}">
<meta property="og:type" content="${publication ? "article" : "website"}"><meta property="og:title" content="${html(fullTitle)}"><meta property="og:description" content="${html(description)}">
<meta property="og:url" content="${origin + path}"><meta property="og:image" content="${origin}/editorial/social-card.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Devon Alan Akins · Research, writing and software">
${publication ? `<meta property="article:published_time" content="${publication.publishedAt}">${publication.revisedAt ? `<meta property="article:modified_time" content="${publication.revisedAt}">` : ""}` : ""}
<meta name="twitter:card" content="summary_large_image">`}
${path === "/404/" ? "" : `<link rel="alternate" type="application/rss+xml" title="${html(name)} — Journal" href="${feedPaths.all}"><link rel="alternate" type="application/rss+xml" title="${html(name)} — Research" href="${feedPaths.research}">`}
<link rel="icon" href="/editorial/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/editorial/apple-touch-icon.png"><link rel="manifest" href="/editorial/manifest.webmanifest">
<link rel="preload" as="font" type="font/woff2" href="/editorial/source-serif-4.woff2" crossorigin>
<script src="/editorial/appearance.js"></script><link rel="stylesheet" href="/src/editorial/style.css">
<script type="module" src="/src/editorial/browser.js"></script>
${path === "/research/" ? '<script type="module" src="/src/editorial/interactive.js"></script>' : ""}
${path === "/" || path === "/research/" ? '<script type="module" src="/src/editorial/spatial.js"></script>' : ""}
</head>
<body><a class="skip" href="#main-content">Skip to content</a>${navigation(path)}
<main id="main-content" tabindex="-1">${path === "/" ? render(editions) : `<div class="frame detail-content">${render(editions)}</div>`}</main>
${footer()}</body></html>`;
}

// Authoring only: render the exact English source against a proposed public
// catalog. This exposes no localized routes, translation text, or build API.
// Search/language pages can therefore be translated before their planned
// edition records have been approved; publication still uses the factory below.
export function prepareEditorialSource(path, plans = []) {
  if (!publicPages.has(path) || path === "/404/" || !Array.isArray(plans))
    throw new Error("Invalid editorial source plan");
  const planned = new Map();
  const text = (value, limit) => typeof value === "string" && value.trim() === value &&
    value.length > 0 && value.length <= limit && value.isWellFormed() &&
    !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(value);
  for (const plan of plans) {
    if (!plan || Object.getPrototypeOf(plan) !== Object.prototype ||
        Object.keys(plan).sort().join(",") !== "description,locale,sourcePath,title" ||
        !languageFor(plan.locale) || plan.locale === "en" || !publicPages.has(plan.sourcePath) || plan.sourcePath === "/404/" ||
        !text(plan.title, 200) || !text(plan.description, 600)) throw new Error("Invalid editorial source plan");
    const route = "/editions/" + plan.locale.toLowerCase() + plan.sourcePath;
    if (planned.has(route)) throw new Error("Duplicate editorial source plan");
    planned.set(route, {...plan, route});
  }
  const editions = new Map([...planned].sort(([a], [b]) => a.localeCompare(b, "en")));
  return renderOriginalPage(path, false, editions);
}

// All editions are validated before a route, search result, sitemap entry, or
// language link can be exposed. Factories let tests use synthetic reviewed data
// without mutating the production manifest or publishing a fixture.
export function createEditorialSite(records = approvedEditions, articleSources) {
  const catalog = articleSources === undefined
    ? {records: publications, articles: reviewedArticles}
    : createPublicationCatalog(articleSources);
  const pages = articleSources === undefined ? publicPages : pageRegistry(catalog.records, catalog.articles);
  const editions = new Map([...indexEditions(records, pages)].sort(([a], [b]) => a.localeCompare(b, "en")));
  const source = path => renderOriginalPage(path, false, editions, pages, catalog.records);
  for (const edition of editions.values()) validateEditionSource(source(edition.sourcePath), edition);
  const paths = new Set([...pages.keys(), ...editions.keys()]);
  const alternatives = original => [...editions.values()].filter(item => item.sourcePath === original);
  const references = original => [["en", original], ["x-default", original],
    ...alternatives(original).map(item => [item.locale, item.route])];

  function render(path, { review = false } = {}) {
    const edition = editions.get(path);
    const original = edition?.sourcePath ?? path;
    let page = renderOriginalPage(original, review, editions, pages, catalog.records);
    if (edition) {
      page = renderReviewedEdition(page, edition, editions, pages)
        .replace(`property="og:url" content="${origin + original}"`, `property="og:url" content="${origin + path}"`)
        .replace(`rel="canonical" href="${origin + original}"`, `rel="canonical" href="${origin + path}"`);
      if (edition.parallelLabel && catalog.records.some(record => record.path === original)) {
        page = page.replace('class="reading-width note" data-reader', 'class="reading-width note" data-reader data-parallel')
          .replace('<div class="reader-layout">', `<label class="parallel-control" data-parallel-control hidden>
            <input type="checkbox" data-parallel-toggle checked> ${html(edition.parallelLabel)}</label><div class="reader-layout">`);
      }
      page = page.replace('<main id="main-content" tabindex="-1">', `<main id="main-content" tabindex="-1">
        <div class="frame edition-return"><a href="${html(original)}" lang="en" dir="ltr">Read the English original</a>${page.includes("data-edition-fallback") ? '<p class="edition-fallback-help" lang="en" dir="ltr">EN links open pages in English.</p>' : ""}</div>`);
    }
    if (!alternatives(original).length) return page;
    return page.replace("</head>", references(original).map(([locale, href]) =>
      `<link rel="alternate" hreflang="${html(locale)}" href="${html(origin + href)}">`).join("\n") + "\n</head>");
  }

  function sitemap() {
    return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' +
      [...paths].filter(path => path !== "/404/").map(path => {
        const original = editions.get(path)?.sourcePath ?? path;
        const alternates = alternatives(original).length ? references(original).map(([locale, href]) =>
          `<xhtml:link rel="alternate" hreflang="${html(locale)}" href="${html(origin + href)}"/>`).join("") : "";
        return `<url><loc>${html(origin + path)}</loc>${alternates}</url>`;
      }).join("") + "</urlset>";
  }

  function coverage() {
    const originals = [...pages.keys()].filter(path => path !== "/404/");
    return {
      schemaVersion: 1,
      originalLocale: "en",
      originalRoutes: originals.length,
      approvedTranslatedRoutes: editions.size,
      completeTranslatedLocales: languageTargets.filter(target => target.locale !== "en" &&
        originals.every(path => alternatives(path).some(edition => edition.locale === target.locale))).map(target => target.locale),
      locales: languageTargets.map(target => ({
        locale: target.locale, name: target.name, dir: target.dir,
        courseCatalog: { status: target.catalogStatus, source: target.source, checked: target.checked },
        availablePages: target.locale === "en" ? originals.length : [...editions.values()].filter(edition => edition.locale === target.locale).length,
        totalPages: originals.length,
      })),
      routes: originals.map(path => ({
        sourcePath: path, sourceRevision: editionSource(source(path)).revision,
        editions: languageTargets.map(target => {
          const edition = alternatives(path).find(item => item.locale === target.locale);
          return { locale: target.locale, status: target.locale === "en" ? "original" : edition ? "reviewed" : "unavailable",
            route: target.locale === "en" ? path : edition?.route ?? null, original: path };
        }),
      })),
    };
  }
  return Object.freeze({ get paths() { return new Set(paths); }, render, source, sitemap, coverage,
    rss: category => renderRss(category, catalog.records) });
}

const editorialSite = createEditorialSite();
export const editorialPaths = editorialSite.paths;
export const renderEditorialPage = editorialSite.render;
export const renderEditorialSource = editorialSite.source;
export const renderEditorialSitemap = editorialSite.sitemap;
export const editorialCoverage = editorialSite.coverage;
