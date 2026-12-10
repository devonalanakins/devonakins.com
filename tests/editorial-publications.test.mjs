import test from "node:test";
import assert from "node:assert/strict";
import { publications, validatePublications, renderRss, feedPaths, siteOrigin } from "../src/editorial/publications.mjs";
import { editorialPaths, renderEditorialPage } from "../src/editorial/pages.mjs";

const original = publications[0];
const other = {...original, id: "example-essay", path: "/journal/example-essay/", category: "journal", kind: "essay", title: "Example & reflection", excerpt: "A reader's test & review.", publishedAt: "2026-12-07"};

test("catalog is immutable and requires explicitly approved public-only records", () => {
  assert.ok(Object.isFrozen(publications));
  assert.ok(Object.isFrozen(original));
  assert.equal(publications.length, 1);
  for (const record of [
    {...original, approved: false}, {...original, approved: "true"},
    {...original, privateDraft: "fixture"}, {...original, category: "private"},
    {...original, path: "/family/archive/"}, {...original, path: "https://example.com"},
    {...original, id: "../archive"}, {...original, id: ["cryptographic-migration"]},
    {...original, originalLocale: "de"}, {...original, kind: "unknown"},
    {...original, title: "<script>alert(1)</script>"},
    {...original, excerpt: "bad\u0000data"}, {...original, title: "unpaired\uD800"},
    {...original, publishedAt: "2026-02-30"}, {...original, revisedAt: "2026-12-05"},
    null, Object.create(original),
  ]) assert.throws(() => validatePublications([record]), /Invalid or unapproved/);
  assert.throws(() => validatePublications([original, original]), /Invalid or unapproved/);
  assert.throws(() => validatePublications(Array(1)), /Invalid or unapproved/);
});

test("RSS uses stable canonical links, sorted publication dates, escaped text and category selection", () => {
  const all = renderRss("all", [original, other]);
  assert.ok(all.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.match(all, /<rss version="2.0"/);
  assert.match(all, /Example &amp; reflection/);
  assert.match(all, /A reader&apos;s test &amp; review\./);
  assert.ok(all.indexOf(other.path) < all.indexOf(original.path));
  assert.ok(all.includes('<guid isPermaLink="true">' + siteOrigin + original.path + '</guid>'));
  assert.ok(all.includes("Sun, 06 Dec 2026 00:00:00 GMT"));
  assert.equal((all.match(/<item>/g) || []).length, 2);
  const research = renderRss("research", [original, other]);
  assert.ok(research.includes(original.path));
  assert.ok(!research.includes(other.path));
  assert.ok(research.includes('href="' + siteOrigin + feedPaths.research + '" rel="self"'));
  assert.ok(!renderRss("all", []).includes("<item>"));
  assert.throws(() => renderRss("private"), RangeError);
  assert.throws(() => renderRss(["all"]), RangeError);
  assert.throws(() => renderRss("all", [{...original, approved: false}]), /Invalid or unapproved/);
});

test("discovery pages and feeds link only to cataloged public articles", () => {
  for (const path of ["/journal/", "/publications/"]) assert.ok(editorialPaths.has(path));
  for (const record of publications) {
    assert.ok(editorialPaths.has(record.path));
    assert.ok(renderEditorialPage(record.path).includes(record.title));
    for (const path of ["/journal/", "/publications/", "/research/", "/writing/"]) {
      const html = renderEditorialPage(path);
      assert.ok(html.includes(record.title), path);
      assert.ok(html.includes('href="' + record.path + '"'), path);
    }
  }
  for (const path of editorialPaths) {
    if (path === "/404/") continue;
    for (const feed of Object.values(feedPaths))
      assert.ok(renderEditorialPage(path).includes('href="' + feed + '"'), path);
  }
  assert.match(renderEditorialPage("/publications/"), /No public entries in this collection yet/);
  assert.ok(!editorialPaths.has("/journal/private-draft/"));
  assert.doesNotMatch(renderRss(), /The Genius Idiot|Trans Cosmic|privateDraft/);
});
