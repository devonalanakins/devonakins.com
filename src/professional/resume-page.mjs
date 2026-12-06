/** Public résumé shared by the web page and its print layout. */
export const RESUME_ROUTE = "/resume/";
export const RESUME_PDF = "/professional/devon-akins-resume.pdf";
export const RESUME_PORTRAIT = "/professional/devon-resume-headshot.webp";

const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);

const experience = [
  ["Independent Full-Stack Developer & Systems Designer", "Self-directed software projects · 2026–present",
    "Build web applications, backend services and owner-controlled workspaces from workflow and data-ownership requirements. Use automated tests, adverse-case checks and human review to verify behavior before release."],
  ["Nonclinical Operations & Technology Lead", "Nona Neuropsychology · 2026–present",
    "Translate practice needs into administrative workflows and technical requirements. Set up and tested the practice voicemail. Licensed clinicians direct clinical care."],
];

const work = [
  ["Merit (formerly AIEI)", "Node.js CLI · Experimental public source",
    "Built contract and review-receipt checks, risk classification and read-only GitHub evidence collection. Adverse-case tests exercise incomplete and inconsistent evidence.",
    "/work/merit/", "Merit project and source"],
  ["Knowledge", "Node.js, SQLite, Cloudflare Workers, D1, R2 · Migration in progress",
    "Implemented owner-only editing, encrypted persistence, revision history and conflict rejection. November engineering records document a private Worker and a successful scheduled encrypted backup.",
    "/work/knowledge/", "Knowledge project and source"],
  ["CristyBreathe", "Cloudflare Access and D1 · Private workspace",
    "Brought notes, search, reminders and export into one account-scoped workspace with isolated browser-test tooling.",
    "/work/cristybreathe/", "CristyBreathe public engineering overview"],
  ["DevonAkins.com", "TypeScript, Vite, Three.js and Cloudflare Workers · Live website",
    "Built responsive interfaces, motion controls and publication boundaries. The release workflow runs browser checks and verifies the deployed commit.",
    "/work/devonakins/", "Website architecture and release evidence"],
  ["Quantitative research software", "Python · Historical research",
    "Built rule-driven Python modules with historical replay and deterministic risk gates for repeatable experiments. Separated research logic from broker interfaces.",
    "/work/rhen/", "Quantitative research and preserved source"],
];

const background = [
  ["Undergraduate Research Assistant — Biophysics", "University of Arkansas · 2022–2023",
    "Reviewed literature, investigated models and documented research on neural systems and criticality."],
  ["Independent Mathematics Tutor", "Superprof · From 2022",
    "Tutored algebra, calculus and statistics one-on-one, adapting explanations and practice problems to each learner."],
  ["The Bat Signal", "Mathematics and science student organization · 2022–2023",
    "Organized peer tutoring and helped connect students with educational resources."],
];

const education = [
  ["Associate of Arts, General Studies", "Valencia College · 2021", "Degree earned."],
  ["Undergraduate coursework — Mathematics & Physics", "University of Arkansas and University of Central Florida",
    "Calculus I and II, linear algebra, probability and statistics, and further study of multivariable calculus."],
  ["Former Florida Emergency Medical Technician (EMT)", "Training 2018 · Credential expired 2022"],
];

const skills = [
  ["Frontend", "TypeScript, JavaScript, React, HTML/CSS, Vite, Three.js"],
  ["Backend & data", "Python, Node.js, FastAPI, REST, SQL, SQLite, PostgreSQL, Cloudflare Workers and D1"],
  ["Delivery & quality", "Git, GitHub Actions, Docker, Playwright, CI/CD, access controls, testing and documentation"],
];

function entries(rows) {
  return rows.map(([name, detail, body, href, label]) =>
    `<section class="pc-resume-entry"><h3>${escapeHtml(name)}</h3><p class="pc-resume-meta">${escapeHtml(detail)}</p>` +
    (body ? `<p>${escapeHtml(body)}</p>` : "") +
    (href ? `<a class="pc-resume-source" href="${escapeHtml(href)}">${escapeHtml(label)}</a>` : "") +
    "</section>").join("");
}

function section(id, title, content) {
  return `<section class="pc-resume-section" aria-labelledby="${id}"><h2 id="${id}">${escapeHtml(title)}</h2>${content}</section>`;
}

export function renderResume(unified = false, { editorial = false } = {}) {
  const summary = "I build web applications and backend services in TypeScript and Python, with a focus on access boundaries and testing. My background in mathematics, biophysics research and nonclinical operations helps me turn ambiguous requirements into software people can use.";
  return `<article class="pc-wrap pc-resume" aria-labelledby="resume-title">
    <header class="pc-resume-hero">
      ${editorial ? '<img class="pc-resume-portrait" src="/editorial/devon-portrait-576.avif" srcset="/editorial/devon-portrait-576.avif 576w, /editorial/devon-portrait-1152.avif 1152w" sizes="(max-width: 600px) 144px, 180px" width="576" height="768" alt="Devon Alan Akins wearing a green hoodie and black cap" decoding="async">' : `<img class="pc-resume-portrait" src="${RESUME_PORTRAIT}" width="660" height="660" alt="Devon Alan Akins outdoors" decoding="async">`}
      <p class="pc-eyebrow">Résumé</p>
      <h1 id="resume-title">Devon Alan Akins</h1>
      <p class="pc-resume-lede">${editorial ? "Nonclinical Operations &amp; Technology Lead, Nona Neuropsychology" : "Full-Stack Software Developer"}</p>
      <p>${editorial ? "Software Development · Independent Research · Reliable Engineering Delivery" : "Web Applications · Backend Systems · Reliable Engineering Delivery"}</p>
      <ul class="pc-resume-contact" aria-label="Professional contact">
        <li>Central Florida</li>
        <li><a href="mailto:hello@devonakins.com">hello@devonakins.com</a></li>
        <li><a href="https://devonakins.com/">DevonAkins.com</a></li>
        <li><a href="https://github.com/devonalanakins">GitHub</a></li>
      </ul>
      ${unified ? "" : `<p>${summary}</p>`}
      <div class="pc-resume-actions">
        <a class="pc-button pc-button-primary" href="${RESUME_PDF}" download="Devon_Akins_Resume.pdf">Download résumé (PDF)</a>
        <a class="pc-button" href="${unified ? "#resume-details" : "/work/"}">${unified ? "View online" : "Explore my work"}</a>
      </div>
    </header>
    <nav id="resume-details" class="pc-jump pc-resume-jump" aria-label="Résumé sections">
      ${unified ? '<a href="#resume-summary">Summary</a>' : ""}<a href="#resume-experience">Experience</a><a href="#resume-education">Education</a><a href="#resume-background">Research &amp; teaching</a><a href="#resume-work">Engineering projects</a><a href="#resume-skills">Core skills</a>
    </nav>
    ${unified ? section("resume-summary", "Summary", `<p>${summary}</p>`) : ""}
    ${section("resume-skills", "Technical skills", '<dl class="pc-resume-skills">' +
      skills.map(([name, body]) => `<dt>${escapeHtml(name)}</dt><dd>${escapeHtml(body)}</dd>`).join("") + "</dl>")}
    ${section("resume-experience", "Professional experience", entries(editorial ? [...experience].reverse() : experience))}
    ${section("resume-work", "Selected engineering projects", `<div class="pc-resume-grid">${entries(work)}</div>`)}
    ${section("resume-background", "Research & teaching", entries(background))}
    ${section("resume-education", "Education & credentials", entries(education))}
  </article>`;
}
