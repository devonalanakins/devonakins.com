import test from "node:test";
import assert from "node:assert/strict";
import { editorialPaths, renderEditorialPage } from "../src/editorial/pages.mjs";
import { editorialRedirects } from "../src/editorial/routes.mjs";
import { latticeModel } from "../src/editorial/studies.mjs";
import { publicPortfolio } from "../src/public-portfolio.mjs";

test("the editorial routes share one shell, with a canonical and a single heading", () => {
  for (const path of editorialPaths) {
    const html = renderEditorialPage(path);
    assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, path);
    assert.match(html, /class="site-header"/);
    assert.doesNotMatch(html, /Chief Executive Officer|\bCEO\b|internally appointed|formal corporate records pending/i, path);
    assert.doesNotMatch(html, /(?:href|src)="\/christmas(?:\/|")/i);
    if (path !== "/404/") assert.ok(html.includes('rel="canonical" href="https://devonakins.com' + path + '"'));
    else assert.match(html, /noindex,nofollow/);
  }
});

test("editorial redirects are specific and independent of legacy release variants", async () => {
  const get = (path, editorial) => publicPortfolio(new Request("https://devonakins.com" + path), {editorial});
  for (const [from, to] of Object.entries(editorialRedirects)) {
    const response = await get(from, true);
    assert.equal(response.status, 308, from);
    assert.equal(new URL(response.headers.get("location")).href, "https://devonakins.com" + to);
  }
  assert.equal(await get("/research/criticality/", true), null);
  assert.equal((await get("/research/criticality/", false)).status, 200);
});

test("credentials keep the approved title and live download path while About uses the approved photograph", () => {
  const resume = renderEditorialPage("/resume/");
  assert.match(resume, /Nona Neuropsychology · Nonclinical Operations &amp; Technology Lead/);
  assert.match(resume, /href="\/professional\/devon-akins-resume\.pdf" download=/);
  assert.doesNotMatch(resume, /<img|Chief Executive Officer|\bCEO\b|internally appointed|formal corporate records pending/i);
  assert.ok(resume.includes('href="/professional/devon-akins-resume-print.pdf" download='));
  for (const text of ["Configured and tested practice voicemail, documented administrative handoffs and translated practice needs into technical requirements.", "Undergraduate Biophysics Research Assistant", "Superprof · Independent Mathematics Tutor", "Credential expired in 2022", "Technical skills"]) assert.ok(resume.includes(text), text);
  assert.match(renderEditorialPage("/about/"), /devon-portrait-576\.avif/);
});

test("the hero and About share the approved responsive photograph", () => {
  const home = renderEditorialPage("/");
  const about = renderEditorialPage("/about/");
  const portrait = home.match(/<figure class="hero-portrait">([\s\S]*?)<\/figure>/)?.[1];
  assert.ok(portrait);
  for (const markup of [portrait, about]) {
    assert.match(markup, /src="\/editorial\/devon-portrait-576\.avif"/);
    assert.match(markup, /\/editorial\/devon-portrait-1152\.avif 1152w/);
    assert.match(markup, /alt="Devon Alan Akins wearing a green hoodie and black cap"/);
    assert.match(markup, /width="576" height="768"/);
    assert.doesNotMatch(markup, /devon-editorial-likeness/);
  }
  assert.match(portrait, /fetchpriority="high"/);
  assert.doesNotMatch(renderEditorialPage("/resume/"), /<img/);
});

test("the current career direction is explicit on the home and research pages without overstating credentials", () => {
  const home = renderEditorialPage("/");
  const research = renderEditorialPage("/research/");
  const writing = renderEditorialPage("/writing/");
  const about = renderEditorialPage("/about/");
  for (const page of [home, research]) {
    assert.ok(page.includes("post-quantum cryptography (PQC)"));
    assert.ok(page.includes("computational cryptography"));
  }
  assert.ok(home.includes("Explore the portfolio"));
  assert.match(home, /accessible technology and secure computing/);
  assert.match(research, /information-theoretic security/);
  assert.match(research, /local-first computing and data sovereignty/);
  assert.match(research, /areas of inquiry, not established discoveries or guarantees/);
  assert.match(renderEditorialPage("/engineering/"), /assistive technology, local-first computing and secure connected devices/);
  assert.match(writing, /tools to develop and express their own ideas/);
  assert.ok(research.includes("AI can help generate questions and check steps"));
  assert.ok(research.includes("Published references, reproducible methods and independent verification"));
  assert.ok(writing.includes("Educational mission"));
  assert.ok(about.includes("Associate of Arts, General Studies (2021)"));
});

