import test from "node:test";
import assert from "node:assert/strict";
import { approvedEditions, editionRoute, editionSource, indexEditions, renderReviewedEdition, validateEditionSource } from "../src/editorial/editions.mjs";
import { languageTargets } from "../src/editorial/languages.mjs";
import { editorialPaths, renderEditorialPage } from "../src/editorial/pages.mjs";

const document = (body, extraHead = "") => `<!doctype html><html lang="en" id="top"><head>
  <title>Title</title><meta name="description" content="Summary">
  <meta property="og:title" content="Title"><meta property="og:description" content="Summary">
  ${extraHead}</head><body><main id="main-content">${body}</main></body></html>`;
const source = document('<p id="opening" data-reader-paragraph>Original text</p><a aria-label="Go to research" href="/research/#lattice">Research</a>');
const words = new Map([
  ["Title", "عنوان"], ["Summary", "مقدمة"], ["Original text", "النص <em> & الترجمة"],
  ["Go to research", "فتح البحث"], ["Research", "البحث"],
]);

// Synthetic records exercise the publishing boundary; they are never added to
// the public manifest and are not representations of reviewed translations.
function recordFor(markup, overrides = {}) {
  const snapshot = editionSource(markup);
  return {
    schemaVersion: 2, approved: true, locale: "ar", sourcePath: "/research/", sourceRevision: snapshot.revision,
    translator: "Synthetic translator", reviewer: "Synthetic reviewer", approval: "Synthetic approval",
    title: "عنوان", description: "مقدمة", parallelLabel: "النص الأصلي",
    translation: snapshot.units.map(unit => ({id: unit.id, text: words.get(unit.plainText) ?? unit.plainText})),
    ...overrides,
  };
}

function render(markup, record = recordFor(markup)) {
  const editions = indexEditions([record], editorialPaths);
  const edition = [...editions.values()][0];
  return renderReviewedEdition(markup, edition, editions);
}

test("reviewed editions escape translations, configure RTL, and preserve localized anchors", () => {
  const page = render(source);
  assert.match(page, /<html lang="ar" id="top" dir="rtl">/);
  assert.match(page, /<title>عنوان<\/title>/);
  assert.match(page, /<meta name="description" content="مقدمة">/);
  assert.match(page, /النص &lt;em&gt; &amp; الترجمة/);
  assert.doesNotMatch(page, /<em> & الترجمة/);
  assert.match(page, /data-paragraph-id="opening"/);
  assert.match(page, /class="edition-original" lang="en" dir="ltr">Original text/);
  assert.match(page, /aria-label="فتح البحث" href="\/editions\/ar\/research\/#lattice"/);
});

test("the recovered study retains its source fingerprint and gains stable paragraph identities", () => {
  const snapshot = editionSource(renderEditorialPage("/research/cryptographic-migration/"));
  assert.equal(snapshot.revision, "add972acc8f9cef509d0356e80b04f01f75a16ac83fe00d3f63f686afe9637e1");
  assert.equal(snapshot.units.length, 89);
  assert.equal(new Set(snapshot.units.map(unit => unit.id)).size, 89);
  assert.deepEqual(snapshot.units.filter(unit => unit.kind === "reader-paragraph").map(unit => unit.paragraphId),
    ["retention-horizon", "quantum-assumptions", "primitive-roles", "reproduction-scope"]);
});

test("unit identities survive sibling insertion and reordering, but old source approval does not", () => {
  const first = '<p id="first" data-reader-paragraph>First paragraph</p>';
  const second = '<p data-translation-id="second" data-reader-paragraph>Second paragraph</p>';
  const before = document(first + second);
  const reordered = document(second + first);
  const inserted = document('<aside id="extra">Extra explanation</aside>' + first + second);
  const original = editionSource(before);
  for (const markup of [reordered, inserted]) {
    const changed = editionSource(markup);
    for (const text of ["First paragraph", "Second paragraph"]) {
      assert.equal(changed.units.find(unit => unit.text === text).id, original.units.find(unit => unit.text === text).id);
    }
    assert.notEqual(changed.revision, original.revision);
    assert.throws(() => validateEditionSource(markup, recordFor(before)), /source revision/);
  }
});

