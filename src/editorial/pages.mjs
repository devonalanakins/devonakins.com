import { approvedLaboratoryProjects } from "../publication-manifest.mjs";
import { heroLattice, latticeStudy } from "./studies.mjs";
import { publications, feedPaths, displayDate, kindLabel } from "./publications.mjs";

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
  ["/research/", "Research"], ["/professional/", "Professional"], ["/engineering/", "Engineering"],
  ["/journal/", "Journal"], ["/about/", "About"], ["/search/", "Search"],
];

function navigation(path) {
  const links = nav.map(([href,label]) => `<a href="${href}"${path === href ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  return `<header class="site-header"><div class="frame header-inner">
    <a class="brand" href="/"><span class="monogram" aria-hidden="true">DAA</span><span class="brand-name">${name}</span></a>
    <nav class="main-nav desktop-nav" aria-label="Main navigation">${links}</nav>
    <details class="mobile-menu"><summary>Menu <span aria-hidden="true">☰</span></summary>
      <nav class="main-nav mobile-nav" aria-label="Main navigation">${links}</nav></details>
  </div><span class="progress" aria-hidden="true"></span></header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="frame footer-inner">
    <a class="brand" href="/">${name}</a>
    <div class="footer-links"><a href="/resume/">Résumé</a><a href="/writing/">Writing</a><a href="/books/">Books</a><a href="/library/">Library</a><a href="/publications/">Publications</a><a href="/search/">Search</a><a href="${feedPaths.all}">RSS</a><a href="/#contact">Contact</a>
      <label class="appearance" hidden>Appearance <select aria-label="Appearance">
        <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
      </select></label>
    </div>
    <div class="footer-secondary"><a href="/christmas/">Christmas ’93 Arcade</a><a href="#top">Back to top <span aria-hidden="true">↑</span></a></div>
  </div></footer>`;
}

function intro(title, description, category = "") {
  return `<header class="detail-intro">${category ? `<p class="eyebrow">${html(category)}</p>` : ""}
    <h1>${html(title)}</h1><p class="lede">${html(description)}</p></header>`;
}

function portraitImage(sizes, priority = false) {
  return `<img src="/editorial/devon-portrait-576.avif" srcset="/editorial/devon-portrait-576.avif 576w, /editorial/devon-portrait-1152.avif 1152w"
    sizes="${html(sizes)}" alt="Devon Alan Akins wearing a green hoodie and black cap" width="576" height="768" decoding="async"${priority ? ' fetchpriority="high"' : ""}>`;
}

function hero() {
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-art" aria-hidden="true"><div class="hero-depth">${heroLattice()}</div></div>
    <div class="frame hero-copy">
      <div class="hero-intro">
      <h1 id="hero-title">${name}</h1>
      <p class="hero-role">${html(headline)}</p>
      <p class="hero-question">Exploring how mathematics and computation can help protect information in the quantum era.</p>
      <p class="hero-summary">I work on business operations, organizational systems and accessible open-source software. My independent research focuses on computational cryptography, especially post-quantum cryptography (PQC), with an emphasis on reproducible experiments and formal verification.</p>
      <div class="actions"><a class="button primary" href="/research/">Explore the research ${arrow}</a><a class="button" href="/professional/">Professional work</a></div>
      </div>
      <figure class="hero-portrait">${portraitImage("(max-width: 760px) 168px, (max-width: 1100px) 30vw, 380px", true)}</figure>
    </div>
  </section>`;
}

function home() {
  return `${hero()}
    <section class="frame directions" aria-label="Research and professional work">
      <article><h2>Research</h2><p>How can cryptography, quantum computation, geometry and AI-assisted mathematical inquiry help us understand and protect long-lived information?</p>
        ${link("/research/", "Research program")}</article>
      <article><h2>Professional</h2><p>I support organizational systems, marketing and growth planning for CristyBreathe and IdeaFlow, alongside nonclinical operations and technology work at Nona Neuropsychology.</p>
        ${link("/professional/", "Business operations and technology")}</article>
      <article><h2>Engineering</h2><p>My engineering mission is accessible, secure, open-source software. Selected projects document review evidence, owner-controlled records and accessible publishing.</p>
        ${link("/engineering/", "Selected projects")}</article>
    </section>
    <section class="frame two-column close"><div><h2>Education and writing</h2></div><div><p>I plan to return to the University of Central Florida to strengthen my mathematical foundations. My long-term goal is to make mathematics, computing and scientific inquiry freely accessible through clear explanations, reproducible examples and educational writing.</p>${link("/writing/", "Writing and learning")}</div></section>
    <section class="study-band"><div class="frame two-column"><div><p class="eyebrow">${html(kindLabel(migration.kind))} · ${html(displayDate(migration.publishedAt))}</p>
      <h2>${html(migration.title)}</h2></div><div>
      <p>${html(migration.excerpt)}</p>
      ${link(notePath, "Read the study note")}<br>${link("/journal/", "Browse the journal")}</div></div></section>
    <section class="frame two-column close"><div><p class="eyebrow">Author's study</p><h2>The Genius Idiot</h2></div><div><p>A manuscript in development, exploring judgment and the distance between understanding something and knowing how to live with it.</p>
      <div class="actions"><a class="button primary" href="/books/the-genius-idiot/">Explore the book ${arrow}</a><a class="button" href="/library/">Reading library</a></div></div></section>
    <section class="frame two-column close" id="contact"><div><h2>Contact</h2></div>
      <div><p>Email ${contact} about software, research or writing. For appointments and referrals, use the practice’s own contact channels.</p>
      <p>${link(github, "GitHub profile")} · ${link("/about/", "About Devon")}</p>
      <p>Away from the desk, I write fiction, care for bonsai and follow motorsport engineering.</p></div>
    </section>`;
}

function research() {
  return `${intro(discipline, "An early-stage independent research direction at the intersection of computational cryptography, quantum information, and AI-assisted mathematical inquiry.")}
    <div class="reading-width">
      <section><h2>Research scope</h2><p>My primary focus is computational cryptography, especially post-quantum cryptography (PQC). I aim to understand the mathematical assumptions and computational limits that determine the confidentiality, integrity and authenticity of long-lived information. Quantum information theory and geometric models of computation are supporting areas of inquiry; AI is a tool for exploring and checking ideas, not evidence that a theorem or security claim is correct.</p></section>
      <section><h2>Study path</h2><ol><li>Number theory, discrete mathematics, abstract algebra, probability and proof-writing.</li>
        <li>Classical cryptographic primitives, their assumptions and their uses.</li><li>Quantum algorithms and the resources their implementations require.</li>
        <li>Post-quantum constructions and reproducible investigations of established methods using synthetic data.</li><li>Geometry of quantum computation, formal verification where appropriate, and independent review before proposing new mathematical structures.</li></ol></section>
    </div>
    ${latticeStudy()}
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
        <label>Paper <select data-reader-paper><option value="system">Follow website</option><option value="light">Light</option><option value="sepia">Sepia</option><option value="dark">Dark</option></select></label>
        <label>Text size <select data-reader-size><option value="regular">Default</option><option value="large">Large</option><option value="largest">Extra large</option></select></label>
        <label>Reading width <select data-reader-width><option value="regular">Comfortable</option><option value="narrow">Compact</option><option value="wide">Wide</option></select></label>
      </div></details>
    <nav class="reader-contents" aria-label="Article contents"><p class="eyebrow">In this note</p><ol>
      <li><a href="#security-lifetime">Start with what the system protects</a></li><li><a href="#primitives">Separate the primitives</a></li>
      <li><a href="#reproduce">What I want to reproduce</a></li><li><a href="#references">References</a></li></ol></nav>
    <section class="reader-body" id="security-lifetime"><h2>Start with what the system protects</h2>
      <p>Someone who records an encrypted connection today could keep the ciphertext and revisit it if the key-establishment scheme later becomes practical to break. For information that must stay confidential for decades, the retention horizon is part of migration planning. Stored information protected by a symmetric key has a different exposure. For example, risk can reappear if a quantum-vulnerable public-key scheme wraps that key.</p></section>
    <section class="reader-body" id="primitives"><h2>Separate the primitives</h2>
      <p>A sufficiently capable fault-tolerant quantum computer could use Shor’s algorithms against the factoring or discrete-logarithm assumptions underlying common RSA and elliptic-curve schemes. Physical resource estimates depend on hardware, error correction and operating assumptions. Symmetric encryption has a different security analysis.</p>
      <p>NIST’s ML-KEM establishes shared secrets. ML-DSA and SLH-DSA are digital signature standards. Signatures help check origin and integrity, while applications normally use symmetric algorithms to encrypt bulk data. These roles belong in separate inventories before migration.</p></section>
    <section class="reader-body" id="reproduce"><h2>What I want to reproduce</h2>
      <p>My starting point is to map which algorithms appear in a synthetic record system, identify dependencies such as certificates and key wrapping, and document a repeatable test of existing implementations. The lattice drawing illustrates geometry. It gives no evidence about the security of a real scheme.</p>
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
    <div class="reading-width">
      <section><h2>CristyBreathe and IdeaFlow</h2><p>I support organizational systems, marketing and growth planning, develop CristyBreathe’s scheduling tools and design IdeaFlow workflows for meeting notes and follow-up.</p></section>
      <section><h2>Nona Neuropsychology</h2><p class="project-status">${html(role)} · 2026</p><p>I configured and tested the practice voicemail, documented administrative handoffs and translated practice needs into technical requirements.</p></section>
      <section><h2>Independent software development</h2><p class="project-status">Independent Software Developer &amp; Systems Designer · 2026–present</p><p>I develop accessible web applications and private workspaces with a focus on open-source architecture, data ownership and reproducible testing.</p></section>
      <section><h2>Clinical responsibility and information privacy</h2><p>Licensed clinicians direct clinical care and are responsible for evaluations, interpretation and clinical decisions. My interest in long-lived information and secure software is independent research. Clinical and patient records stay outside portfolio demonstrations.</p></section>
      <p>${link("/resume/", "Read the updated résumé")} · ${link("/#contact", "Professional contact")}</p>
    </div>`;
}

function engineering() {
  return `${intro("Engineering", "Accessible, secure, open-source software is my primary engineering mission. These selected projects document prior and current engineering work, not a claim of production readiness.")}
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

function publicationList(records) {
  if (!records.length) return '<p class="project-status">No public entries in this collection yet.</p>';
  return `<div class="publication-list">${records.map(record =>
    `<article class="publication-card"><p class="eyebrow">${html(kindLabel(record.kind))}</p>
    <h3>${link(record.path, record.title)}</h3>
    <p class="publication-meta"><time datetime="${html(record.publishedAt)}">${html(displayDate(record.publishedAt))}</time>${record.revisedAt ? ` · Revised <time datetime="${html(record.revisedAt)}">${html(displayDate(record.revisedAt))}</time>` : ""}</p>
    <p>${html(record.excerpt)}</p></article>`).join("")}</div>`;
}

function journal() {
  return `${intro("Journal", "An independent collection of research notes, writing and educational work.", "Public reading room")}
    <section class="reading-width"><h2>Latest writing</h2>${publicationList(publications)}</section>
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

function books() {
  return `${intro("Books", "Original writing and manuscripts in development.", "Author's study")}
    <section class="book-feature"><div class="book-stage" aria-hidden="true"><div class="book-volume"><span>DEVON ALAN AKINS</span><strong>The Genius Idiot</strong><span>MANUSCRIPT</span></div></div>
      <div class="book-copy"><p class="eyebrow">In development</p><h2>The Genius Idiot</h2><p>A book about judgment and the distance between understanding something and knowing how to live with it.</p>
      <p class="project-status">Typographic study · not the final cover</p>${link("/books/the-genius-idiot/", "About the manuscript")}</div></section>
    <section class="reading-width"><h2>Other writing</h2><p><em>Trans Cosmic</em> is speculative fiction in development.</p><p>${link("/journal/", "Read public writing")}</p></section>`;
}

function geniusIdiot() {
  return `${intro("The Genius Idiot", "A manuscript about judgment and the distance between understanding something and knowing how to live with it.", "Book · in development")}
    <section class="reading-width"><h2>Publication status</h2><p>The manuscript is in development. No release date, excerpt, or purchase link has been announced here.</p>
    <p>${link("/books/", "Back to books")} · ${link("/journal/", "Public writing")} · ${link(feedPaths.all, "Subscribe to published updates")}</p></section>`;
}

function library() {
  return `${intro("Library", "A space for reading, references and the connections between ideas.", "Reading room")}
    <section class="reading-width"><h2>Reading collection</h2><p>No reviewed public reading entries have been released yet.</p>
    <p>Reading records will appear here after their titles, editions and order have been confirmed.</p></section>
    <section class="reading-width"><h2>Explore public study notes</h2>${publicationList(publications)}
    <p>${link("/journal/", "Journal")} · ${link("/books/", "Books")}</p></section>`;
}

function searchPage() {
  // This directory is built exclusively from the existing public renderer map.
  // Do not index drafts, private routes, repository data, or live activity.
  const records = [...pages].filter(([path]) => path !== "/404/" && path !== "/search/");
  return `${intro("Search", "Find public pages, research notes and books. Queries stay in this browser.", "Explore the publication")}
    <section class="reading-width" data-search-directory>
      <div class="search-controls" data-search-controls hidden><label for="site-query">Search public titles and descriptions</label>
      <input id="site-query" type="search" maxlength="120" autocomplete="off" spellcheck="false" placeholder="Try cryptography, books or engineering">
      <p role="status" data-search-count class="project-status"></p></div>
      <h2>Public directory</h2><div class="publication-list">${records.map(([path, [title, description]]) =>
        `<article class="publication-card" data-search-entry><h3>${link(path, title)}</h3><p>${html(description)}</p></article>`).join("")}</div>
      <p data-search-empty hidden>No matching public pages. Try another search term.</p></section>`;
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
  ["/about/", ["About", "Devon Alan Akins’s background, research, engineering and personal interests.", about]],
  ["/resume/", ["Résumé", "Professional experience, engineering work, education and training.", résumé]],
  ["/404/", ["Page not found", "The requested page could not be found.", () => `${intro("Page not found", "This address no longer opens a portfolio page.")}<p>${link("/", "Return to the portfolio")}</p>`]],
]);

for (const record of publications) {
  if (!pages.has(record.path)) throw new Error("Approved publication has no public renderer: " + record.id);
}
export const editorialPaths = new Set(pages.keys());

export function renderEditorialPage(path, { review = false } = {}) {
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
<meta name="twitter:card" content="summary_large_image">`}
${path === "/404/" ? "" : `<link rel="alternate" type="application/rss+xml" title="${html(name)} — Journal" href="${feedPaths.all}"><link rel="alternate" type="application/rss+xml" title="${html(name)} — Research" href="${feedPaths.research}">`}
<link rel="icon" href="/editorial/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/editorial/apple-touch-icon.png"><link rel="manifest" href="/editorial/manifest.webmanifest">
<link rel="preload" as="font" type="font/woff2" href="/editorial/source-serif-4.woff2" crossorigin>
<script src="/editorial/appearance.js"></script><link rel="stylesheet" href="/src/editorial/style.css">
<script type="module" src="/src/editorial/browser.js"></script>
${path === "/research/" ? '<script type="module" src="/src/editorial/interactive.js"></script>' : ""}
</head>
<body><a class="skip" href="#main-content">Skip to content</a>${navigation(path)}
<main id="main-content" tabindex="-1">${path === "/" ? render() : `<div class="frame detail-content">${render()}</div>`}</main>
${footer()}</body></html>`;
}
