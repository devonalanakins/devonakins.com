export const profile = Object.freeze({
  name: "Devon Alan Akins",
  headline: "Independent software developer, researcher and writer",
  region: "Central Florida",
  email: "hello@devonakins.com",
  github: "https://github.com/devonalanakins",
});

export const relevantExperience = Object.freeze([
  {
    key: "nona",
    category: "Nonclinical operations",
    title: "Nonclinical Operations & Technology Lead",
    organization: "Nona Neuropsychology",
    period: "2026",
    description: "Configured and tested practice voicemail, documented administrative handoffs and translated practice needs into technical requirements. Supports nonclinical operations; licensed clinicians direct patient care.",
  },
  {
    key: "biophysics",
    category: "Undergraduate research",
    title: "Undergraduate Biophysics Research Assistant",
    organization: "University of Arkansas",
    period: "2022–2023",
    description: "Supported literature review, model investigation and documentation on neural systems and criticality.",
  },
  {
    key: "tutoring",
    category: "Independent teaching",
    title: "Independent Mathematics Tutor",
    organization: "Superprof",
    period: "from 2022",
    description: "Provided individualized instruction in algebra, calculus and statistics, emphasizing conceptual understanding and guided problem-solving.",
  },
  {
    key: "student-leadership",
    category: "Student leadership",
    title: "Founder & President",
    organization: "The Bat Signal",
    period: "2022–2023",
    description: "Founded and led a mathematics and science student organization; organized peer study, guest lectures, hands-on activities and educational outreach.",
  },
]);

export const resumeDownloads = Object.freeze({
  application: {
    path: "/professional/devon-akins-resume.pdf",
    source: new URL("./resume-2026-12-12.pdf", import.meta.url),
    filename: "Devon_Alan_Akins_Resume_2026-12-12.pdf",
    date: "2026-12-12",
    label: "December 12, 2026",
    sha256: "4d88b79c1be6b6539f3dc34a91d4bfeeadda536151cc3cccbd450072dcbb97fa",
  },
  print: {
    path: "/professional/devon-akins-resume-print.pdf",
    filename: "Devon_Akins_Resume_Print.pdf",
    sha256: "f601029b6dd8ddb711c06d44e62d7f9c2b3f3e5bf220f80831f16a7e5ed58496",
  },
});

export const resume = {
  profile: "Background in nonclinical healthcare operations, undergraduate biophysics research, mathematics tutoring and student leadership. Develops accessible, privacy-conscious software and studies computational cryptography, with an emphasis on open-source technology, reproducibility and education.",
  engineering: [
    ["portfolio", "DevonAkins.com", "Public web portfolio", "Developed a responsive editorial website with interactive mathematical illustrations, a publication catalog and RSS, using TypeScript, Vite, Three.js and Cloudflare Workers. Includes automated build, browser and accessibility checks."],
    ["merit", "Merit", "Open-source engineering toolkit", "Developed a Node.js CLI for validating review contracts and evidence receipts against Git revisions, with negative tests for incomplete and inconsistent claims. Source-stage toolkit."],
  ],
  research: "Studies classical and post-quantum cryptography, quantum information, AI security and mathematical verification. Research interests include accessibility, local computing and data sovereignty.",
  manuscript: "Nonfiction manuscript in development on intelligence, learning, judgment and the human experience.",
  education: [
    "Valencia College · Associate of Arts, General Studies (2021).",
    "University of Arkansas and University of Central Florida · Undergraduate studies in mathematics and physics, respectively. Selected coursework includes calculus I–II, linear algebra, probability and statistics. Additional study in multivariable calculus.",
    "Emergency medical training · Florida EMT training completed in 2018. Credential expired in 2022.",
  ],
  skills: ["Python", "TypeScript", "JavaScript", "React", "Node.js", "SQL/SQLite", "Git/GitHub", "Vite", "Three.js", "Cloudflare Workers"],
  practices: "Responsive web design, accessibility, reproducible testing and technical documentation.",
};