test("the lattice area, first basis cell and projected nodes agree with integer combinations", () => {
  const first = latticeModel(0);
  assert.equal(first.area, 10);
  assert.equal(first.cell, "280,182 364,161 406,98 322,119");
  assert.deepEqual(first.basis, ["M280 182L364 161", "M280 182L322 119"]);
  for (const shift of [0, 1, 2, 3]) {
    const model = latticeModel(shift);
    assert.equal(model.area, 10 - shift);
    const dots = new Set(model.points.map(point => point.join(",")));
    for (const vertex of model.cell.split(" ")) assert.ok(dots.has(vertex));
  }
  assert.throws(() => latticeModel(4), RangeError);
});


test("all four lattice states contain exactly the visible integer-combination points", () => {
  for (let shift = 0; shift <= 3; shift++) {
    const {b, area, points} = latticeModel(shift);
    const expected = new Set();
    // Invert the matrix with columns (4, 1) and (b, 3) on every
    // integer coordinate in the displayed rectangle, independently
    // of the production model's coefficient enumeration.
    for (let x = -12; x <= 12; x++) {
      for (let y = -8; y <= 8; y++) {
        if ((3*x - b*y) % area === 0 && (4*y - x) % area === 0) {
          expected.add([280 + 21*x, 182 - 21*y].join(","));
        }
      }
    }
    assert.equal(points.length, expected.size, "shift " + shift);
    assert.deepEqual(new Set(points.map(point => point.join(","))), expected);
  }
  for (const invalid of [-1, 4, 1.5, NaN, "1"]) assert.throws(() => latticeModel(invalid), RangeError);
});

test("the research instrument explains the determinant without requiring JavaScript", () => {
  const page = renderEditorialPage("/research/");
  assert.match(page, /id="lattice-explanation"/);
  assert.match(page, /aria-describedby="lattice-explanation"/);
  assert.ok(page.includes("|4 × 3 − 1 × b| = |12 − b|"));
  assert.ok(page.includes("Cell area 10 square units"));
  assert.ok(page.includes("not a cryptographic security estimate or a quantum simulation"));
  assert.match(page, /id="lattice-unit-grid"/);
});

test("the public profile connects software, research, accessibility and writing while retaining the approved résumé", () => {
  const home = renderEditorialPage("/");
  const professional = renderEditorialPage("/professional/");
  const about = renderEditorialPage("/about/");
  const engineering = renderEditorialPage("/engineering/");
  const cv = renderEditorialPage("/resume/");
  const headline = "Independent software developer, researcher and writer";
  assert.ok(cv.includes(headline));
  assert.match(home, /download="Devon_Alan_Akins_Resume_2026-12-12.pdf"/);
  for (const page of [home, about]) assert.ok(page.includes("Independent software developer, researcher and writer"));
  assert.deepEqual([...home.matchAll(/class="pathway-([a-z]+)"/g)].map(([, id]) => id),
    ["research", "engineering", "writing", "education"]);
  for (const page of [home, professional, about, cv]) {
    assert.ok(page.includes("Nona Neuropsychology"));
  }
  for (const page of [home, professional, about]) assert.doesNotMatch(page, /CristyBreathe|IdeaFlow|DevonStation/);
  assert.doesNotMatch(engineering, /CristyBreathe|IdeaFlow|Independent apps/);
  assert.match(professional, /Undergraduate Biophysics Research Assistant/);
  assert.match(professional, /Independent Mathematics Tutor/);
  assert.match(professional, /Student leadership[\s\S]*The Bat Signal/);
  assert.match(home, /href="\/writing\/#learn"/);
  assert.match(renderEditorialPage("/writing/"), /id="learn"/);
  assert.doesNotMatch(cv, /CristyBreathe|IdeaFlow|DevonStation|ANEVUM|2023–2024|2025–2026/);
  for (const value of ["December 12, 2026", "DevonAkins.com", "Merit", "Superprof", "The Bat Signal", "Vite", "mathematical verification", "earlier edition", "Credential expired in 2022"]) assert.ok(cv.includes(value), value);
  assert.doesNotMatch(cv, /Nona Neuropsychology · 2026–Present/);
});
