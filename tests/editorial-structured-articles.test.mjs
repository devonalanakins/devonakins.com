import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp, readFile, rm, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {execFileSync, spawnSync} from "node:child_process";
import {articleRevision, validateArticle} from "../src/editorial/article-content.mjs";
import {createEditorialSite, renderEditorialPage} from "../src/editorial/pages.mjs";
import {verifyArticleAsset} from "../scripts/editorial-publication-assets.mjs";
import {fixtureArticle, revisionBound, syntheticPdf, syntheticPlot} from "./editorial-article-fixtures.mjs";
import {latticeModel} from "../src/editorial/studies.mjs";

test("only reviewed sources participate in public article, catalog, search, sitemap and RSS derivation", () => {
  const fixtures = ["essay", "study-note", "paper", "blog-post", "book"].map(fixtureArticle);
  const site = createEditorialSite([], fixtures);
  const original = createEditorialSite([]);
  for (const {metadata} of fixtures) {
    assert.ok(site.paths.has(metadata.path));
    assert.match(site.render(metadata.path), /<meta property="og:type" content="article">/);
    assert.ok(site.render(metadata.path).includes("<meta property=\"article:modified_time\" content=\"2026-12-02\">"));
    assert.match(site.render(metadata.path), /<math display="block"[^>]+><mrow translate="no"><mn>1<\/mn>/);
    assert.match(site.render(metadata.path), /&lt;fictional-markup&gt;/);
    assert.match(site.render(metadata.path), /href="#cite-example-reference"/);
    assert.match(site.render(metadata.path), /href="#source-mention"/);
    assert.match(site.render("/search/"), /data-search-topics="fictional counting system"/);
    assert.match(site.render(metadata.path), /Version history/);
    for (const surface of ["/journal/", "/writing/", "/publications/", "/search/", "/library/"])
      assert.ok(site.render(surface).includes(metadata.path), surface);
    assert.ok(site.sitemap().includes(metadata.path));
    assert.ok(site.rss("all").includes(metadata.path));
    assert.equal(site.rss("research").includes(metadata.path), metadata.category === "research");
    assert.equal(site.render("/books/").includes(metadata.path), metadata.kind === "book");
    assert.ok(!original.paths.has(metadata.path));
    assert.ok(!original.rss("all").includes(metadata.path));
    assert.ok(!renderEditorialPage("/search/").includes(metadata.path));
  }
  assert.ok(site.rss("all").includes('<guid isPermaLink="true">https://devonakins.com/research/cryptographic-migration/</guid>'));
});

test("structured content rejects stale approval, unsafe links, extra markup fields and route collisions", () => {
  const source = fixtureArticle();
  assert.equal(validateArticle(source).review.revision, articleRevision(source));
  for (const [change, error] of [
    [record => { record.metadata.title += " changed"; }, /revision mismatch/],
    [record => { record.review.revision = "0".repeat(64); }, /revision mismatch/],
    [record => { record.review = null; }, /Missing approval/],
    [record => { record.metadata.approved = false; }, /explicit private draft/],
  ]) {
    const record = structuredClone(source);
    change(record);
    assert.throws(() => validateArticle(record), error);
  }
  for (const change of [
    record => { record.body.citations[0].url = "javascript:alert(1)"; },
    record => { record.body.sections[0].blocks[0] = {type: "html", text: "<script>"}; },
    record => { record.body.sections[1].id = "references"; },
    record => { record.body.sections[1].id = record.body.sections[0].id; },
    record => { record.body.assets[0].file = "../secret.png"; },
    record => { record.body.assets.shift(); },
    record => { record.body.citations.length = 0; },
    record => { record.body.topics.push("fictional-counting-system"); },
    record => { record.body.versions[0].date = "2026-02-31"; },
  ]) {
    const record = structuredClone(source);
    change(record);
    assert.throws(() => validateArticle(revisionBound(record)));
  }
  assert.throws(() => createEditorialSite([], [source, source]), /Invalid or unapproved/);
  const collision = fixtureArticle("book");
  collision.metadata = {...collision.metadata, id: "the-genius-idiot", path: "/books/the-genius-idiot/"};
  assert.throws(() => createEditorialSite([], [revisionBound(collision)]), /route collision/);
});

test("publication assets match approved bytes and the figure dimensions", async () => {
  const directory = await mkdtemp(join(tmpdir(), "article-assets-"));
  try {
    const {assets} = fixtureArticle().body;
    const pdf = join(directory, assets[1].file);
    const figure = join(directory, assets[0].file);
    await writeFile(pdf, syntheticPdf);
    await writeFile(figure, syntheticPlot);
    assert.deepEqual(await verifyArticleAsset(pdf, assets[1]), syntheticPdf);
    assert.deepEqual(await verifyArticleAsset(figure, assets[0], [{width: 1, height: 1}]), syntheticPlot);
    await assert.rejects(verifyArticleAsset(figure, assets[0], [{width: 2, height: 1}]), /dimensions/);
    await writeFile(pdf, Buffer.from("%PDF-modified"));
    await assert.rejects(verifyArticleAsset(pdf, assets[1]), /reviewed bytes/);
  } finally {
    await rm(directory, {recursive: true, force: true});
  }
});

test("private authoring preview stays outside public routes and writes without overwriting", async () => {
  const directory = await mkdtemp(join(tmpdir(), "article-author-"));
  const script = "scripts/editorial-author.mjs";
  const run = (...args) => execFileSync(process.execPath, [script, ...args], {encoding: "utf8"});
  try {
    const file = join(directory, "draft.json");
    const preview = join(directory, "preview.html");
    run("template", file, "essay", "test-draft", "2026-12-11");
    const draft = JSON.parse(await readFile(file, "utf8"));
    assert.equal(draft.metadata.approved, false);
    const report = JSON.parse(run("preview", file, preview));
    assert.equal(report.canonical, "https://devonakins.com/journal/test-draft/");
    assert.match(report.prospectiveRevision, /^[0-9a-f]{64}$/);
    assert.match(await readFile(preview, "utf8"), /Private draft for review/);
    assert.equal(spawnSync(process.execPath, [script, "preview", file, preview]).status, 1);
    assert.equal(spawnSync(process.execPath, [script, "template", "blocked.json", "essay", "test-draft", "2026-12-11"]).status, 1);
    assert.throws(() => createEditorialSite([], [draft]), /explicit private draft/);
  } finally {
    await rm(directory, {recursive: true, force: true});
  }
});

test("spatial lattice coordinates match the inverse basis and the exact 2D projection for every basis", () => {
  for (const b of [2, 3, 4, 5]) {
    const state = latticeModel(b - 2);
    const expected = [];
    const det = 12 - b;
    for (let y = -8; y <= 8; y++) {
      for (let x = -12; x <= 12; x++) {
        if ((3 * x - b * y) % det === 0 && (4 * y - x) % det === 0) expected.push([x, y]);
      }
    }
    assert.deepEqual(state.coordinates.map(String).sort(), expected.map(String).sort());
    assert.deepEqual(state.points, state.coordinates.map(([x, y]) => [280 + 21 * x, 182 - 21 * y]));
    assert.equal(state.area, det);
  }
});
