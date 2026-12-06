import test from "node:test";
import assert from "node:assert/strict";
import { editorialPaths, renderEditorialPage } from "../src/editorial/pages.mjs";
import { publicPortfolio } from "../src/public-portfolio.mjs";

test("editorial detail pages share canonical navigation and retain local landmarks", () => {
  for (const path of ["/resume/", "/about/", "/research/"]) {
    assert.ok(editorialPaths.has(path), path);
    const html = renderEditorialPage(path);
    assert.ok(html.includes('rel="canonical" href="https://devonakins.com' + path + '"'));
    assert.ok(html.includes('href="/work/#research"'));
    assert.ok(html.includes('href="/#professional"'));
    assert.ok(html.includes('href="/#contact"'));
    assert.ok(html.includes('href="/src/editorial/style.css"'));
    assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1);
    for (const match of html.matchAll(/href="#([^"]+)"/g))
      assert.ok(html.includes('id="' + match[1] + '"'), path + " " + match[1]);
  }
});
test("résumé uses the selected portrait without changing the downloadable credential document", () => {
  const html = renderEditorialPage("/resume/");
  assert.match(html, /\/editorial\/devon-portrait-576\.avif/);
  assert.doesNotMatch(html, /devon-resume-headshot\.webp/);
  assert.match(html, /Nonclinical Operations &amp; Technology Lead, Nona Neuropsychology/);
  assert.match(html, /href="\/professional\/devon-akins-resume\.pdf" download=/);
  assert.match(html, /Credential expired 2022/);
});
test("research index uses the editorial build and older models remain available", async () => {
  const html = renderEditorialPage("/research/");
  assert.ok(html.indexOf("Computational Cryptography") < html.indexOf("Neural criticality"));
  assert.match(html, /Neural criticality — parked research notes/);
  const get = (path) => publicPortfolio(new Request("https://devonakins.com" + path), { editorial:true });
  assert.equal(await get("/research/"), null);
  const archive = await get("/research/criticality/");
  assert.equal(archive.status, 200);
  assert.match(await archive.text(), /class="site-header"/);
  assert.equal(await get("/owner/"), null);
});
test("the public biography uses the current planned show name", () => {
  const html = renderEditorialPage("/about/");
  assert.match(html, /Open Lab Live/);
  assert.match(html, /planned podcast and livestream/);
  assert.doesNotMatch(html, /My podcast is named/);
});
