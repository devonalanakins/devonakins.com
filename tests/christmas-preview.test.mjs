import assert from "node:assert/strict";
import test from "node:test";
import { christmasCountdown } from "../src/christmas/countdown.mjs";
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

test("the countdown uses midnight in the reader's time zone and never reaches zero early", () => {
  const before = christmasCountdown(new Date(2026, 11, 24, 23, 59, 59, 950));
  assert.deepEqual(before, { isChristmas: false, targetYear: 2026, days: 0, hours: 0, minutes: 0, seconds: 1 });
  const earlier = christmasCountdown(new Date(2026, 11, 22, 20, 28, 15));
  assert.deepEqual(earlier, { isChristmas: false, targetYear: 2026, days: 2, hours: 3, minutes: 31, seconds: 45 });
});

test("Christmas Day shows a greeting, then the following day targets the next Christmas", () => {
  for (const hour of [0, 12, 23]) {
    const holiday = christmasCountdown(new Date(2026, 11, 25, hour));
    assert.deepEqual(holiday, { isChristmas: true, targetYear: 2026, days: 0, hours: 0, minutes: 0, seconds: 0 });
  }
  const after = christmasCountdown(new Date(2026, 11, 26));
  assert.deepEqual(after, { isChristmas: false, targetYear: 2027, days: 364, hours: 0, minutes: 0, seconds: 0 });
});

test("the static entry keeps Christmas Day, personal game references and an unrestricted letter link", () => {
  const entry = renderEntry();
  assert.match(entry, /<time datetime="12-25">December 25<\/time>/);
  assert.match(entry, /role="timer" aria-label="Time until Christmas" data-countdown-grid hidden/);
  for (const reference of ["Hammer Editor", "Half-Life", "Skyrim", "World of Warcraft", "Donkey Kong"]) {
    assert.ok(entry.includes(reference), reference);
  }
});

test("the public gift includes the inscription and published closing and rejects private content", () => {
  const publicMode = { publicEdition: true };
  const entry = renderEntry(undefined, publicMode);
  const sample = renderBook(undefined, publicMode);
  assert.ok(entry.includes('id="entry-title">Our Adventure<br> <em>Book</em>'));
  assert.ok(entry.includes('rel="canonical" href="https://devonakins.com/christmas/"'));
  assert.doesNotMatch(entry, /noindex|For my favorite adventure/);
  assert.match(sample, /Christmas dedication/);
  assert.match(sample, /There are still so many adventures left\./);
  assert.doesNotMatch(sample, /Dear you,|Being a more dependable partner/);
  assert.equal(sample.match(/You are the most beautiful girl in the world and I love you through m87 and back/g)?.length, 2);
  assert.equal(sample.match(/class="paper-theater"/g)?.length, 6);
  assert.match(sample, /The Hunger Games/);
  assert.match(sample, /Bring Me The Horizon/);
  assert.match(sample, /data-personal-adventure/);
  assert.doesNotMatch(entry, /data-unwrap-music|data-sound\b/);
  assert.match(sample, /data-gift-track/);
  assert.doesNotMatch(sample, /data-apple-player-toggle|<iframe|<audio|autoplay/);
  assert.match(sample, /noindex/);
  for (const renderer of [renderEntry, renderBook]) {
    assert.throws(() => renderer({ dedication: "Private placeholder" }, publicMode), /cannot be published/);
  }
});
