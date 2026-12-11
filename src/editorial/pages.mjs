import { approvedLaboratoryProjects } from "../publication-manifest.mjs";
import { heroLattice, latticeStudy } from "./studies.mjs";
import { publications, feedPaths, displayDate, kindLabel } from "./publications.mjs";
import { languageTargets, languageFor } from "./languages.mjs";
import { approvedEditions, editionSource, indexEditions, renderReviewedEdition, validateEditionSource } from "./editions.mjs";

const origin = "https://devonakins.com";
const name = "Devon Alan Akins";
const headline = "Business Operations & Technology Lead, Independent Software Developer";
const role = "Nonclinical Operations & Technology Lead";
const practice = "Nona Neuropsychology";
const discipline = "AI-Assisted Quantum Cybersecurity";
const email = "hello@devonakins.com";
const github = "https://github.com/devonalanakins";
const pdf = "/professional/devon-akins-resume.pdf";
const printPdf = "/professional/devon-akins-resume-print.pdf";
const migration = publications.find(record => record.id === "cryptographic-migration");
if (!migration) throw new Error("The existing study requires an approved publication record");
const notePath = migration.path;
const selected = ["merit", "knowledge", "devonakins"].map(slug => {
  const project = approvedLaboratoryProjects.find(entry => entry.slug === slug);
  if (!project) throw new Error("Selected project lacks publication approval: " + slug);
  return project;
});

