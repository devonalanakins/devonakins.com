import assert from "node:assert/strict";
import test from "node:test";
import { chapters, wishes } from "../src/christmas/content.mjs";
import { renderBook, renderEntry } from "../src/christmas/pages.mjs";
import { parseProgress } from "../src/christmas/progress.ts";

test("the preview gives every chapter a plain, unique deep link and skips straight to the letter", () => {
  const entry = renderEntry();
  const book = renderBook();
  assert.equal(chapters.length, 6);
  assert.equal(new Set(chapters.map(({ id }) => id)).size, 6);
  assert.equal(wishes.length, 7);
  assert.match(entry, /href="\.\/book\/#under-the-mistletoe"/);
  assert.match(entry, /href="\.\/book\/#the-woman-behind-the-adventure"/);
  assert.match(entry, /data-unwrap type="button" hidden/);
  assert.match(book, /Sample letter/);
  assert.match(book, /href="\.\.\/#main"/);
  for (const { id } of chapters) {
    assert.match(id, /^[a-z-]+$/);
    assert.ok(book.includes('href="#' + id + '"'));
    assert.ok(book.includes('id="' + id + '"'));
    assert.ok(book.includes('data-collect="' + id + '"'));
  }
  for (const document of [entry, book]) {
    assert.match(document, /name="robots" content="noindex, nofollow, noarchive"/);
    assert.doesNotMatch(document, /<iframe|<audio|autoplay|<form|src="https?:/i);
  }
});

test("bookmark, keepsake, and wishlist persistence accept known IDs only", () => {
  const chapter = chapters[1].id;
  const wish = wishes[0].id;
  assert.deepEqual(parseProgress(JSON.stringify({
    bookmark: chapter, keepsakes: [chapter, chapter, 2, "<script>"], wishes: ["missing", wish, wish],
  })), { bookmark: chapter, keepsakes: [chapter], wishes: [wish] });
  for (const raw of [null, "bad json", "null", "false", "[]", '"text"',
    '{"bookmark":7,"keepsakes":{},"wishes":"family"}', " ".repeat(4097)]) {
    assert.deepEqual(parseProgress(raw), { bookmark: "", keepsakes: [], wishes: [] });
  }
});
