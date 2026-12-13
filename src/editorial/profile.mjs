export const profile = Object.freeze({
  name: "Devon Alan Akins",
  headline: "Business Operations & Technology Lead | Independent Software Developer & Researcher",
  region: "Central Florida",
  email: "hello@devonakins.com",
  github: "https://github.com/devonalanakins",
});

export const relevantExperience = Object.freeze([
  {
    category: "Nonclinical operations",
    title: "Nonclinical Operations & Technology Lead",
    organization: "Nona Neuropsychology",
    period: "2026",
    description: "Configured and tested practice voicemail, documented administrative handoffs and translated practice needs into technical requirements. Licensed clinicians direct patient care.",
  },
  {
    category: "Undergraduate research",
    title: "Undergraduate Biophysics Research Assistant",
    organization: "University of Arkansas",
    period: "2022–2023",
    description: "Supported literature review, model investigation and documentation on neural systems and criticality.",
  },
  {
    category: "Independent teaching",
    title: "Independent Mathematics Tutor",
    organization: "Superprof",
    period: "From 2022",
    description: "Provided individualized instruction in algebra, calculus and statistics, emphasizing conceptual understanding and guided problem-solving.",
  },
  {
    category: "Student leadership",
    title: "Founder & President",
    organization: "The Bat Signal",
    period: "2022–2023",
    description: "Founded and led a mathematics and science student organization. Organized peer study, guest lectures, hands-on activities and educational outreach.",
  },
]);

export const resumeDownloads = Object.freeze({
  application: {
    path: "/professional/devon-akins-resume.pdf",
    source: new URL("./resume-2026-12-11.pdf", import.meta.url),
    filename: "Devon_Alan_Akins_Resume_2026-12-11.pdf",
    date: "2026-12-11",
    label: "December 11, 2026",
    sha256: "568b4894af0a1ba190c50784a6fdc42f10e08a2fe222c30219e6fd855d4dac7f",
  },
  print: {
    path: "/professional/devon-akins-resume-print.pdf",
    filename: "Devon_Akins_Resume_Print.pdf",
    sha256: "f601029b6dd8ddb711c06d44e62d7f9c2b3f3e5bf220f80831f16a7e5ed58496",
  },
});

export const resume = {
  profile: "Interdisciplinary professional working across healthcare business operations, software development, and computational research. Background in mathematics, physics, undergraduate biophysics research, and mathematics education. Focused on post-quantum cryptography, AI security, open-source engineering, and accessible scientific education, with long-term interests in invention and authorship.",
  experience: [
    {
      title: "Nonclinical Operations & Technology Lead",
      organization: "Nona Neuropsychology",
      period: "2026",
      description: "Configured and tested practice voicemail, documented administrative handoffs, and translated practice needs into technical requirements. Support nonclinical operations and organizational development.",
    },
    {
      type: "project",
      title: "Business Operations & Technology",
      organization: "CristyBreathe and IdeaFlow",
      description: "Support organizational systems, marketing, and growth planning. Develop scheduling tools for CristyBreathe and design IdeaFlow workflows for meeting notes and follow-up.",
    },
    {
      title: "Independent Software Developer & Systems Designer",
      period: "2026–present",
      description: "Develop accessible web applications and private workspaces emphasizing open-source architecture, data ownership, security, and reproducible testing.",
    },
  ],
  research: [
    "Independent research. Study computational cryptography and post-quantum security using mathematical derivations, reproducible experiments, and formal verification methods. Research interests include quantum information, AI security, ethical hacking in authorized environments, and PQC education.",
    "University of Arkansas, Undergraduate Research Assistant (2022–2023). Supported biophysics literature review, model investigation, and documentation on neural systems and criticality.",
    "Mathematics Tutor, Superprof (from 2022). Tutored algebra, calculus, and statistics. Founded and led The Bat Signal, a student mathematics and science organization (2022–2023).",
    "Writing. Developing The Genius Idiot, a nonfiction manuscript on intelligence, learning, and the human experience. Interests include technical writing and open education.",
  ],
  engineering: [
    ["knowledge", "DevonStation Knowledge", "Self-hosted records platform in development, focused on encryption, revision history, and backups."],
    ["merit", "Merit", "Open-source Node.js toolkit in development for linking software review evidence to Git revisions."],
    ["anevum", "ANEVUM", "Founded a family creative studio for fiction, worldbuilding, and interactive projects."],
  ],
  education: [
    "Valencia College, Associate of Arts, General Studies (2021).",
    "University coursework. Mathematics, University of Arkansas (2023–2024). Physics, University of Central Florida (2025–2026).",
    "Florida EMT training completed in 2018. Credential expired in 2022.",
  ],
  skills: ["Python", "TypeScript", "JavaScript", "React", "Node.js", "SQL", "SQLite", "Git", "GitHub", "Cloudflare Workers"],
};
