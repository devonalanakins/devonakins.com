import { approvedLaboratoryProjects } from "../publication-manifest.mjs";
import { heroLattice, latticeStudy } from "./studies.mjs";

const origin = "https://devonakins.com";
const name = "Devon Alan Akins";
const role = "Nonclinical Operations & Technology Lead";
const practice = "Nona Neuropsychology";
const discipline = "Computational Cryptography & Post-Quantum Information Security";
const email = "hello@devonakins.com";
const github = "https://github.com/devonalanakins";
const pdf = "/professional/devon-akins-resume.pdf";
const notePath = "/research/cryptographic-migration/";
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
  ["/writing/", "Writing"], ["/about/", "About"], ["/#contact", "Contact"],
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
    <div class="footer-links"><a href="/resume/">Résumé</a><a href="/#contact">Contact</a>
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

function hero() {
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-art" aria-hidden="true"><div class="hero-depth">${heroLattice()}</div></div>
    <div class="frame hero-copy">
      <h1 id="hero-title">${name}</h1>
      <p class="hero-role">${html(role)}, ${practice}</p>
      <p class="hero-question">Investigating long-term information security for the quantum era.</p>
      <p class="hero-summary">Independent research in computational cryptography, alongside work in accessible software and nonclinical healthcare technology.</p>
      <div class="actions"><a class="button primary" href="/research/">Explore the research ${arrow}</a><a class="button" href="/professional/">Professional work</a></div>
    </div>
  </section>`;
}

function home() {
  return `${hero()}
    <section class="frame directions" aria-label="Research and professional work">
      <article><h2>Research</h2><p>How do we protect information that needs to stay confidential for decades as cryptographic standards change?</p>
        ${link("/research/", "Research program")}</article>
      <article><h2>Professional</h2><p>I help Nona Neuropsychology improve the administrative workflows and technology that support its clinicians.</p>
        ${link("/professional/", "Nonclinical operations")}</article>
      <article><h2>Engineering</h2><p>See how Merit, Knowledge and this website handle review evidence, owner-controlled records and accessible publishing.</p>
        ${link("/engineering/", "Selected projects")}</article>
    </section>
    <section class="study-band"><div class="frame two-column"><div><p class="eyebrow">Study note · December 6, 2026</p>
      <h2>Why long-lived data needs cryptographic migration</h2></div><div>
      <p>An introduction to the difference between protecting stored information, exchanging keys, and verifying signatures as standards evolve.</p>
      ${link(notePath, "Read the study note")}</div></div></section>
    <section class="frame two-column close" id="contact"><div><h2>Contact</h2></div>
      <div><p>Email ${contact} about software, research or writing. For appointments and referrals, use the practice’s own contact channels.</p>
      <p>${link(github, "GitHub profile")} · ${link("/about/", "About Devon")}</p>
      <p>Away from the desk, I write fiction, care for bonsai and follow motorsport engineering.</p></div>
    </section>`;
}

function research() {
  return `${intro(discipline, "An early-stage independent research program on how to protect digital records over long time horizons.")}
    <div class="reading-width">
      <section><h2>Research scope</h2><p>I study how standards, mathematical assumptions and implementation choices affect the confidentiality, integrity and authenticity of long-lived information. I’m especially interested in cryptographic migration, reproducible experiments and the practical constraints of records that need to outlast today’s software.</p></section>
      <section><h2>Study path</h2><ol><li>Number theory, discrete mathematics, abstract algebra, probability and proof-writing.</li>
        <li>Classical cryptographic primitives, their assumptions and their uses.</li><li>Quantum algorithms and the resources their implementations require.</li>
        <li>Post-quantum constructions, then reproducible investigations of established methods using synthetic data.</li></ol></section>
    </div>
    ${latticeStudy()}
    <section class="reading-width"><h2>Public study notes</h2><p><time datetime="2026-12-06">December 6, 2026</time> · ${link(notePath, "Why long-lived data needs cryptographic migration")}</p>
      <p>GRAINIT is a separate, ongoing personal inquiry into mathematics and physics.</p></section>`;
}

function migrationNote() {
  return `<article class="reading-width note"><p>${link("/research/", "Research program")}</p>
    ${intro("Why long-lived data needs cryptographic migration", "A reading note on public-key transitions and the security lifetime of digital records.", "Study note · December 6, 2026")}
    <section><h2>Start with what the system protects</h2>
      <p>Someone who records an encrypted connection today could keep the ciphertext and revisit it if the key-establishment scheme later becomes practical to break. For information that must stay confidential for decades, the retention horizon is part of migration planning. Stored information protected by a symmetric key has a different exposure. For example, risk can reappear if a quantum-vulnerable public-key scheme wraps that key.</p></section>
    <section><h2>Separate the primitives</h2>
      <p>A sufficiently capable fault-tolerant quantum computer could use Shor’s algorithms against the factoring or discrete-logarithm assumptions underlying common RSA and elliptic-curve schemes. Physical resource estimates depend on hardware, error correction and operating assumptions. Symmetric encryption has a different security analysis.</p>
      <p>NIST’s ML-KEM establishes shared secrets. ML-DSA and SLH-DSA are digital signature standards. Signatures help check origin and integrity, while applications normally use symmetric algorithms to encrypt bulk data. These roles belong in separate inventories before migration.</p></section>
    <section><h2>What I want to reproduce</h2>
      <p>My starting point is to map which algorithms appear in a synthetic record system, identify dependencies such as certificates and key wrapping, and document a repeatable test of existing implementations. The lattice drawing illustrates geometry. It gives no evidence about the security of a real scheme.</p>
      <p>${link("/research/#lattice", "Explore the lattice model")}</p></section>
    <section><h2>References</h2><ul>
      <li>${link("https://csrc.nist.gov/pubs/ir/8547/final", "NIST IR 8547 · Transition to Post-Quantum Cryptography Standards")}</li>
      <li>${link("https://csrc.nist.gov/pubs/fips/203/final", "FIPS 203 · ML-KEM")}</li>
      <li>${link("https://csrc.nist.gov/pubs/fips/204/final", "FIPS 204 · ML-DSA")}</li>
      <li>${link("https://csrc.nist.gov/pubs/fips/205/final", "FIPS 205 · SLH-DSA")}</li>
      <li>${link("https://arxiv.org/abs/quant-ph/9508027", "Peter Shor · Quantum computation for factoring and discrete logarithms")}</li>
      <li>${link("https://doi.org/10.22331/q-2021-04-15-433", "Gidney and Ekerå · An example of conditional quantum resource estimation")}</li>
    </ul></section></article>`;
}

function professional() {
  return `${intro(practice, role)}
    <div class="reading-width">
      <section><h2>Administrative operations and technology</h2><p>I translate practice needs into administrative workflows and technical requirements. My work includes supporting communications, referral coordination, scheduling workflows and evaluating tools. I configured and tested the practice voicemail.</p></section>
      <section><h2>Clinical responsibility and information privacy</h2><p>Licensed clinicians direct clinical care and are responsible for evaluations, interpretation and clinical decisions. My interest in long-lived information and secure software is independent research. Clinical and patient records stay outside portfolio demonstrations.</p></section>
      <p>${link("/resume/", "Read the résumé")} · ${link("/#contact", "Professional contact")}</p>
    </div>`;
}

function engineering() {
  return `${intro("Engineering", "Selected public work in accessible software, owner-controlled systems and engineering evidence.")}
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

function writing() {
  return `${intro("Writing", "Technical explanations and manuscripts.")}
    <div class="reading-width">
      <section><h2>Available to read</h2><p>${link(notePath, "Why long-lived data needs cryptographic migration")} · Independent study note</p></section>
      <section><h2>Manuscripts in progress</h2><p><em>The Genius Idiot</em> explores judgment and the distance between understanding something and knowing how to live with it. <em>Trans Cosmic</em> is speculative fiction in development.</p></section>
    </div>`;
}

function about() {
  return `<article class="about"><div>${intro("About Devon", "I’m an independent researcher, software developer, writer and father.")}
    <div class="reading-width">
      <p>I lead nonclinical operations and technology at Nona Neuropsychology and study how mathematics and software can make information systems more reliable over time.</p>
      <p>I earned an Associate of Arts from Valencia College and pursued undergraduate coursework in mathematics and physics at the University of Arkansas and the University of Central Florida.</p>
      <p>Away from work I enjoy Formula One for the engineering, tending bonsai, playing chess and making things. ANEVUM is my family creative studio and original fiction universe.</p>
      <p>${link("/resume/", "Résumé")} · ${link("/#contact", "Contact")}</p>
    </div></div><figure><img src="/editorial/devon-portrait-576.avif" srcset="/editorial/devon-portrait-576.avif 576w, /editorial/devon-portrait-1152.avif 1152w"
    sizes="(max-width: 760px) min(80vw, 360px), 340px" alt="Devon Alan Akins wearing a green hoodie and black cap" width="576" height="768" decoding="async"></figure></article>`;
}

export const resume = {
  profile: "Nonclinical healthcare operations and technology lead, independent software developer and researcher. Current research centers on computational cryptography and post-quantum information security.",
  experience: [
    [role, practice, "Configured and tested the practice voicemail. Support administrative workflows, communications and technology requirements. Licensed clinicians are responsible for clinical decisions."],
    ["Independent Software Developer & Systems Designer", "Independent projects", "Build web applications and owner-controlled software, with attention to accessibility, documentation, privacy and reproducible tests."],
  ],
  education: [
    "Valencia College — Associate of Arts, 2021.",
    "University of Arkansas — Undergraduate mathematics coursework.",
    "University of Central Florida — Undergraduate physics coursework, 2025–2026.",
    "Emergency medical technician training, 2018. Former credential.",
  ],
};

function résumé() {
  return `<article class="reading-width resume">${intro(name, role + ", " + practice, "Résumé")}
    <p>Central Florida · ${contact} · <a href="${github}">GitHub</a></p>
    <p class="resume-download"><a class="button primary" href="${pdf}" download="Devon_Alan_Akins_Resume.pdf">Download résumé (PDF)</a></p>
    <section><h2>Profile</h2><p>${html(resume.profile)}</p></section>
    <section><h2>Professional experience</h2>${resume.experience.map(([title,organization,description]) =>
      `<h3>${html(title)}</h3><p class="project-status">${html(organization)}</p><p>${html(description)}</p>`).join("")}</section>
    <section><h2>Selected engineering work</h2><ul>${selected.map(({title,summary,slug}) =>
      `<li>${link("/engineering/#" + (slug === "devonakins" ? "portfolio" : slug), title)} · ${html(summary)}</li>`).join("")}</ul></section>
    <section><h2>Education & training</h2><ul>${resume.education.map(item => `<li>${html(item)}</li>`).join("")}</ul></section>
  </article>`;
}

const pages = new Map([
  ["/", ["Portfolio", "Devon Alan Akins’s work in nonclinical operations, accessible engineering and post-quantum information security.", home]],
  ["/research/", [discipline, "An early-stage independent research program on the long-term protection of digital information.", research]],
  [notePath, ["Why long-lived data needs cryptographic migration", "An independent study note on public-key transitions and the security lifetime of records.", migrationNote]],
  ["/professional/", ["Professional", "Nonclinical operations and technology work at Nona Neuropsychology.", professional]],
  ["/engineering/", ["Engineering", "Public software projects and engineering evidence from Devon Alan Akins.", engineering]],
  ["/writing/", ["Writing", "Published study notes and manuscripts in development.", writing]],
  ["/about/", ["About", "Devon Alan Akins’s background, research, engineering and personal interests.", about]],
  ["/resume/", ["Résumé", "Professional experience, engineering work, education and training.", résumé]],
  ["/404/", ["Page not found", "The requested page could not be found.", () => `${intro("Page not found", "This address no longer opens a portfolio page.")}<p>${link("/", "Return to the portfolio")}</p>`]],
]);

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