const html = value => String(value).replace(/[&<>"']/g, char =>
  ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
const arrow = '<span aria-hidden="true">→</span>';
const link = (href, label) => `<a class="text-link" href="${html(href)}">${html(label)} ${arrow}</a>`;
const contact = `<a href="mailto:${email}">${email}</a>`;
const nav = [
  ["/research/", "Research"], ["/journal/", "Journal"], ["/library/", "Library"],
  ["/books/", "Books"], ["/engineering/", "Engineering"], ["/about/", "About"],
];
const mobileNav = [...nav, ["/professional/", "Professional"], ["/resume/", "Résumé"], ["/#contact", "Contact"]];
const utilityIcons = {
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
  languages: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c4 4 4 12 0 16-4-4-4-12 0-16Z"/>',
  appearance: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/>',
};
const utilityLink = (href, label, icon, path) =>
  `<a class="header-utility" href="${html(href)}" aria-label="${label}"${icon === "languages" ? " data-language-switch" : ""}${href === path ? ' aria-current="page"' : ""}>
    <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round">${utilityIcons[icon]}</svg></a>`;

function navigation(path) {
  const links = collection => collection.map(([href,label]) => `<a href="${href}"${path === href ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  return `<header class="site-header"><div class="frame header-inner">
    <a class="brand" href="/"><span class="monogram" aria-hidden="true">DAA</span><span class="brand-name">${name}</span></a>
    <nav class="main-nav desktop-nav" aria-label="Main navigation">${links(nav)}</nav>
    <div class="header-tools">
      ${utilityLink("/search/", "Search", "search", path)}
      ${utilityLink(path === "/languages/" ? path : "/languages/?from=" + encodeURIComponent(path), "Languages", "languages", path)}
      <span class="header-appearance" hidden>${utilityLink("#appearance", "Appearance settings", "appearance", path)}</span>
      <details class="mobile-menu"><summary aria-label="Menu"> <span aria-hidden="true">☰</span></summary>
        <nav class="main-nav mobile-nav" aria-label="Main navigation">${links(mobileNav)}</nav></details>
    </div>
  </div><span class="progress" aria-hidden="true"></span></header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="frame footer-inner">
    <a class="brand" href="/">${name}</a>
    <div class="footer-links"><a href="/resume/">Résumé</a><a href="/writing/">Writing</a><a href="/books/">Books</a><a href="/library/">Library</a><a href="/publications/">Publications</a><a href="/search/">Search</a><a href="${feedPaths.all}">RSS</a><a href="/#contact">Contact</a>
      <label class="appearance" id="appearance" hidden>Appearance <select aria-label="Appearance">
        <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
      </select></label>
    </div>
    <div class="footer-secondary"><a href="#top">Back to top <span aria-hidden="true">↑</span></a></div>
  </div></footer>`;
}

function intro(title, description, category = "") {
  return `<header class="detail-intro">${category ? `<p class="eyebrow">${html(category)}</p>` : ""}
    <h1>${html(title)}</h1><p class="lede">${html(description)}</p></header>`;
}

function portraitImage(sizes, priority = false) {
  return `<img src="/editorial/devon-editorial-likeness-768.webp"
    srcset="/editorial/devon-editorial-likeness-480.webp 480w, /editorial/devon-editorial-likeness-768.webp 768w, /editorial/devon-editorial-likeness-1101.webp 1101w"
    sizes="${html(sizes)}" alt="Editorial likeness of Devon Alan Akins wearing a dark jacket" width="768" height="960"
    decoding="async"${priority ? ' fetchpriority="high"' : ""}><figcaption>AI-generated editorial portrait</figcaption>`;
}

function hero() {
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-art" aria-hidden="true"><div class="hero-depth">${heroLattice()}</div></div>
    <div class="frame hero-copy">
      <div class="hero-intro">
      <p class="eyebrow hero-kicker">Independent publication &amp; portfolio</p>
      <h1 id="hero-title">${name}</h1>
      <p class="hero-role">${html(headline)}</p>
      <p class="hero-question">Exploring how mathematics and computation can help protect information in the quantum era.</p>
      <div class="actions"><a class="button primary" href="/research/">Explore the research ${arrow}</a><a class="button" href="/professional/">Professional work</a></div>
      <button class="orbit-toggle" type="button" data-hero-motion aria-pressed="false" hidden><span data-hero-play>Play lattice motion</span><span data-hero-stop hidden>Stop lattice motion</span></button>
      </div>
      <figure class="hero-portrait">${portraitImage("(max-width: 760px) min(67vw, 250px), (max-width: 1100px) 34vw, 406px", true)}</figure>
    </div>
  </section>`;
}

function home() {
  return `${hero()}
    <section class="frame directions" aria-label="Research and professional work">
      <article><h2>Research</h2><p>My independent research focuses on computational cryptography, especially post-quantum cryptography (PQC), with an emphasis on reproducible experiments and formal verification.</p>
        ${link("/research/", "Research program")}</article>
      <article><h2>Writing &amp; books</h2><p>Read public study notes, browse the library and follow manuscripts in development.</p>
        ${link("/journal/", "Open the journal")}</article>
      <article><h2>Engineering</h2><p>My engineering mission is accessible, secure, open-source software. Selected projects document review evidence, owner-controlled records and accessible publishing.</p>
        ${link("/engineering/", "Selected projects")}</article>
    </section>
    <section class="frame two-column close"><div><h2>Education and writing</h2></div><div><p>I plan to return to the University of Central Florida to strengthen my mathematical foundations. My long-term goal is to make mathematics, computing and scientific inquiry freely accessible through clear explanations, reproducible examples and educational writing.</p>${link("/writing/", "Writing and learning")}</div></section>
    <section class="study-band"><div class="frame two-column"><div><p class="eyebrow">${html(kindLabel(migration.kind))} · ${html(displayDate(migration.publishedAt))}</p>
      <h2>${html(migration.title)}</h2></div><div>
      <p>${html(migration.excerpt)}</p>
      <div class="inline-links">${link(notePath, "Read the study note")}${link("/journal/", "Browse the journal")}${link(feedPaths.all, "Journal RSS")}</div></div></div></section>
    <section class="frame two-column close"><div><p class="eyebrow">Author's study</p><h2>The Genius Idiot</h2></div><div><p>A manuscript in development, exploring judgment and the distance between understanding something and knowing how to live with it.</p>
      <div class="actions"><a class="button primary" href="/books/the-genius-idiot/">Explore the book ${arrow}</a><a class="button" href="/library/">Reading library</a></div></div></section>
    <section class="frame two-column close"><div><h2>Professional work</h2></div><div>
      <p>I support organizational systems, marketing and growth planning for CristyBreathe and IdeaFlow, alongside nonclinical operations and technology work at Nona Neuropsychology.</p>
      <div class="inline-links">${link("/professional/", "Business operations and technology")}${link("/resume/", "Résumé and downloads")}</div></div></section>
    <section class="frame two-column close" id="contact"><div><h2>Contact</h2></div>
      <div><p>Email ${contact} about software, research or writing. For appointments and referrals, use the practice’s own contact channels.</p>
      <p>${link(github, "GitHub profile")} · ${link("/about/", "About Devon")}</p>
      <p>Away from the desk, I write fiction, care for bonsai and follow motorsport engineering.</p></div>
    </section>`;
}

function research() {
  return `${intro(discipline, "An early-stage independent research direction at the intersection of computational cryptography, quantum information, and AI-assisted mathematical inquiry.")}
    ${latticeStudy()}
    <div class="reading-width">
      <section><h2>Research scope</h2><p>My primary focus is computational cryptography, especially post-quantum cryptography (PQC). I aim to understand the mathematical assumptions and computational limits that determine the confidentiality, integrity and authenticity of long-lived information. Quantum information theory and geometric models of computation are supporting areas of inquiry; AI is a tool for exploring and checking ideas, not evidence that a theorem or security claim is correct.</p></section>
      <section><h2>Study path</h2><ol><li>Number theory, discrete mathematics, abstract algebra, probability and proof-writing.</li>
        <li>Classical cryptographic primitives, their assumptions and their uses.</li><li>Quantum algorithms and the resources their implementations require.</li>
        <li>Post-quantum constructions and reproducible investigations of established methods using synthetic data.</li><li>Geometry of quantum computation, formal verification where appropriate, and independent review before proposing new mathematical structures.</li></ol></section>
    </div>
    <section class="reading-width"><h2>Public study notes</h2>${publicationList(publications.filter(record => record.category === "research"))}<p>${link("/publications/", "All publications")} · ${link(feedPaths.research, "Research RSS")}</p>
      <p>Earlier speculative physics work remains separate from this research program. New mathematical ideas must be tested against established results and reviewed independently; no new cryptographic construction or security guarantee is claimed.</p></section>`;
}

function migrationNote() {
  return `<article class="reading-width note" data-reader><p>${link("/research/", "Research program")}</p>
    ${intro(migration.title, migration.excerpt, kindLabel(migration.kind))}
    <p class="publication-meta">By ${html(name)} · <time datetime="${html(migration.publishedAt)}">${html(displayDate(migration.publishedAt))}</time> · ${link("/publications/", "Publication index")}</p>
    <details class="reader-settings"><summary>Reading preferences</summary>
      <p data-reader-nojs>The article is readable without scripts; adjustable reading preferences require JavaScript.</p>
      <div data-reader-controls hidden class="reader-controls">
        <div class="reader-field"><label for="reader-paper">Paper</label>
          <select id="reader-paper" data-reader-paper><option value="system">Follow website</option><option value="light">Light</option><option value="sepia">Sepia</option><option value="dark">Dark</option></select></div>
        <div class="reader-field"><label for="reader-size">Text size</label>
          <select id="reader-size" data-reader-size><option value="regular">Default</option><option value="large">Large</option><option value="largest">Extra large</option></select></div>
        <div class="reader-field"><label for="reader-width">Reading width</label>
          <select id="reader-width" data-reader-width><option value="regular">Comfortable</option><option value="narrow">Compact</option><option value="wide">Wide</option></select></div>
      </div></details>
    <nav class="reader-contents" aria-label="Article contents"><p class="eyebrow">In this note</p><ol>
      <li><a href="#security-lifetime">Start with what the system protects</a></li><li><a href="#primitives">Separate the primitives</a></li>
      <li><a href="#reproduce">What I want to reproduce</a></li><li><a href="#references">References</a></li></ol></nav>
    <section class="reader-body" id="security-lifetime"><h2>Start with what the system protects</h2>
      <p data-reader-paragraph id="retention-horizon">Someone who records an encrypted connection today could keep the ciphertext and revisit it if the key-establishment scheme later becomes practical to break. For information that must stay confidential for decades, the retention horizon is part of migration planning. Stored information protected by a symmetric key has a different exposure. For example, risk can reappear if a quantum-vulnerable public-key scheme wraps that key.</p></section>
    <section class="reader-body" id="primitives"><h2>Separate the primitives</h2>
      <p data-reader-paragraph id="quantum-assumptions">A sufficiently capable fault-tolerant quantum computer could use Shor’s algorithms against the factoring or discrete-logarithm assumptions underlying common RSA and elliptic-curve schemes. Physical resource estimates depend on hardware, error correction and operating assumptions. Symmetric encryption has a different security analysis.</p>
      <p data-reader-paragraph id="primitive-roles">NIST’s ML-KEM establishes shared secrets. ML-DSA and SLH-DSA are digital signature standards. Signatures help check origin and integrity, while applications normally use symmetric algorithms to encrypt bulk data. These roles belong in separate inventories before migration.</p></section>
    <section class="reader-body" id="reproduce"><h2>What I want to reproduce</h2>
      <p data-reader-paragraph id="reproduction-scope">My starting point is to map which algorithms appear in a synthetic record system, identify dependencies such as certificates and key wrapping, and document a repeatable test of existing implementations. The lattice drawing illustrates geometry. It gives no evidence about the security of a real scheme.</p>
      <p>${link("/research/#lattice", "Explore the lattice model")}</p></section>
    <section class="reader-body" id="references"><h2>References</h2><ul>
      <li>${link("https://csrc.nist.gov/pubs/ir/8547/final", "NIST IR 8547 · Transition to Post-Quantum Cryptography Standards")}</li>
      <li>${link("https://csrc.nist.gov/pubs/fips/203/final", "FIPS 203 · ML-KEM")}</li>
      <li>${link("https://csrc.nist.gov/pubs/fips/204/final", "FIPS 204 · ML-DSA")}</li>
      <li>${link("https://csrc.nist.gov/pubs/fips/205/final", "FIPS 205 · SLH-DSA")}</li>
      <li>${link("https://arxiv.org/abs/quant-ph/9508027", "Peter Shor · Quantum computation for factoring and discrete logarithms")}</li>
      <li>${link("https://doi.org/10.22331/q-2021-04-15-433", "Gidney and Ekerå · An example of conditional quantum resource estimation")}</li>
    </ul></section></article>`;
}

function professional() {
  return `${intro("Business operations and technology", "Organizational systems, practical internal tools and accessible software.")}
    <div class="professional-grid">
      <section><h2>CristyBreathe and IdeaFlow</h2><p>I support organizational systems, marketing and growth planning, develop CristyBreathe’s scheduling tools and design IdeaFlow workflows for meeting notes and follow-up.</p></section>
      <section><h2>Nona Neuropsychology</h2><p class="project-status">${html(role)} · 2026</p><p>I configured and tested the practice voicemail, documented administrative handoffs and translated practice needs into technical requirements.</p></section>
      <section><h2>Independent software development</h2><p class="project-status">Independent Software Developer &amp; Systems Designer · 2026–present</p><p>I develop accessible web applications and private workspaces with a focus on open-source architecture, data ownership and reproducible testing.</p></section>
    </div><section class="reading-width"><h2>Clinical responsibility and information privacy</h2><p>Licensed clinicians direct clinical care and are responsible for evaluations, interpretation and clinical decisions. My interest in long-lived information and secure software is independent research. Clinical and patient records stay outside portfolio demonstrations.</p>
    <div class="inline-links">${link("/resume/", "Read the updated résumé")}${link("/#contact", "Professional contact")}</div></section>`;
}

function engineering() {
  return `${intro("Engineering", "Accessible, secure, open-source software is my primary engineering mission. These selected projects document prior and current engineering work, not a claim of production readiness.")}
    <nav aria-label="Selected projects" class="inline-links project-index">${selected.map(project =>
      link("#" + (project.slug === "devonakins" ? "portfolio" : project.slug), project.title)).join("")}</nav>
    <div class="engineering-list">${selected.map(project => {
      const label = project.slug === "devonakins" ? "portfolio" : project.slug;
      const source = project.url ? link(project.url, "Public source repository") : "";
      const evidence = project.publication.sourceLinkApproved && project.evidencePath &&
        /^\/(?:tree\/main\/tests|pull\/\d+|actions\/runs\/\d+)$/.test(project.evidencePath)
        ? link(project.url + project.evidencePath, project.evidenceLabel) : "";
      return `<article id="${label}"><div><h2>${html(project.title)}</h2><p class="project-status">${html(project.status)}</p></div>
        <div><p>${html(project.summary)}</p><p>${html(project.detail)}</p><p>${html(project.boundary)}</p>
        <div class="actions">${source}${evidence}</div></div></article>`;
    }).join("")}</div>`;
}

function publicationList(records, { directory = false } = {}) {
  if (!records.length) return '<p class="project-status">No public entries in this collection yet.</p>';
  return `<div class="publication-list">${records.map(record =>
    `<article class="publication-card"${directory ? ` data-search-entry data-category="${html(record.category)}"` : ""}><p class="eyebrow">${html(kindLabel(record.kind))}</p>
    <h3>${link(record.path, record.title)}</h3>
    <p class="publication-meta"><time datetime="${html(record.publishedAt)}">${html(displayDate(record.publishedAt))}</time>${record.revisedAt ? ` · Revised <time datetime="${html(record.revisedAt)}">${html(displayDate(record.revisedAt))}</time>` : ""}</p>
    <p>${html(record.excerpt)}</p></article>`).join("")}</div>`;
}

function directoryControls(id, label, example, categories = []) {
  return `<div class="search-controls" data-search-controls hidden>
    <div class="search-fields"><div><label for="${id}">${label}</label>
      <input id="${id}" data-search-query type="search" maxlength="120" autocomplete="off" spellcheck="false" placeholder="${example}"></div>
    ${categories.length ? `<div><label for="${id}-category">Category</label>
      <select id="${id}-category" data-search-category><option value="">All categories</option>
      ${categories.map(([key, value]) => `<option value="${key}">${value}</option>`).join("")}</select></div>` : ""}
    <button type="button" class="filter-reset" data-search-clear>Clear</button></div>
    <p role="status" data-search-count class="project-status"><span data-search-label>Results</span>: <span data-search-total></span></p></div>`;
}

function journal() {
  return `${intro("Journal", "An independent collection of research notes, writing and educational work.", "Public reading room")}
    <section class="reading-width" data-search-directory><h2>Latest writing</h2>
      ${directoryControls("journal-query", "Search journal entries", "Try quantum or migration", [["research", "Research"], ["journal", "Essays and writing"]])}
      ${publicationList(publications, { directory: true })}
      <p data-search-empty hidden>No journal entries match these filters.</p></section>
    <section class="reading-width"><h2>Follow the publication</h2><p>Subscribe through your preferred RSS reader. No account is required.</p>
      <div class="actions"><a class="button primary" href="${feedPaths.all}">RSS feed ${arrow}</a><a class="button" href="/publications/">Publication index</a><a class="button" href="/books/">Books and manuscripts</a><a class="button" href="/library/">Reading library</a></div></section>`;
}

function publicationIndex() {
  return `${intro("Publications", "Browse public work by its actual publication type. Study notes are independent educational writing, not peer-reviewed papers.", "Public index")}
    <section class="reading-width"><h2>Research</h2>${publicationList(publications.filter(record => record.category === "research"))}
      <p>${link(feedPaths.research, "Research RSS")}</p></section>
    <section class="reading-width"><h2>Essays and other writing</h2>${publicationList(publications.filter(record => record.category === "journal"))}
      <p>${link(feedPaths.all, "All publications RSS")}</p></section>`;
}

function bookConcept() {
  return '<div class="book-stage" aria-hidden="true"><div class="book-volume"><span>DEVON ALAN AKINS</span><strong>The Genius Idiot</strong><span>MANUSCRIPT</span></div></div>';
}

function books() {
  return `${intro("Books", "Original writing and manuscripts in development.", "Author's study")}
    <section class="book-feature">${bookConcept()}
      <div class="book-copy"><p class="eyebrow">In development</p><h2>The Genius Idiot</h2><p>A book about judgment and the distance between understanding something and knowing how to live with it.</p>
      <p class="project-status">Typographic study · not the final cover</p>${link("/books/the-genius-idiot/", "About the manuscript")}</div></section>
    <section class="reading-width"><h2>Other writing</h2><p><em>Trans Cosmic</em> is speculative fiction in development.</p><p>${link("/journal/", "Read public writing")}</p></section>`;
}

function geniusIdiot() {
  return `${intro("The Genius Idiot", "A manuscript about judgment and the distance between understanding something and knowing how to live with it.", "Book · in development")}
    <section class="book-feature">${bookConcept()}
      <div class="book-copy"><p class="eyebrow">Devon Alan Akins</p><h2>Publication status</h2>
      <p>The manuscript is in development. No release date, excerpt, or purchase link has been announced here.</p>
      <p class="project-status">Typographic cover concept</p>
      <div class="inline-links">${link("/books/", "Back to books")}${link("/journal/", "Public writing")}${link(feedPaths.all, "Subscribe to published updates")}</div></div></section>`;
}

function library() {
  return `${intro("Library", "A space for reading, references and the connections between ideas.", "Reading room")}
    <section class="library-stage"><div class="library-shelves" aria-hidden="true"><span></span><span></span><span></span></div>
    <div><h2>Reading collection</h2><p>No reviewed public reading entries have been released yet.</p>
    <p>Reading records will appear here after their titles, editions and order have been confirmed.</p>
    <p>${link("/publications/", "Explore the public catalog")}</p></div></section>
    <section class="reading-width"><h2>Explore public study notes</h2>${publicationList(publications)}
    <p>${link("/journal/", "Journal")} · ${link("/books/", "Books")}</p></section>`;
}

function searchPage(editions) {
  // This directory is built exclusively from the existing public renderer map.
  // Do not index drafts, private routes, repository data, or live activity.
  const category = path => path.startsWith("/research/") ? "research" :
    /^\/(?:books|writing|journal|publications|library)\//.test(path) ? "writing" :
    /^\/(?:professional|engineering|about|resume)\//.test(path) ? "work" : "site";
  const records = [...pages].filter(([path]) => path !== "/404/" && path !== "/search/")
    .map(([path, [title, description]]) => ({ path, title, description, type: category(path), locale: "en" }));
  for (const edition of editions.values()) records.push({
    path: edition.route, title: edition.title, description: edition.description,
    type: category(edition.sourcePath), locale: edition.locale,
  });
  return `${intro("Search", "Find public pages, research notes and books. Queries stay in this browser.", "Explore the publication")}
    <section class="reading-width" data-search-directory>
      ${directoryControls("site-query", "Search public titles and descriptions", "Try cryptography, books or engineering", [["research", "Research"], ["writing", "Writing and reading"], ["work", "Professional and engineering"], ["site", "Site information"]])}
      <h2>Public directory</h2><div class="publication-list">${records.map(({path, title, description, type, locale}) =>
        `<article class="publication-card" data-search-entry data-category="${type}" lang="${html(locale)}" dir="auto" translate="no"><h3>${link(path, title)}</h3><p>${html(description)}</p></article>`).join("")}</div>
      <p data-search-empty hidden>No matching public pages. Try another search term.</p></section>`;
}

function languagesPage(editions) {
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

function writing() {
  return `${intro("Writing", "Freely accessible technical education, research notes and creative manuscripts.")}
    <div class="reading-width">
      <section><h2>Available to read</h2><p>${link("/journal/", "Browse the journal")} · ${link("/publications/", "Publication index")} · ${link(feedPaths.all, "RSS")}</p>${publicationList(publications)}</section>
      <section><h2>Educational mission</h2><p>I want to share what I learn through worked mathematical examples, reproducible code, honest accounts of failed experiments and accessible explanations. Future papers and educational books will distinguish established results from original hypotheses.</p></section>
      <section><h2>Manuscripts in progress</h2><p>${link("/books/", "Author’s study")}</p><p><em>The Genius Idiot</em> explores judgment and the distance between understanding something and knowing how to live with it. <em>Trans Cosmic</em> is speculative fiction in development.</p></section>
    </div>`;
}

function about() {
  return `<article class="about"><div>${intro("About Devon", "I’m an independent researcher, software developer, writer and father.")}
    <div class="reading-width">
      <p>My professional work spans business operations and technology for CristyBreathe and IdeaFlow, nonclinical operations and technology at Nona Neuropsychology, and independent software development. My independent research direction is AI-assisted quantum cybersecurity, with computational cryptography as its mathematical foundation. I develop accessible software and write about mathematics, science and technology.</p>
      <p>I earned an Associate of Arts from Valencia College in 2021 and pursued undergraduate mathematics coursework at the University of Arkansas and physics coursework at the University of Central Florida. My academic background also includes undergraduate biophysics research on neural systems and criticality at the University of Arkansas, mathematics tutoring through Superprof, and founding and leading The Bat Signal, a student organization for peer learning in mathematics and science. I plan to return to UCF to deepen my mathematical training and contribute freely accessible educational resources as I learn.</p>
      <p>Away from work I enjoy Formula One for the engineering, tending bonsai, playing chess and making things. ANEVUM is my family creative studio and original fiction universe.</p>
      <p>${link("/resume/", "Résumé")} · ${link("/#contact", "Contact")}</p>
    </div></div><figure>${portraitImage("(max-width: 760px) min(80vw, 360px), 340px")}</figure></article>`;
}

export const resume = {
  profile: "Operations and technology lead with experience setting up practice workflows, designing internal tools, and developing accessible web applications. Background in mathematics, physics, and undergraduate biophysics research.",
  experience: [
    ["Business Operations & Technology", "CristyBreathe and IdeaFlow", "Support organizational systems, marketing, and growth planning. Develop CristyBreathe’s scheduling tools and design IdeaFlow workflows for meeting notes and follow-up."],
    [role + ", " + practice, "2026", "Configured and tested practice voicemail, documented administrative handoffs, and translated practice needs into technical requirements."],
    ["Independent Software Developer & Systems Designer", "2026–present", "Develop accessible web applications and private workspaces with a focus on open-source architecture, data ownership, and reproducible testing."],
  ],
  research: [
    "Independent research — Study computational cryptography and post-quantum information security, with an emphasis on reproducible experiments and formal verification.",
    "University of Arkansas — Undergraduate Research Assistant, Biophysics (2022–2023). Supported literature review, model investigation and documentation in neural systems and criticality.",
    "Superprof — Independent Mathematics Tutor (from 2022). Individualized instruction in algebra, calculus and statistics; guided problem-solving and conceptual development.",
    "The Bat Signal — Founder & President (2022–2023). Led a student organization for peer learning in mathematics and science.",
  ],
  engineering: [
    ["knowledge", "DevonStation Knowledge", "Develop a self-hosted records platform with encryption, revision history, and backups."],
    ["merit", "Merit", "Develop an open-source Node.js toolkit that ties review evidence to Git revisions."],
    [null, "ANEVUM", "Founded a family creative studio for fiction, worldbuilding, and interactive projects."],
  ],
  education: [
    "Valencia College — Associate of Arts, General Studies (2021).",
    "University of Arkansas — Undergraduate mathematics coursework (2023–2024).",
    "University of Central Florida — Undergraduate physics coursework (2025–2026).",
    "Former Florida EMT — Training completed 2018; credential expired 2022.",
  ],
  capabilities: "Python · TypeScript · JavaScript · React · Node.js · SQL · SQLite · Git · GitHub · Cloudflare Workers",
};

function résumé() {
  return `<article class="reading-width resume">${intro(name, headline, "Résumé · December 10, 2026")}
    <p>Independent software developer · Computational cryptography research</p>
    <p>Central Florida · ${contact} · <a href="${github}">GitHub</a></p>
    <div class="resume-download"><div class="actions">
      <a class="button primary" href="${pdf}" download="Devon_Akins_Resume_Application.pdf">Download application résumé (PDF) — earlier edition</a>
      <a class="button" href="${printPdf}" download="Devon_Akins_Resume_Print.pdf">Download print edition (PDF) — earlier edition</a>
    </div><p class="project-status">The profile below reflects the December 10 update. The two downloadable PDFs are previous editions and have not yet been synchronized with this revision.</p></div>
    <section><h2>Professional profile</h2><p>${html(resume.profile)}</p></section>
    <section><h2>Professional experience</h2>${resume.experience.map(([title,organization,description]) =>
      `<h3>${html(title)}</h3><p class="project-status">${html(organization)}</p><p>${html(description)}</p>`).join("")}</section>
    <section><h2>Research &amp; academic experience</h2><ul>${resume.research.map(item => `<li>${html(item)}</li>`).join("")}</ul></section>
    <section><h2>Selected projects</h2><ul>${resume.engineering.map(([slug,title,description]) =>
      `<li>${slug ? link("/engineering/#" + slug, title) : html(title)} · ${html(description)}</li>`).join("")}</ul></section>
    <section><h2>Education &amp; technical foundation</h2><ul>${resume.education.map(item => `<li>${html(item)}</li>`).join("")}</ul></section>
    <section><h2>Technical capabilities</h2><p>${html(resume.capabilities)}</p></section>
  </article>`;
}

const pages = new Map([
  ["/", ["Portfolio", "Devon Alan Akins: business operations and technology, independent software development, computational and post-quantum cryptography research, writing and free education.", home]],
  ["/research/", [discipline, "Early-stage independent research in computational cryptography, post-quantum security, quantum information and AI-assisted inquiry.", research]],
  [notePath, [migration.title, migration.excerpt, migrationNote]],
  ["/journal/", ["Journal", "Public research notes, writing and educational work.", journal]],
  ["/publications/", ["Publications", "Public writing indexed by its publication type.", publicationIndex]],
  ["/professional/", ["Professional", "Business operations and technology for CristyBreathe and IdeaFlow, nonclinical work at Nona Neuropsychology, and independent software development.", professional]],
  ["/engineering/", ["Engineering", "Public software projects and engineering evidence from Devon Alan Akins.", engineering]],
  ["/writing/", ["Writing", "Freely accessible study notes, educational goals and manuscripts in development.", writing]],
  ["/books/", ["Books", "Original books and manuscripts in development.", books]],
  ["/books/the-genius-idiot/", ["The Genius Idiot", "A manuscript in development about judgment and understanding.", geniusIdiot]],
  ["/library/", ["Library", "Reading collection and public study notes.", library]],
  ["/search/", ["Search", "Find public pages, research notes and books.", searchPage]],
  ["/languages/", ["Languages", "Find the original and reviewed language editions.", languagesPage]],
  ["/about/", ["About", "Devon Alan Akins’s background, research, engineering and personal interests.", about]],
  ["/resume/", ["Résumé", "Professional experience, engineering work, education and training.", résumé]],
  ["/404/", ["Page not found", "The requested page could not be found.", () => `${intro("Page not found", "This address no longer opens a portfolio page.")}<div class="inline-links">${link("/", "Return to the portfolio")}${link("/search/", "Search the publication")}</div>`]],
]);

for (const record of publications) {
  if (!pages.has(record.path)) throw new Error("Approved publication has no public renderer: " + record.id);
}
function renderOriginalPage(path, review, editions) {
  if (!pages.has(path)) throw new RangeError("Unknown editorial source route: " + path);
  const [title, description, render] = pages.get(path);
  const fullTitle = title + " · " + name;
  return `<!doctype html>
<html lang="en" id="top">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${html(fullTitle)}</title><meta name="description" content="${html(description)}">
${review || path === "/404/" ? '<meta name="robots" content="noindex,nofollow">' : ""}
${path === "/404/" ? "" : `<link rel="canonical" href="${origin + path}">
<meta property="og:type" content="website"><meta property="og:title" content="${html(fullTitle)}"><meta property="og:description" content="${html(description)}">
<meta property="og:url" content="${origin + path}"><meta property="og:image" content="${origin}/editorial/social-card.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Devon Alan Akins · Research, writing and software">
<meta name="twitter:card" content="summary_large_image">`}
${path === "/404/" ? "" : `<link rel="alternate" type="application/rss+xml" title="${html(name)} — Journal" href="${feedPaths.all}"><link rel="alternate" type="application/rss+xml" title="${html(name)} — Research" href="${feedPaths.research}">`}
<link rel="icon" href="/editorial/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/editorial/apple-touch-icon.png"><link rel="manifest" href="/editorial/manifest.webmanifest">
<link rel="preload" as="font" type="font/woff2" href="/editorial/source-serif-4.woff2" crossorigin>
<script src="/editorial/appearance.js"></script><link rel="stylesheet" href="/src/editorial/style.css">
<script type="module" src="/src/editorial/browser.js"></script>
${path === "/research/" ? '<script type="module" src="/src/editorial/interactive.js"></script>' : ""}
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
  if (!pages.has(path) || path === "/404/" || !Array.isArray(plans))
    throw new Error("Invalid editorial source plan");
  const planned = new Map();
  const text = (value, limit) => typeof value === "string" && value.trim() === value &&
    value.length > 0 && value.length <= limit && value.isWellFormed() &&
    !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(value);
  for (const plan of plans) {
    if (!plan || Object.getPrototypeOf(plan) !== Object.prototype ||
        Object.keys(plan).sort().join(",") !== "description,locale,sourcePath,title" ||
        !languageFor(plan.locale) || plan.locale === "en" || !pages.has(plan.sourcePath) || plan.sourcePath === "/404/" ||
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
export function createEditorialSite(records = approvedEditions) {
  const editions = new Map([...indexEditions(records, pages)].sort(([a], [b]) => a.localeCompare(b, "en")));
  const source = path => renderOriginalPage(path, false, editions);
  for (const edition of editions.values()) validateEditionSource(source(edition.sourcePath), edition);
  const paths = new Set([...pages.keys(), ...editions.keys()]);
  const alternatives = original => [...editions.values()].filter(item => item.sourcePath === original);
  const references = original => [["en", original], ["x-default", original],
    ...alternatives(original).map(item => [item.locale, item.route])];

  function render(path, { review = false } = {}) {
    const edition = editions.get(path);
    const original = edition?.sourcePath ?? path;
    let page = renderOriginalPage(original, review, editions);
    if (edition) {
      page = renderReviewedEdition(page, edition, editions, pages)
        .replace(`property="og:url" content="${origin + original}"`, `property="og:url" content="${origin + path}"`)
        .replace(`rel="canonical" href="${origin + original}"`, `rel="canonical" href="${origin + path}"`);
      if (edition.parallelLabel && original === notePath) {
        page = page.replace('class="reading-width note" data-reader', 'class="reading-width note" data-reader data-parallel')
          .replace('<nav class="reader-contents"', `<label class="parallel-control" data-parallel-control hidden>
            <input type="checkbox" data-parallel-toggle checked> ${html(edition.parallelLabel)}</label><nav class="reader-contents"`);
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
  return Object.freeze({ get paths() { return new Set(paths); }, render, source, sitemap, coverage });
}

const editorialSite = createEditorialSite();
export const editorialPaths = editorialSite.paths;
export const renderEditorialPage = editorialSite.render;
export const renderEditorialSource = editorialSite.source;
export const renderEditorialSitemap = editorialSite.sitemap;
export const editorialCoverage = editorialSite.coverage;