test("translation array order cannot reassign text to the wrong source unit", () => {
  const record = recordFor(source);
  assert.equal(render(source, {...record, translation: [...record.translation].reverse()}), render(source, record));
});

test("missing, duplicate, foreign, sparse, and malformed translation units fail closed", () => {
  const record = recordFor(source);
  const missing = {...record, translation: record.translation.slice(1)};
  const foreign = {...record, translation: [{id: "foreign:text:123", text: "Unrelated"}, ...record.translation.slice(1)]};
  for (const invalid of [missing, foreign]) {
    assert.throws(() => validateEditionSource(source, invalid), /incomplete|foreign/);
    assert.throws(() => render(source, invalid), /incomplete|foreign/);
  }
  for (const translation of [
    [record.translation[0], ...record.translation],
    [...record.translation, {id: record.translation[0].id, text: "Conflicting translation"}],
    [null], [Object.assign(Object.create(null), record.translation[0])], Array(3),
    [{...record.translation[0], unknown: "Unreviewed field"}],
    [{id: record.translation[0].id, text: "\u202e"}],
    [{id: record.translation[0].id, text: "\ud800"}],
  ]) assert.throws(() => indexEditions([{...record, translation}], editorialPaths), /Invalid public edition|Duplicate/);
});

test("source identity binds link targets even when the legacy text fingerprint is unchanged", () => {
  const changed = source.replace('href="/research/#lattice"', 'href="/about/#lattice"');
  assert.equal(editionSource(changed).revision, editionSource(source).revision);
  assert.throws(() => validateEditionSource(changed, recordFor(source)), /foreign/);
  assert.throws(() => validateEditionSource(source.replace('id="opening"', 'id="different"'), recordFor(source)), /foreign/);
});

test("public records require an explicit schema migration and independent review metadata", () => {
  const record = recordFor(source);
  for (const invalid of [
    {...record, schemaVersion: 1}, {...record, schemaVersion: undefined},
    {...record, translation: record.translation.map(unit => unit.text)},
  ]) assert.throws(() => indexEditions([invalid], editorialPaths), /schemaVersion 2.*migration/);
  for (const invalid of [
    null, undefined, [], Object.assign(Object.create(null), record),
    {...record, approved: false}, {...record, reviewer: null}, {...record, approval: ""}, {...record, reviewer: "\u200b"},
    {...record, reviewer: record.translator}, {...record, reviewer: "SYNTHETIC TRANSLATOR"},
    {...record, reviewer: "Ｓynthetic translator"}, {...record, reviewer: "Synthetic\u200b translator"},
    {...record, locale: "../../fr"}, {...record, locale: "en"},
    {...record, sourcePath: "/private/"}, {...record, sourcePath: "/404/"}, {...record, sourcePath: null},
    {...record, sourceRevision: "not-a-revision"}, {...record, parallelLabel: ""},
  ]) assert.throws(() => indexEditions([invalid], editorialPaths), /Invalid public edition/);
  assert.throws(() => indexEditions(null, editorialPaths), /registry/);
  assert.throws(() => indexEditions([record], null), /registry/);
  assert.throws(() => renderReviewedEdition(source, {...record, approved: false}, new Map()), /Invalid public edition/);
  assert.throws(() => validateEditionSource(source, {...record, reviewer: record.translator}), /independent translation review/);
});

test("indexed records are canonical immutable copies, including translation units", () => {
  const record = recordFor(source, {locale: "ZH-hans"});
  const indexed = indexEditions([record], editorialPaths).get("/editions/zh-hans/research/");
  assert.equal(indexed.locale, "zh-Hans");
  assert.equal(indexed.language.locale, "zh-Hans");
  assert.ok(Object.isFrozen(indexed));
  assert.ok(Object.isFrozen(indexed.translation));
  assert.ok(indexed.translation.every(Object.isFrozen));
  const text = indexed.translation[0].text;
  record.translation[0].text = "Mutated after approval";
  record.translation.reverse();
  assert.equal(indexed.translation[0].text, text);
  assert.throws(() => { indexed.translation[0].text = "Replacement"; }, TypeError);
  const arabic = recordFor(source);
  assert.throws(() => indexEditions([arabic, {...arabic, locale: "AR"}], editorialPaths), /Duplicate public edition/);
});

