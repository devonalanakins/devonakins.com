// Public editorial compositions. Only previously approved destinations and portrait.
const projects = [
  ["Merit", "Open-source software", "A Node.js toolkit for tracing a review decision back to the requirement and the evidence behind it.", "/work/merit/"],
  ["Knowledge", "Private application", "Versioned notes with owner-only editing, encrypted storage and conflict detection.", "/work/knowledge/"],
  ["DevonAkins.com", "Web engineering", "A public portfolio and media library with isolated publishing controls, served by Cloudflare Workers.", "/work/devonakins/"],
];

export function projectIndex() {
  return '<div class="study-projects">' + projects.map(([name, field, description, href]) =>
    `<article><small>${field}</small><h3><a href="${href}">${name} <span aria-hidden="true">↗</span></a></h3><p>${description}</p></article>`
  ).join("") + "</div>";
}

export function studyHome(portrait) {
  return `<section class="study-intro"><div><p class="study-label">Software development &amp; scientific computing</p>
    <h1>Devon Alan<br>Akins<span aria-hidden="true">.</span></h1>
    <p class="study-role">Software Developer &amp; Independent Researcher</p>
    <p class="study-bio">I build software, study mathematical systems, and investigate computational models of neural activity. I care about clear reasoning and tools that other people can use and verify.</p>
    <div class="pf-actions"><a class="pf-action pf-action-primary" href="/work/">Explore my work →</a><a class="pf-action" href="/resume/">View résumé</a></div>
    <p class="study-contact"><a href="/contact/">Contact</a> · <a href="https://github.com/devonalanakins">GitHub</a></p></div>
    ${portrait ? '<figure><img class="pf-portrait" src="/professional/devon-portrait.avif" srcset="/professional/devon-portrait.avif 540w, /professional/devon-portrait-hd.avif 1080w" sizes="(max-width: 679px) min(300px, 90vw), (max-width: 1023px) 35vw, 360px" width="540" height="720" fetchpriority="high" alt="Devon Alan Akins"></figure>' : ''}</section>
    <section class="study-section"><h2>Selected work</h2>${projectIndex()}</section>
    <section class="study-research"><div><p class="study-label">The Open Lab</p><h2>When does neural activity sustain itself?</h2></div><div><p>My current research direction is computational modeling of neural criticality. I’m starting with the relationship between a single spike, a branching process and activity across a network.</p><a href="/research/criticality/">Read the research notebook →</a></div></section>
    <section class="study-section"><h2>Background &amp; practice</h2><p>My path into software includes mathematics tutoring, undergraduate biophysics research and nonclinical technology implementation. I’m pursuing application development, implementation and scientific software roles.</p><p><a href="/about/">About me</a> · <a href="/developer/">Apple design and development practice</a></p></section>
    <section class="study-section"><h2>From my study</h2><p>A proof, a manuscript and a bonsai all reward a second look. I keep <a href="/research/mathematics/">mathematical notes</a>, write <a href="/writing/">nonfiction and speculative fiction</a>, and bring my interests in making things and conversation into <a href="/studio/">the Studio</a>.</p></section>`;
}

const meanExpression = '<math display="block" aria-label="Expected population in generation n equals the initial population times m to the power n"><mrow><mi>𝔼</mi><mo>[</mo><msub><mi>Z</mi><mi>n</mi></msub><mo>]</mo><mo>=</mo><msub><mi>Z</mi><mn>0</mn></msub><msup><mi>m</mi><mi>n</mi></msup></mrow></math>';

function note(title, edition, question, sections) {
  return `<article class="study-note"><a href="/research/">← The Open Lab</a><header><p class="study-label">${edition}</p><h1>${title}</h1><p class="lede">${question}</p><p class="byline">Devon Alan Akins · <time datetime="2026-12-05">5 December 2026</time></p></header>
    ${sections.map(([heading, content]) => `<section><h2>${heading}</h2>${content}</section>`).join("")}</article>`;
}

