import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import worker from "../src/christmas/private-worker.mjs";
import { readPrivateBook } from "../src/christmas/private-content.mjs";
import {
  audioKey, authorizedContext, fixtureEnv, fixtureManifest, imageKey, objectPrefix, origin, path, unlistedKey,
} from "./fixtures/christmas-private.mjs";

function memoryBucket(initial) {
  const files = new Map(Object.entries(initial));
  const operations = [];
  const metadata = (name) => files.has(name) ? {
    size: files.get(name).length,
    etag: createHash("sha256").update(files.get(name)).digest("hex"),
  } : null;
  return {
    operations, files,
    async head(name) {
      operations.push(["head", name]);
      return metadata(name);
    },
    async get(name, options) {
      operations.push(["get", name]);
      const info = metadata(name);
      if (!info) return null;
      if (options && options.onlyIf.etagMatches !== info.etag) return info;
      const range = options?.range;
      const data = files.get(name);
      const bytes = range ? data.slice(range.offset, range.offset + range.length) : data;
      return { ...info, range, body: new Response(bytes).body, json: async () => JSON.parse(bytes) };
    },
  };
}

const sample = () => memoryBucket({
  [objectPrefix + "book.json"]: Buffer.from(JSON.stringify(fixtureManifest())),
  [objectPrefix + "media/" + imageKey]: Buffer.from("image bytes"),
  [objectPrefix + "media/" + unlistedKey]: Buffer.from("unlisted object"),
  [objectPrefix + "media/" + audioKey]: Buffer.from("0123456789"),
  [objectPrefix + "assets/entry.js"]: Buffer.from("void 0"),
});

function request(target, env, context, init, host = origin) {
  return worker.fetch(new Request(host + path + target, init), env, context);
}

function privateResponse(response, status) {
  assert.equal(response.status, status);
  assert.equal(response.headers.get("Cache-Control"), "private, no-store, max-age=0");
  assert.equal(response.headers.get("CDN-Cache-Control"), "no-store");
  assert.equal(response.headers.get("Referrer-Policy"), "no-referrer");
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), null);
  assert.match(response.headers.get("X-Robots-Tag"), /noindex/);
}

test("deployment is off by default and denies unrelated identities before storage", async () => {
  const bucket = sample();
  const env = fixtureEnv(bucket);
  const denied = [
    [env, undefined], [env, authorizedContext("different@example.test")],
    [env, authorizedContext(undefined, "other-app")],
    [env, { access: { aud: env.ADVENTURE_BOOK_AUD, getIdentity: async () => { throw Error("identity unavailable"); } } }],
    [{ ...env, ADVENTURE_BOOK_ENABLED: "false" }, authorizedContext()],
    [{ ...env, ADVENTURE_BOOK_RELEASE: "../different" }, authorizedContext()],
  ];
  for (const [settings, identity] of denied) {
    for (const location of ["", "book/", "assets/entry.js", "media/" + imageKey, "media/" + audioKey]) {
      const response = await request(location, settings, identity, { headers: {
        "Cf-Access-Authenticated-User-Email": "reader@example.test",
        "Cf-Access-Jwt-Assertion": "fixture-untrusted-value",
      } });
      privateResponse(response, 404);
      assert.equal(await response.text(), "Not found");
    }
  }
  const head = await request("media/" + audioKey, env, undefined, { method: "HEAD", headers: { Range: "bytes=0-1" } });
  privateResponse(head, 404);
  assert.equal(await head.text(), "");
  assert.equal(head.headers.get("Content-Range"), null);
  privateResponse(await request("book/", env, authorizedContext(), {}, "https://devonakins.com"), 404);
  assert.deepEqual(bucket.operations, []);
  const formerlyAllowed = authorizedContext();
  privateResponse(await request("book/", env, formerlyAllowed), 200);
  const afterAuthorizedRead = bucket.operations.length;
  privateResponse(await request("book/", { ...env, ADVENTURE_BOOK_READERS: "different@example.test" }, formerlyAllowed), 404);
  assert.equal(bucket.operations.length, afterAuthorizedRead);
});

test("renders approved plain text and media, keeps R2 manifests and unrelated objects internal", async () => {
  const env = fixtureEnv(sample());
  const ctx = authorizedContext(" READER@EXAMPLE.TEST ");
  const location = await request("book", env, ctx);
  privateResponse(location, 308);
  assert.equal(location.headers.get("Location"), path + "book/");
  const response = await request("book/", env, ctx);
  privateResponse(response, 200);
  assert.match(response.headers.get("Content-Security-Policy"), /default-src 'none'/);
  const html = await response.text();
  assert.match(html, /Synthetic family edition/);
  assert.match(html, /If You Can’t Hang/);
  assert.match(html, /data-apple-player-toggle/);
  assert.match(html, /id="family-snow-enabled" checked/);
  assert.doesNotMatch(html, /<iframe/);
  assert.match(response.headers.get("Content-Security-Policy"), /frame-src https:\/\/embed\.music\.apple\.com/);
  const entry = await request("", env, ctx);
  assert.doesNotMatch(entry.headers.get("Content-Security-Policy"), /frame-src/);
  assert.match(await entry.text(), /data-unwrap-music/);
  assert.match(html, /Private fixture line/);
  assert.match(html, /&lt;script&gt; is plain text/);
  assert.match(html, /A &lt;test&gt; photo &quot;frame&quot;/);
  assert.match(html, new RegExp("../media/" + imageKey));
  assert.match(html, /<audio aria-labelledby="music-title" controls preload="none"/);
  assert.doesNotMatch(html, /Sample letter|Synthetic development preview|autoplay/);

  const head = await request("media/" + imageKey, env, ctx, { method: "HEAD" });
  privateResponse(head, 200);
  assert.equal(head.headers.get("Content-Type"), "image/webp");
  assert.equal(await head.text(), "");
  const script = await request("assets/entry.js", env, ctx);
  privateResponse(script, 200);
  assert.equal(await script.text(), "void 0");
  for (const location of ["book.json", "assets/unexpected.js", "media/" + unlistedKey, "assets/%65ntry.js"]) {
    privateResponse(await request(location, env, ctx), 404);
  }
  privateResponse(await request("book/", env, ctx, { method: "POST" }), 405);
  privateResponse(await request("book/", env, ctx, { headers: { "If-None-Match": "*" } }), 200);
});

