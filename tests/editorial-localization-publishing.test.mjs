import test from "node:test";
import assert from "node:assert/strict";
import { createEditorialSite, editorialCoverage, editorialPaths, prepareEditorialSource, renderEditorialSource } from "../src/editorial/pages.mjs";
import { editionSource } from "../src/editorial/editions.mjs";

const note = "/research/cryptographic-migration/";
const prefix = locale => locale === "ar" ? "اختبار " : "検証 ";
function fixture(path = note, locale = "ja", markup = renderEditorialSource(path)) {
  const source = editionSource(markup);
  const title = markup.match(/<title>([^<]+)<\/title>/)[1];
  const description = markup.match(/<meta name="description" content="([^"]+)"/)[1];
  const translated = text => prefix(locale) + source.units.find(unit => unit.text === text).plainText;
  return {
    schemaVersion: 2, locale, sourcePath: path, sourceRevision: source.revision,
    approved: true, translator: "Synthetic translation fixture", reviewer: "Independent test fixture",
    approval: "TEST ONLY — never add this record to the public manifest",
    title: translated(title), description: translated(description),
    parallelLabel: locale === "ar" ? "عرض النص الأصلي" : "英語の原文を表示",
    translation: source.units.map(unit => ({ id: unit.id, text: prefix(locale) + unit.plainText })),
  };
}

test("the real manifest reports original pages and unavailable translations separately from course listings", () => {
  const report = editorialCoverage();
  assert.equal(report.originalRoutes, 15);
  assert.equal(report.approvedTranslatedRoutes, 0);
  assert.deepEqual(report.completeTranslatedLocales, []);
  assert.equal(report.locales.length, 44);
  assert.equal(report.locales.find(locale => locale.locale === "en").availablePages, 15);
  for (const route of report.routes) {
    assert.match(route.sourceRevision, /^[a-f0-9]{64}$/);
    for (const edition of route.editions) {
      assert.equal(edition.status, edition.locale === "en" ? "original" : "unavailable");
      assert.equal(edition.route, edition.locale === "en" ? route.sourcePath : null);
      assert.equal(edition.original, route.sourcePath);
    }
  }
  assert.ok([...editorialPaths].every(path => !path.startsWith("/editions/")));
});

test("a reviewed fixture is exposed consistently in rendering, discovery, coverage, and reciprocal alternates", () => {
  const site = createEditorialSite([fixture()]);
  const path = "/editions/ja" + note;
  assert.ok(site.paths.has(path));
  const translated = site.render(path);
  assert.match(translated, /<html lang="ja"[^>]*dir="ltr"/);
  assert.ok(translated.includes('rel="canonical" href="https://devonakins.com' + path + '"'));
  assert.ok(translated.includes('property="og:url" content="https://devonakins.com' + path + '"'));
  assert.ok(site.render("/search/").includes('href="' + path + '"'));
  assert.ok(site.render("/languages/").includes('href="' + path + '"'));
  assert.match(site.render("/languages/"), /1 of 15 pages available/);
  assert.match(site.render("/languages/"), /Some reviewed pages available/);
  assert.match(translated, /href="\/research\/"[^>]*hreflang="en"[^>]*data-edition-fallback/);
  assert.match(translated, /EN links open pages in English/);
  for (const page of [site.render(note), translated]) {
    assert.ok(page.includes('hreflang="en" href="https://devonakins.com' + note + '"'));
    assert.ok(page.includes('hreflang="ja" href="https://devonakins.com' + path + '"'));
    assert.ok(page.includes('hreflang="x-default" href="https://devonakins.com' + note + '"'));
  }
  const sitemap = site.sitemap();
  assert.match(sitemap, /xmlns:xhtml="http:\/\/www.w3.org\/1999\/xhtml"/);
  assert.equal((sitemap.match(/hreflang="ja"/g) ?? []).length, 2);
  assert.ok(sitemap.includes('<loc>https://devonakins.com' + path + '</loc>'));
  assert.doesNotMatch(sitemap, /\/404\/|\/christmas\/|translation-drafts/);
  assert.equal(site.coverage().approvedTranslatedRoutes, 1);
  assert.deepEqual(site.coverage().completeTranslatedLocales, []);
});

test("incomplete, stale, unreviewed, or conflicting editions abort before discovery can be generated", () => {
  const record = fixture();
  for (const invalid of [
    {...record, approved: false}, {...record, reviewer: record.translator},
    {...record, sourceRevision: "0".repeat(64)},
    {...record, translation: record.translation.slice(1)},
    {...record, translation: [...record.translation, record.translation[0]]},
    {...record, title: "Unreviewed alternate headline"},
    {...record, description: "Unreviewed search description"},
  ]) assert.throws(() => createEditorialSite([invalid]));
  assert.throws(() => createEditorialSite([record, {...record, locale: "../../private"}]));
  assert.throws(() => createEditorialSite().render("/editions/ja" + note), /Unknown editorial source route/);
  const site = createEditorialSite([record]);
  site.paths.add("/unapproved/");
  assert.equal(site.paths.has("/unapproved/"), false);
  assert.doesNotMatch(site.sitemap(), /unapproved/);
  assert.throws(() => site.render("/unapproved/"), /Unknown editorial source route/);
  // No failed factory can mutate the shared public manifest.
  assert.equal(editorialCoverage().approvedTranslatedRoutes, 0);
});

