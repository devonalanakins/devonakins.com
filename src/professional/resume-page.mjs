/** Public December 2026 résumé, based on the owner-supplied results-focused record.
 * Keep the private application copy, direct phone, and private records out of public source.
 */
export const RESUME_ROUTE = "/resume/";
const esc = s => String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const experience = [
 ["Independent Full-Stack Developer & Systems Designer","Self-directed software projects · 2026–present","Turn workflow and data-ownership requirements into web applications, backend services and private workspaces. Use automated tests, adverse-case checks and human review to challenge unsupported engineering completion claims."],
 ["Nonclinical Operations & Technology Lead","Nona Neuropsychology · 2026–present","Translate practice needs into administrative workflows and technical requirements. Configured and tested practice voicemail; clinical care and records remain outside nonclinical tools."]
];
const work = [
 ["Merit (formerly AIEI)","Node.js CLI · Experimental public source","Addresses unsupported completion claims with contract checks, review receipts, risk-tier evaluation, read-only GitHub PR metadata and tests of false-completion cases.","/work/merit/","Project overview"],
 ["Knowledge","Node.js, SQLite, Cloudflare Workers, D1, R2 · Migration in progress","Implemented owner-only editing, encrypted persistence, revision history and conflict rejection. The public engineering record documents a deployed private Worker and a successful scheduled encrypted snapshot in November 2026; migration remains incomplete.","https://github.com/devonalanakins/knowledge","Public source and engineering record"],
 ["Private productivity workspace","Cloudflare Access, D1 · Private system","Consolidated notes, search, reminders and export within account-scoped boundaries; isolated browser-test tooling supports testing without exposing live records."],
 ["DevonAkins.com","TypeScript, Vite, Three.js, Cloudflare Workers · Live website","Built responsive interfaces and user-controlled motion to improve mobile presentation and visitor control; incorporated automated browser and security checks.","https://github.com/devonalanakins/devonakins.com","Public source"],
 ["Quantitative research software","Python · Experimental implementation","Rule-driven research modules with historical replay and deterministic risk controls enable repeatable experiments separate from broker interfaces. No investment-performance claim.","/work/rhen/","Historical research overview"]
];
const background = [
 ["Undergraduate Research Assistant — Biophysics","University of Arkansas · 2022–2023","Supported computational and theoretical inquiry into neural systems and criticality through literature review, model investigation and research documentation."],
 ["Independent Mathematics Tutor","Superprof · From 2022","Individualized instruction in algebra, calculus and statistics, adapting explanations and guided problem-solving to learners."]
];
const education = [
 ["Associate of Arts, General Studies","Valencia College · 2021","Degree earned."],
 ["Undergraduate studies — Mathematics & Physics","University of Arkansas; University of Central Florida (2025–2026)","Calculus I and II, linear algebra, probability and statistics; additional study of multivariable calculus. No completed bachelor's degree claimed."],
 ["Former Florida Emergency Medical Technician (EMT)","Training 2018 · Credential expired 2022","Prior emergency medical services training; not an active clinical credential."]
];
const skills = [
 ["Frontend","TypeScript, JavaScript, React, HTML/CSS, Vite, Three.js"],
 ["Backend & data","Python, Node.js, FastAPI, REST APIs, SQL, SQLite, PostgreSQL, Cloudflare Workers and D1"],
 ["Delivery & quality","Git, GitHub Actions, Docker, Playwright, CI/CD, access controls, testing and documentation"]
];
function entries(rows) {
 return rows.map(([name,meta,body,href,label])=>'<article class="pc-resume-entry"><h3>'+esc(name)+'</h3><p class="pc-resume-meta">'+esc(meta)+'</p><p>'+esc(body)+'</p>'+(href?'<a class="pc-resume-source" href="'+esc(href)+'">'+esc(label)+'</a>':'')+'</article>').join("");
}
function section(id,title,body){
 return '<section class="pc-resume-section" aria-labelledby="'+id+'"><h2 id="'+id+'">'+esc(title)+'</h2>'+body+'</section>';
}
export function renderResume(){
 return '<article class="pc-wrap pc-resume" aria-labelledby="resume-title">'+
 '<header class="pc-resume-hero"><p class="pc-eyebrow">Professional résumé / December 2026</p>'+
 '<h1 id="resume-title">Devon Alan Akins</h1><p class="pc-resume-lede">Full-Stack Software Developer</p>'+
 '<p>Web applications · Backend systems · Reliable delivery</p>'+
 '<p>Central Florida · <a href="mailto:hello@devonakins.com">hello@devonakins.com</a> · <a href="https://github.com/devonalanakins">GitHub</a></p>'+
 '<p>Full-stack developer focused on practical web applications, secure backend services and reliable engineering delivery. Builds tools with TypeScript, Python and Cloudflare infrastructure, drawing on mathematics, scientific research and healthcare operations.</p>'+
 '<nav class="pc-jump pc-resume-jump" aria-label="Résumé sections"><a href="#resume-skills">Skills</a><a href="#resume-experience">Experience</a><a href="#resume-work">Engineering outcomes</a><a href="#resume-background">Research &amp; teaching</a><a href="#resume-education">Education</a></nav>'+
 '<p class="pc-resume-print-note">Print this page or choose Save as PDF in your browser for a compact public copy. <a href="/contact/">Contact me</a> for an application copy.</p></header>'+
 section("resume-skills","Technical skills",'<dl class="pc-resume-skills">'+skills.map(([name,body])=>'<dt>'+esc(name)+'</dt><dd>'+esc(body)+'</dd>').join("")+'</dl>')+
 section("resume-experience","Professional experience",entries(experience))+
 section("resume-work","Selected engineering outcomes",'<p>Project maturity varies. Source implementation and test evidence are distinct from production releases and measured customer outcomes.</p><div class="pc-resume-grid">'+entries(work)+'</div>')+
 section("resume-background","Research & teaching",entries(background))+
 section("resume-education","Education & credentials",entries(education))+
 '<p class="pc-resume-meta">Professional dates, education and experience are owner-reported. Public engineering records are linked where available.</p></article>';
}