function branchingFigure() {
  const means = [0.8, 1, 1.2];
  const patterns = ["6 4", "2 3", "none"];
  const curves = means.map((mean, i) => {
    const points = Array.from({length: 9}, (_, n) => [48 + 42*n, 174 - 34*mean**n].join(",")).join(" ");
    const y = 174 - 34*mean**8;
    return `<polyline points="${points}" stroke-dasharray="${patterns[i]}" fill="none" stroke="currentColor" stroke-width="2"/><text x="394" y="${y+4}">m = ${mean}</text>`;
  }).join("");
  return `<figure class="study-figure"><svg viewBox="0 0 472 215" role="img" aria-labelledby="branch-title branch-desc">
    <title id="branch-title">Expected population by generation</title>
    <desc id="branch-desc">From one starting event, the expected population after eight generations is approximately 0.17, 1 or 4.30 events for offspring means of 0.8, 1 or 1.2 respectively.</desc>
    <text x="12" y="16">Expected events</text>
    <path d="M48 38V174H384" stroke="currentColor" fill="none"/>
    ${[0,1,2,3,4].map(n=>`<text text-anchor="end" x="38" y="${178-34*n}">${n}</text>`).join("")}
    ${[0,2,4,6,8].map(n=>`<text text-anchor="middle" x="${48+42*n}" y="192">${n}</text>`).join("")}
    <text x="175" y="212">Generation</text>${curves}</svg>
    <figcaption>Theoretical expectation for one initial event. Lines connect integer generations. Individual sample paths vary.</figcaption></figure>`;
}

export function criticalityNote() {
  return note("Computational modeling of neural criticality", "Research notebook · study in progress",
    "What distinguishes activity that dies out from activity that propagates across generations?", [
    ["From spikes to populations", "<p>A membrane-potential model describes how a cell responds to input. In a spiking network, excitation and inhibition influence whether that response recruits other cells. A branching process sets those mechanisms aside to ask a narrower question about propagation.</p>"],
    ["A first approximation", "<p>Let each event independently produce a random number of descendants with finite mean <i>m</i>. Starting with a fixed population, expected activity changes by a factor of <i>m</i> per generation.</p>" + meanExpression + branchingFigure() + '<p>At <i>m</i> = 1, the expectation stays constant. Individual realizations can still die out. <a href="/research/mathematics/">Read the derivation and counterexample.</a></p>'],
    ["From model to measurement", "<p>An avalanche measured from binned spikes depends on bin width, recording duration and which neurons are observed. A heavy-tailed size distribution alone cannot establish critical dynamics. Comparing alternative distributions and reporting uncertainty are part of the research question.</p>"],
    ["Planned computational work", "<p>Begin with a seeded branching simulation in Python and NumPy. Record the offspring distribution, seeds, stopping rule and number of trials. Compare ensemble means with the analytical expectation before extending the question to a Brian2 network or using SciPy for statistical inference.</p><p>This note develops a theoretical model. Dataset selection and empirical analysis are future work.</p>"],
    ["Reading", '<p><a href="https://doi.org/10.1523/JNEUROSCI.4637-10.2011">Shew et al. (2011), Information capacity and transmission are maximized in balanced cortical networks with neuronal avalanches.</a></p>'],
    ["Revision history", "<p>5 December 2026 · Initial research question and model assumptions.</p>"],
  ]);
}

export function proofNote() {
  return note("Expected population in a branching process", "Mathematics · proof notebook",
    "How can a random population have a predictable mean across generations?", [
    ["Definitions", "<p>Start with a fixed nonnegative integer population Z₀. Each individual has an independent, identically distributed number of offspring, independent of prior generations, with finite mean <i>m</i>. Let Zₙ count the individuals in generation <i>n</i>.</p>"],
    ["Proposition", meanExpression],
    ["Proof by induction", "<p>At generation zero the population is fixed, so its expectation equals Z₀. Given Zₙ = <i>k</i>, the next population is a sum of <i>k</i> offspring counts. By linearity, its conditional expectation is <i>km</i>, including zero when the population is empty.</p><p>Averaging over the possible values of Zₙ gives E[Zₙ₊₁] = <i>m</i> E[Zₙ]. Substituting the induction hypothesis yields Z₀ <i>m</i><sup>n+1</sup>, completing the step.</p>"],
    ["Counterexample", "<p>Suppose one individual has either zero or two offspring with equal probability. The mean is one, yet half the first-generation populations are empty. A stable expectation therefore gives no guarantee that a particular population survives.</p>"],
    ["Related study", '<p>My other mathematical interests include algebra and cryptography. A question I’m studying is how the structure of a finite group constrains computation. <a href="https://ocw.mit.edu/courses/18-701-algebra-i-fall-2010/">MIT OpenCourseWare, Algebra I</a> provides background for this separate line of study.</p>'],
    ["Further reading", '<p>Harris, T. E. (1963). <cite>The Theory of Branching Processes</cite>, chapter I. For the associated modeling question, see <a href="/research/criticality/">neural criticality</a>.</p>'],
    ["Revision history", "<p>5 December 2026 · Initial derivation and counterexample.</p>"],
  ]);
}