test("catalog title and description must match complete translated document metadata", () => {
  const record = recordFor(source);
  for (const changed of [{title: "Conflicting title"}, {description: "Conflicting summary"}])
    assert.throws(() => validateEditionSource(source, {...record, ...changed}), /metadata conflicts/);
  for (const field of ["og:title", "og:description"]) {
    const translation = record.translation.map(unit => unit.id.includes("/metadata:" + field + ":")
      ? {...unit, text: "Conflicting social metadata"} : unit);
    assert.throws(() => validateEditionSource(source, {...record, translation}), /metadata conflicts/);
  }
  const missing = source.replace('<meta name="description" content="Summary">', "");
  assert.throws(() => validateEditionSource(missing, recordFor(missing)), /metadata conflicts/);
  const svg = source.replace("</main>", '<svg><title id="diagram-title">Diagram description</title></svg></main>');
  assert.doesNotThrow(() => validateEditionSource(svg, recordFor(svg)));
  assert.match(render(svg), /<title id="diagram-title">Diagram description<\/title>/);
});

test("bilingual paragraphs keep complete inline markup and original English links", () => {
  const markup = document('<p id="inline" data-reader-paragraph>Read &amp; learn <a aria-label="Open &quot;lattice&quot;" href="/research/#lattice">the <em id="keyword">lattice</em></a> before <strong>proceeding</strong>.</p>');
  const record = recordFor(markup);
  const translations = new Map([
    ["Read & learn", "اقرأ <script> & تعلّم"], ["Open \"lattice\"", "فتح الشبكة"],
    ["the", "هذه"], ["lattice", "الشبكة"], ["before", "قبل"], ["proceeding", "المتابعة"],
  ]);
  record.translation = editionSource(markup).units.map(unit =>
    ({id: unit.id, text: translations.get(unit.plainText) ?? words.get(unit.plainText) ?? unit.plainText}));
  const page = render(markup, record);
  const copies = /<span class="edition-copy">([^]*?)<\/span><span class="edition-original" lang="en" dir="ltr">([^]*?)<\/span>/.exec(page);
  assert.ok(copies);
  assert.equal((page.match(/class="edition-copy"/g) ?? []).length, 1);
  assert.equal((page.match(/class="edition-original"/g) ?? []).length, 1);
  assert.match(copies[1], /اقرأ &lt;script&gt; &amp; تعلّم/);
  assert.match(copies[1], /href="\/editions\/ar\/research\/#lattice">هذه <em id="keyword">الشبكة<\/em><\/a> قبل <strong>المتابعة<\/strong>\./);
  assert.match(copies[2], /Read &amp; learn/);
  assert.match(copies[2], /aria-label="Open &quot;lattice&quot;" href="\/research\/#lattice">the <em id="edition-original-[a-f0-9]+-keyword">lattice<\/em><\/a> before <strong>proceeding<\/strong>\./);
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(editionSource(markup).units.filter(unit => unit.kind === "reader-paragraph").every(unit => unit.paragraphId === "inline"));
});

test("source character references become plain translation text and are escaped once", () => {
  const contents = 'A &amp; B &lt; C &quot;quoted&quot; &#39;single&#39; &#x1F30D; &nbsp;end';
  const markup = document('<p id="entities" data-reader-paragraph>' + contents + '</p>');
  const paragraph = editionSource(markup).units.find(unit => unit.paragraphId === "entities");
  assert.equal(paragraph.text, contents);
  assert.equal(paragraph.plainText, 'A & B < C "quoted" \'single\' 🌍 \u00a0end');
  const page = render(markup);
  assert.match(page, /class="edition-copy">A &amp; B &lt; C &quot;quoted&quot; &#39;single&#39; 🌍 \u00a0end<\/span>/);
  assert.ok(page.includes('class="edition-original" lang="en" dir="ltr">' + contents + '</span>'));
  assert.doesNotMatch(page, /&amp;amp;|&amp;lt;|&amp;quot;/);
  for (const entity of ["&unknown;", "&#0;", "&#xD800;", "&#x110000;"])
    assert.throws(() => editionSource(document('<p>' + entity + '</p>')), /Unsupported.*character reference/);
});

test("parallel copies keep their own inline ID references and can be omitted", () => {
  const markup = document('<p id="linked-label" data-reader-paragraph><a href="#keyword" aria-labelledby="keyword">Jump</a> to <em id="keyword">lattice</em>.</p>');
  const page = render(markup);
  const original = /<span class="edition-original" lang="en" dir="ltr">([^]*?)<\/span>/.exec(page)?.[1];
  assert.ok(original);
  const copiedId = /<em id="([^"]+)">/.exec(original)?.[1];
  assert.ok(copiedId.startsWith("edition-original-"));
  assert.ok(original.includes(`href="#${copiedId}" aria-labelledby="${copiedId}"`));
  assert.ok(page.includes('<a href="#keyword" aria-labelledby="keyword">Jump</a>'));
  assert.doesNotMatch(render(source, recordFor(source, {parallelLabel: undefined})), /edition-original|data-paragraph-id|Original text/);
});

