import test from "node:test";
import assert from "node:assert/strict";
import { approvedEditions, editionSource, indexEditions, renderReviewedEdition } from "../src/editorial/editions.mjs";
import { languageTargets } from "../src/editorial/languages.mjs";
import { editorialPaths, renderEditorialPage } from "../src/editorial/pages.mjs";

const source = '<html lang="en" id="top"><title>Title</title><p data-reader-paragraph>Original text</p><a aria-label="Go to research" href="/research/#lattice">Research</a></html>';
const record = {
  locale: "ar", sourcePath: "/research/", sourceRevision: editionSource(source).revision,
  translator: "Synthetic translator", reviewer: "Synthetic reviewer", approval: "Synthetic approval",
  approved: true, title: "عنوان", description: "مقدمة", parallelLabel: "النص الأصلي",
  translation: ["عنوان", "النص <em> & الترجمة", "فتح البحث", "البحث"],
};

test("reviewed editions preserve anchors, escape text, configure RTL, and pair original paragraphs", () => {
  const editions = indexEditions([record], editorialPaths);
  const edition = editions.get("/editions/ar/research/");
  const page = renderReviewedEdition(source, edition, editions);
  assert.match(page, /lang="ar" dir="rtl"/);
  assert.match(page, /النص &lt;em&gt; &amp; الترجمة/);
  assert.match(page, /class="edition-original" lang="en" dir="ltr">Original text/);
  assert.match(page, /aria-label="فتح البحث" href="\/editions\/ar\/research\/#lattice"/);
  assert.throws(() => renderReviewedEdition(source.replace("Original text", "Changed text"), edition, editions), /source revision/);
  assert.throws(() => renderReviewedEdition(source, {...edition, translation: ["Incomplete"]}, editions), /incomplete/);
});

test("the directory distinguishes a course listing from a reviewed website edition", () => {
  assert.deepEqual(approvedEditions, []);
  const route = renderEditorialPage("/languages/");
  assert.match(route, /English original/);
  assert.match(route, /Translation unavailable/);
  assert.match(route, /Course availability unconfirmed/);
  assert.doesNotMatch(route, /hreflang=|href="\/editions\//);
  assert.match(route, /lang="yue-Hant" dir="ltr">粵語/);
  assert.match(route, /lang="zh-Hans" dir="ltr">简体中文/);
  assert.equal(new Set(languageTargets.map(target => target.locale)).size, languageTargets.length);
  for (const {locale} of languageTargets) assert.equal(Intl.getCanonicalLocales(locale)[0], locale);
  for (const invalid of [
    {...record, approved: false}, {...record, reviewer: record.translator},
    {...record, locale: "../../fr"}, {...record, sourcePath: "/private/"},
    {...record, translation: ["\u202e"]},
  ]) assert.throws(() => indexEditions([invalid], editorialPaths), /Invalid public edition/);
});