test("bilingual markup preserves four stable pairs and a readable no-script default in RTL and CJK", () => {
  const expectedIds = ["retention-horizon", "quantum-assumptions", "primitive-roles", "reproduction-scope"];
  for (const locale of ["ar", "ja"]) {
    const site = createEditorialSite([fixture(note, locale)]);
    const page = site.render("/editions/" + locale + note);
    assert.match(page, /data-reader data-parallel/);
    assert.match(page, /data-parallel-toggle checked/);
    assert.equal((page.match(/class="edition-copy"/g) ?? []).length, 4);
    assert.equal((page.match(/class="edition-original" lang="en" dir="ltr"/g) ?? []).length, 4);
    for (const id of expectedIds) {
      assert.ok(page.includes('data-paragraph-id="' + id + '"'));
      assert.equal((page.match(new RegExp(' id="' + id + '"', "g")) ?? []).length, 1);
    }
    assert.ok(page.includes('href="https://csrc.nist.gov/pubs/fips/203/final"'));
    assert.match(page, /href="\/research\/cryptographic-migration\/" lang="en" dir="ltr">Read the English original/);
  }
});

test("translation records may be reordered without changing the complete rendered edition", () => {
  const record = fixture();
  const path = "/editions/ja" + note;
  const first = createEditorialSite([record]).render(path);
  const second = createEditorialSite([{...record, translation: [...record.translation].reverse()}]).render(path);
  assert.equal(first, second);
});

test("all fifteen routes can be authored and validated against one complete planned edition", () => {
  const paths = [...editorialPaths].filter(path => path !== "/404/");
  const plans = paths.map(path => {
    const {locale, sourcePath, title, description} = fixture(path);
    return {locale, sourcePath, title, description};
  });
  const records = plans.map(plan => fixture(plan.sourcePath, plan.locale, prepareEditorialSource(plan.sourcePath, plans)));
  const site = createEditorialSite(records);
  assert.deepEqual(site.coverage().completeTranslatedLocales, ["ja"]);
  assert.equal(site.coverage().approvedTranslatedRoutes, 15);
  for (const path of paths) {
    const translatedPath = "/editions/ja" + path;
    const page = site.render(translatedPath);
    assert.ok(site.paths.has(translatedPath));
    assert.ok(page.includes('rel="canonical" href="https://devonakins.com' + translatedPath + '"'));
    assert.match(page, /<html lang="ja"[^>]*dir="ltr"/);
    assert.equal((page.match(/<h1(?:\s|>)/g) ?? []).length, 1);
  }
  assert.equal((site.sitemap().match(/<url>/g) ?? []).length, 30);
  assert.match(site.render("/languages/"), /Complete reviewed edition/);
  const translatedSearch = site.render("/editions/ja/search/");
  assert.match(translatedSearch, /data-search-entry[^>]*lang="en"[^>]*translate="no"><h3><a[^>]*href="\/library\/">Library/);
  assert.match(translatedSearch, /data-search-entry[^>]*lang="ja"[^>]*translate="no"><h3><a[^>]*href="\/editions\/ja\/library\/">検証/);
  const translatedLanguages = site.render("/editions/ja/languages/");
  assert.match(translatedLanguages, /lang="ar" dir="rtl" translate="no">العربية<\/h3>/);
  assert.match(translatedLanguages, /lang="ja" dir="ltr" translate="no">日本語<\/h3>/);
  assert.match(translatedLanguages, /data-language-original href="\/" hreflang="en">検証 Open the English original/);
  assert.match(translatedLanguages, /data-language-path href="\/research\/" lang="en" dir="ltr" translate="no">AI-Assisted Quantum Cybersecurity/);
  assert.ok(site.render("/editions/ja" + note).includes('href="/editions/ja/languages/?from=%2Fresearch%2Fcryptographic-migration%2F"'));
  assert.match(site.render("/editions/ja" + note), /aria-label="検証 Languages" data-language-switch/);
  assert.doesNotMatch(site.render("/editions/ja" + note), /data-edition-fallback/);
  assert.equal(editorialCoverage().approvedTranslatedRoutes, 0);
});

test("authoring plans accept public catalog metadata only and cannot publish draft translations", () => {
  const {locale, sourcePath, title, description} = fixture();
  const plan = {locale, sourcePath, title, description};
  assert.match(prepareEditorialSource(note, [plan]), /<html lang="en"/);
  for (const invalid of [
    {...plan, translation: ["Draft text"]}, {...plan, approved: true},
    {...plan, sourcePath: "/private/"}, {...plan, locale: "../../de"},
    {...plan, title: "\u202eunreviewed"},
  ]) assert.throws(() => prepareEditorialSource(note, [invalid]), /Invalid editorial source plan/);
  assert.throws(() => prepareEditorialSource(note, [plan, plan]), /Duplicate editorial source plan/);
  assert.equal(editorialCoverage().approvedTranslatedRoutes, 0);
});