test("music serves a bounded byte range and handles missing or changed release data", async () => {
  const bucket = sample();
  const env = fixtureEnv(bucket);
  const ctx = authorizedContext();
  const media = "media/" + audioKey;
  for (const [range, body, contentRange] of [
    ["bytes=0-1", "01", "bytes 0-1/10"], ["bytes=-3", "789", "bytes 7-9/10"],
    ["bytes=8-", "89", "bytes 8-9/10"], ["bytes=9-100", "9", "bytes 9-9/10"],
  ]) {
    const response = await request(media, env, ctx, { headers: { Range: range } });
    privateResponse(response, 206);
    assert.equal(response.headers.get("Content-Range"), contentRange);
    assert.equal(await response.text(), body);
  }
  for (const range of ["bytes=10-", "bytes=5-1", "bytes=-0", "bytes=0-1,3-4", "bytes=9007199254740999-"]) {
    const response = await request(media, env, ctx, { headers: { Range: range } });
    privateResponse(response, 416);
    assert.equal(response.headers.get("Content-Range"), "bytes */10");
  }
  privateResponse(await request(media, env, ctx, { headers: { Range: "bytes=0-0", "If-Range": "old-validator" } }), 200);
  const realGet = bucket.get.bind(bucket);
  bucket.get = async (key, options) => {
    if (options) bucket.files.set(key, Buffer.from("abcdefghij"));
    return realGet(key, options);
  };
  privateResponse(await request(media, env, ctx, { headers: { Range: "bytes=0-0" } }), 503);
  bucket.files.set(objectPrefix + "book.json", Buffer.from(JSON.stringify({ version: 9 })));
  const unsupported = await request("book/", env, ctx);
  privateResponse(unsupported, 503);
  assert.equal(await unsupported.text(), "Book temporarily unavailable");
  privateResponse(await request("book/", fixtureEnv(undefined), ctx), 503);
});

test("schema rejects unsafe media keys, changed chapter identities and missing alternative text", () => {
  const invalid = fixtureManifest();
  invalid.chapters[0].photos[0].key = "https://example.test/photo.webp";
  assert.throws(() => readPrivateBook(invalid), /photo object key/);
  invalid.chapters[0].photos[0].key = imageKey;
  invalid.chapters[0].photos[0].alt = "";
  assert.throws(() => readPrivateBook(invalid), /content text/);
  invalid.chapters.reverse();
  assert.throws(() => readPrivateBook(invalid), /Chapter IDs/);
});

test("private playlist accepts only listed audio and keeps Spotify opt-in", async () => {
  const secondAudio = "c".repeat(64) + ".mp3";
  const missingAudio = "d".repeat(64) + ".mp3";
  const playlist = [{ key: audioKey, title: "Synthetic opening" }, { key: secondAudio, title: "Synthetic closer" }];
  const draft = { ...fixtureManifest({ music: false }), playlist, spotifyPlaylistId: "a".repeat(22) };
  assert.throws(() => readPrivateBook({ ...draft, playlist: [playlist[0], playlist[0]] }), /unique/);
  assert.throws(() => readPrivateBook({ ...draft, music: playlist[0] }), /Specify music or a playlist/);
  assert.throws(() => readPrivateBook({ ...draft, spotifyPlaylistId: "not-a-playlist-url" }), /Spotify playlist ID/);

  const bucket = sample();
  bucket.files.set(objectPrefix + "book.json", Buffer.from(JSON.stringify(draft)));
  bucket.files.set(objectPrefix + "media/" + secondAudio, Buffer.from("second track"));
  bucket.files.set(objectPrefix + "media/" + missingAudio, Buffer.from("unlisted track"));
  const env = fixtureEnv(bucket);
  const ctx = authorizedContext();
  const response = await request("book/", env, ctx);
  privateResponse(response, 200);
  const html = await response.text();
  assert.match(html, /Synthetic opening.*Synthetic closer/);
  assert.match(html, /Open our playlist in Spotify/);
  assert.doesNotMatch(html, /<iframe|autoplay|data-soundtrack loop/);
  privateResponse(await request("media/" + secondAudio, env), 404);
  privateResponse(await request("media/" + missingAudio, env, ctx), 404);
  const second = await request("media/" + secondAudio, env, ctx, { headers: { Range: "bytes=0-5" } });
  privateResponse(second, 206);
  assert.equal(await second.text(), "second");
});
