// Run after building the site and the isolated scrapbook preview.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import releasedAssets from "../.release/assets.mjs";
import worker from "../.release/worker.mjs";
import { verifyPublicChristmas } from "../scripts/verify-public-christmas.mjs";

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
const release = JSON.parse(await readFile(new URL("../.release/release.json", import.meta.url), "utf8"));
const get = (path, init) => worker.fetch(new Request("https://devonakins.com" + path, init), {}, {});
if (release.variant === "laboratory") {
  assert.ok(!releasedPaths.some(path => path.startsWith("/christmas/assets/winter-room-")));
  await verifyPublicChristmas(get);
  const { approvedPhotoMetadata } = await import("../src/christmas/public-photos.mjs");
  const media = new Map(approvedPhotoMetadata().map(({key,size,etag})=>[key,{size,etag}]));
  const bucket = {
    head: async key => media.get(key),
    get: async key => media.has(key) ? {...media.get(key), body:new Response("synthetic test only").body} : null,
  };
  const withMedia = (path,init) => worker.fetch(new Request("https://devonakins.com"+path,init),{CHRISTMAS_APPROVED_MEDIA:bucket},{});
  const book = await withMedia("/christmas/book/");
  assert.equal(book.status,200);
  assert.equal((await book.text()).match(/src="\/christmas\/photos\//g)?.length,6);
  assert.equal(book.headers.get("Cache-Control"),"no-store");
  assert.equal(book.headers.get("ETag"),null);
  for (const {key,size} of approvedPhotoMetadata()) {
    const image=await withMedia("/christmas/photos/"+key,{method:"HEAD"});
    assert.equal(image.status,200);
    assert.equal(image.headers.get("Content-Length"),String(size));
    assert.equal(image.headers.get("Content-Type"),"image/webp");
  }
  assert.equal((await withMedia("/christmas/photos/unapproved.webp")).status,404);
} else {
  for (const path of ["/christmas/", "/christmas/book/"]) {
    assert.equal((await get(path)).status, 404, path);
  }
}
console.log("Release fence: private and development paths are absent, and only Laboratory can serve the public arcade.");
