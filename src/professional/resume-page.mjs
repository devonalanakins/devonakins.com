/** Public, owner-provided professional record, November 29, 2026.
 * Education, dates and roles are self-reported; no claim of clinical practice,
 * academic degree completion beyond the AA, or independent research validation.
 */
export const RESUME_ROUTE = "/resume/";
const esc = s => String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const experience = [
 ["Nonclinical Operations & Technology Lead","Nona Neuropsychology · 2026–present","Lead administrative workflows, practice-support technology, referral outreach and operational planning. Licensed professionals retain all clinical responsibility."],
 ["Independent Full-Stack Developer & Systems Designer","Independent projects · 2026–present","Develop applications, private workspaces and research tools across interfaces, APIs, data, access control and delivery. Review AI-assisted changes against requirements, security and reproducible evidence."],
 ["Mathematics Tutor","Superprof · beginning 2022","Individualized instruction in algebra, calculus and statistics."],
 ["Undergraduate Research Assistant — Biophysics","University of Arkansas · 2022–2023","Supported computational and theoretical research on neural systems and criticality through literature review and documentation."],
 ["Founder & President","The Bat Signal student mathematics and science organization · 2022–2023","Organized peer study, academic events, outreach and member communication."]
];
const education = [
 ["Valencia College","Associate of Arts, General Studies · 2021","Degree earned."],
 ["University of Arkansas","Undergraduate mathematics studies","Calculus and linear algebra; no completed bachelor's degree claimed."],
 ["University of Central Florida","Undergraduate physics studies","Theoretical physics and mathematical modeling; no completed bachelor's degree claimed."],
 ["Florida Emergency Medical Technician","Training · 2018","Former credential expired in 2022."]
];
const work = [
 ["Merit (formerly AIEI)","Open-source verification toolkit","Node.js CLI for engineering contracts, review receipts, risk-tier checks and read-only GitHub PR metadata. Negative tests challenge false completion claims."],
 ["DevonAkins.com","Personal website · continuing development","TypeScript, Vite, Three.js and Cloudflare Workers, responsive interfaces, accessible motion controls, original assets and automated checks."],
 ["CristyBreathe","Private productivity workspace","Account-scoped functions, access verification, D1-backed notes, search, reminders, export and isolated browser tests."],
 ["DevonStation","Personal operations platform · in development","Planning, communication and workflow management with staged integrations and release review."],
 ["ANEVUM Web","Creative studio and protected interface","React and TypeScript public website and protected operator interface with separation of public and private data."],
 ["Quantitative research software","Independent experimental work","Python research and rule-driven execution modules, risk controls, historical replay and documented assumptions. No investment-performance claim."]
];
const skills = [
 ["Applications","TypeScript, JavaScript, React, HTML/CSS, Vite, Three.js, responsive design and accessibility."],
 ["Backend & data","Python, Node.js, FastAPI, REST APIs, SQLite, PostgreSQL, Cloudflare Workers and D1."],
 ["Delivery & reliability","Git, GitHub Actions, CI/CD, Playwright, Docker, Cloudflare Access, automated testing and documentation."],
 ["Developing specialization","Apple-native development, local-first software, workflow optimization, accessible interfaces and locally controlled AI."]
];
const creative = [
 ["Mathematics & physics","Exploratory","Pure mathematics, theoretical physics, consciousness, biocomputing and the relationships between quantum mechanics and relativity."],
 ["Mathematical psychology","Exploratory","Formal models of cognition and behavior, explicit assumptions, testable predictions and distinction between proof and empirical validation."],
 ["Open Lab","Developing","Hands-on learning connecting software, science, engineering and experimentation."],
 ["The Genius Idiot","Active manuscript","Autobiographical nonfiction on intelligence, judgment, responsibility and learning how to live."],
 ["TRANSCOSMIC / REPLY","Parked manuscript","Original fiction and worldbuilding within ANEVUM; not represented as published."],
 ["Foundations of Reality","Planned","Educational writing and textbook concepts in mathematics and physics."],
 ["Devon Alan Akins podcast","In development","Conversations, interviews and practical education across technology, science and creative work."],
 ["Music, games & community","Independent creative practice","Music production including FL Studio; audio software, tabletop and board-game design, book clubs and humane dog training as personal practice."],
 ["Disability-led technology access","Proposed initiative","Explore open, adaptable technology and user-owned data, including a local-first accessibility starter kit. No established nonprofit or distribution program claimed."]
];
function entries(rows) {
 return rows.map(([name,meta,body])=>'<article class="pc-resume-entry"><h3>'+esc(name)+'</h3><p class="pc-resume-meta">'+esc(meta)+'</p><p>'+esc(body)+'</p></article>').join("");
}
function section(id,title,body){
 return '<section class="pc-resume-section" aria-labelledby="'+id+'"><h2 id="'+id+'">'+esc(title)+'</h2>'+body+'</section>';
}
export function renderResume(){
 return '<article class="pc-wrap pc-resume" aria-labelledby="resume-title">'+
 '<header class="pc-resume-hero"><p class="pc-eyebrow">Professional record / November 2026</p>'+
 '<h1 id="resume-title">Devon Alan Akins</h1><p class="pc-resume-lede">Independent Full-Stack Software Developer &amp; Writer</p>'+
 '<p>Open-source systems · Apple-platform focus · Accessibility · Research &amp; education</p>'+
 '<p>Central Florida · <a href="https://github.com/devonalanakins">GitHub</a> · <a href="/contact/">Contact</a></p>'+
 '<p>Independent developer and writer with experience in mathematics education, undergraduate biophysics research and nonclinical business operations. Builds accessible, privacy-conscious full-stack systems with reproducible testing and human-controlled releases.</p>'+
 '<nav class="pc-jump pc-resume-jump" aria-label="Résumé sections"><a href="#resume-experience">Experience</a><a href="#resume-education">Education</a><a href="#resume-work">Engineering</a><a href="#resume-skills">Capabilities</a><a href="#resume-creative">Research &amp; creative work</a></nav>'+
 '<p class="pc-resume-print-note">Print this page or choose Save as PDF in your browser for a print-ready copy.</p></header>'+
 section("resume-experience","Experience & leadership",entries(experience))+
 section("resume-education","Education & credentials",entries(education)+'<p class="pc-resume-meta">Self-reported GPA: mathematics coursework 3.9; overall 2.8. Academic transcript not independently verified.</p>')+
 section("resume-work","Selected engineering work",'<p>Project status varies; source development is not a claim of production release.</p><div class="pc-resume-grid">'+entries(work)+'</div><p><a href="/work/">Explore the public work portfolio</a> · <a href="https://github.com/devonalanakins">View public source repositories</a></p>')+
 section("resume-skills","Technical capabilities",'<dl class="pc-resume-skills">'+skills.map(([name,body])=>'<dt>'+esc(name)+'</dt><dd>'+esc(body)+'</dd>').join("")+'</dl>')+
 section("resume-creative","Research, education & creative work",'<div class="pc-resume-grid">'+entries(creative)+'</div>')+
 '<p class="pc-resume-meta">Prepared from the owner-provided November 29, 2026 professional record. Credentials, appointments and dates are self-reported unless otherwise stated.</p></article>';
}
