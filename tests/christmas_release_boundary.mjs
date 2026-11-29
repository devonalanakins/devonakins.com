// Run after building the site and the isolated scrapbook preview.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import releasedAssets from "../.release/assets.mjs";
import worker from "../.release/worker.mjs";

const preview = new URL("../.artifacts/christmas-93/site/", import.meta.url);
const previewAssets = await readdir(new URL("assets/", preview));
assert.ok(previewAssets.some((name) => name.startsWith("winter-room-")));
assert.ok(previewAssets.some((name) => name.startsWith("book-")));
assert.match(await readFile(new URL("book/index.html", preview), "utf8"), /Sample letter/);
const releasedPaths = Object.keys(releasedAssets);
assert.ok(releasedPaths.includes("/index.html"));
assert.ok(releasedPaths.includes("/404/index.html"));
assert.ok(!releasedPaths.some((path) => /^\/(?:christmas-93|book)(?:\/|$)/.test(path)));
const sitemap = await readFile(new URL("../dist/sitemap.xml", import.meta.url), "utf8");
assert.doesNotMatch(sitemap, /christmas-93|\/book\/|\/family\/adventure\//);
for (const path of [
  "/christmas-93/", "/christmas-93/book/", "/book/",
  "/family/adventure/", "/family/adventure/book/", "/family/adventure/assets/entry.js",
  "/family/adventure/book.json",
  ...previewAssets.map((file) => "/assets/" + file),
]) {
  assert.ok(!Object.hasOwn(releasedAssets, path), path);
  const response = await worker.fetch(new Request("https://devonakins.com" + path), {}, {});
  assert.equal(response.status, 404, path);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
}
console.log("Release fence: the packaged Worker and sitemap exclude both preview pages and all preview assets.");