test("partial locale navigation identifies English originals without rewriting private or external links", () => {
  const markup = document('<p id="navigation" data-reader-paragraph>Read <a href="/about/?view=summary&amp;mode=full#contact">About</a>.</p>' +
    '<a aria-label="Find books" href="/books/#author"><svg aria-hidden="true"></svg></a>' +
    '<a href="/research/#lattice">Research</a><a href="#navigation">In this page</a>' +
    '<a href="https://example.com/research/">External</a><a href="//example.com/about/">External host</a>' +
    '<a href="/about/" download>Download</a><a href="/unlisted/">Unlisted</a>');
  const record = recordFor(markup);
  const editions = indexEditions([record], editorialPaths);
  const page = renderReviewedEdition(markup, [...editions.values()][0], editions, editorialPaths);
  assert.match(page, /href="\/about\/\?view=summary&amp;mode=full#contact" hreflang="en" data-edition-fallback="">About <span class="edition-fallback" lang="en" dir="ltr">EN<\/span>/);
  assert.match(page, /aria-label="Find books — English" href="\/books\/#author" hreflang="en" data-edition-fallback=""/);
  assert.match(page, /href="\/editions\/ar\/research\/#lattice">البحث<\/a>/);
  assert.equal((page.match(/data-edition-fallback=/g) ?? []).length, 2);
  assert.ok(page.includes('<a href="#navigation">In this page</a>'));
  assert.ok(page.includes('<a href="https://example.com/research/">External</a>'));
  assert.ok(page.includes('<a href="//example.com/about/">External host</a>'));
  assert.ok(page.includes('<a href="/about/" download>Download</a>'));
  assert.ok(page.includes('<a href="/unlisted/">Unlisted</a>'));
  const original = /<span class="edition-original" lang="en" dir="ltr">([^]*?)<\/span>/.exec(page)?.[1];
  assert.ok(original.includes('<a href="/about/?view=summary&amp;mode=full#contact">About</a>'));
  assert.doesNotMatch(original, /edition-fallback|hreflang=/);

  const complete = indexEditions([record, {...record, sourcePath: "/about/"}, {...record, sourcePath: "/books/"}], editorialPaths);
  const translated = renderReviewedEdition(markup, complete.get("/editions/ar/research/"), complete, editorialPaths);
  assert.doesNotMatch(translated, /edition-fallback|— English/);
  assert.match(translated, /href="\/editions\/ar\/about\/\?view=summary&amp;mode=full#contact"/);
  assert.match(translated, /href="\/editions\/ar\/books\/#author"/);
  assert.ok(translated.includes('<a href="/about/" download>Download</a>'));
});

