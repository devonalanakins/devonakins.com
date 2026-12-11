import test from "node:test";
import assert from "node:assert/strict";
import {gzipSync} from "node:zlib";
import {createHandler} from "../src/worker.mjs";
import {approvedPhotoMetadata} from "../src/christmas/public-photos.mjs";

const origin = "https://devonakins.com";
const photo = approvedPhotoMetadata()[0];
const photoPath = "/christmas/photos/" + photo.key;
const stale = {type:"text/html; charset=utf-8", etag:'"stale"', gzip:gzipSync("synthetic stale seasonal content").toString("base64")};
const assets = {"/christmas/index.html":stale, "/christmas/book/index.html":stale, "/christmas/assets/old.js":stale, "/404/index.html":stale};

test("editorial retirement rejects old static assets and approved photo objects before accessing storage", async () => {
  let accesses = 0;
  const bucket = {
    async head(){ accesses++; return photo; },
    async get(){ accesses++; return {...photo, body:new Response("synthetic photograph").body}; },
  };
  const handler = createHandler(assets, {variant:"editorial"}, {laboratoryCandidate:true});
  const paths = ["/christmas", "/christmas/", "/christmas/index.html", "/christmas/book/",
    "/christmas/assets/old.js", photoPath, "/%63hristmas/book/", "/christmas%2Fbook/", "/CHRISTMAS/"];
  for (const path of paths) {
    for (const method of ["GET","HEAD"]) {
      const response = await handler.fetch(new Request(origin + path + "?old=1", {
        method, headers:{"If-None-Match":'"stale"'}
      }), {CHRISTMAS_APPROVED_MEDIA:bucket});
      assert.equal(response.status, 404, method + " " + path);
      assert.equal(response.headers.get("cache-control"), "no-store");
      assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
      assert.equal(await response.text(), method === "GET" ? "Not found" : "");
    }
  }
  assert.equal(accesses, 0);
  const oldHandler = createHandler(assets, {variant:"computational"}, {laboratoryCandidate:true});
  const oldPhoto = await oldHandler.fetch(new Request(origin + photoPath, {method:"HEAD"}), {CHRISTMAS_APPROVED_MEDIA:bucket});
  assert.equal(oldPhoto.status, 200);
  assert.equal(accesses, 1);
  const oldPage = await oldHandler.fetch(new Request(origin + "/christmas/"));
  assert.equal(oldPage.status, 200);
  assert.equal(await oldPage.text(), "synthetic stale seasonal content");
});