test("explicit no-translation scopes preserve catalog language, content, attributes, and destinations", () => {
  const protectedMarkup = '<article id="catalog" translate="no" lang="en" dir="ltr"><h3><a aria-label="Read Library" href="/library/">Library</a></h3><p>English original</p></article>' +
    '<p id="autonyms" translate="no"><span lang="de">Deutsch</span><span lang="en">English</span><span lang="ja">日本語</span></p>';
  const markup = document(protectedMarkup + '<section id="translated" lang="en" dir="ltr"><h2>Research</h2></section>');
  const snapshot = editionSource(markup);
  for (const untouched of ["Library", "Read Library", "English original", "Deutsch", "English", "日本語"])
    assert.ok(snapshot.units.every(unit => unit.text !== untouched));
  const record = recordFor(markup);
  const editions = indexEditions([record], editorialPaths);
  const page = renderReviewedEdition(markup, [...editions.values()][0], editions, editorialPaths);
  assert.ok(page.includes(protectedMarkup));
  assert.match(page, /<section id="translated" lang="ar" dir="rtl"><h2>البحث<\/h2><\/section>/);
  assert.doesNotMatch(page, /edition-fallback|href="\/editions\/ar\/library\//);

  const drifted = markup.replace("English original", "Changed catalog record");
  assert.notEqual(editionSource(drifted).revision, snapshot.revision);
  assert.throws(() => validateEditionSource(drifted, record), /source revision/);
  const unprotected = editionSource(markup.replaceAll(' translate="no"', ""));
  const protectedUnit = unprotected.units.find(unit => unit.text === "Library");
  assert.ok(protectedUnit);
  assert.throws(() => validateEditionSource(markup, {...record,
    translation: [...record.translation, {id: protectedUnit.id, text: "غير مسموح"}],
  }), /foreign/);
});

test("intentional English-original actions retain their destination while translating their labels", () => {
  const markup = document('<a id="original-language" data-language-original hreflang="en" href="/">Open English original</a>');
  const record = recordFor(markup);
  const label = editionSource(markup).units.find(unit => unit.text === "Open English original");
  record.translation = record.translation.map(unit => unit.id === label.id ? {...unit, text: "افتح الأصل الإنجليزي"} : unit);
  const editions = indexEditions([record, {...record, sourcePath: "/"}], editorialPaths);
  const page = renderReviewedEdition(markup, editions.get("/editions/ar/research/"), editions, editorialPaths);
  assert.ok(page.includes('<a id="original-language" data-language-original hreflang="en" href="/">افتح الأصل الإنجليزي</a>'));
  assert.doesNotMatch(page, /href="\/editions\/ar\/"|edition-fallback/);
});

test("source ambiguity and malformed HTML cannot silently bind a translation to a different unit", () => {
  for (const body of [
    '<p id="same">One</p><p id="same">Two</p>',
    '<p id="same">One</p><p id="s&#97;me">Two</p>',
    '<p data-translation-id="same">One</p><p data-translation-id="same">Two</p>',
    '<p>Repeated</p><p>Repeated</p>',
    '<p id="first" id="second">Conflicting identity</p>',
    '<p><em>Unclosed inline tag</p>', '<p>Unescaped 3 < 5</p>',
  ]) assert.throws(() => editionSource(document(body)), /Duplicate|Ambiguous|Unbalanced|Unsupported/);
});

test("trusted scripts and styles are preserved and excluded from translation units", () => {
  const script = '<script>const sample = "<b>"; console.log(sample);</script>';
  const style = '<style>.example::after { content: "<marker>"; }</style>';
  const markup = document('<p id="opening">Original text</p>', script + style);
  const snapshot = editionSource(markup);
  assert.ok(snapshot.units.every(unit => !unit.text.includes("console.log") && !unit.text.includes("content:")));
  const page = render(markup);
  assert.ok(page.includes(script));
  assert.ok(page.includes(style));
});

test("the directory distinguishes course listings from approved website editions", () => {
  assert.deepEqual(approvedEditions, []);
  const route = renderEditorialPage("/languages/");
  assert.match(route, /English original/);
  assert.match(route, /Translation unavailable/);
  assert.match(route, /Course availability unconfirmed/);
  assert.doesNotMatch(route, /<link\b[^>]*\bhreflang=|href="\/editions\//);
  assert.match(route, /data-language-original href="\/" hreflang="en"/);
  assert.match(route, /lang="yue-Hant" dir="ltr" translate="no">粵語/);
  assert.match(route, /lang="zh-Hans" dir="ltr" translate="no">简体中文/);
  assert.equal(new Set(languageTargets.map(target => target.locale)).size, languageTargets.length);
  for (const {locale} of languageTargets) assert.equal(Intl.getCanonicalLocales(locale)[0], locale);
  assert.equal(editionRoute("zh-Hans", "/research/"), "/editions/zh-hans/research/");
});
