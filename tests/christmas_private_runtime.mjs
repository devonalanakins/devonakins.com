/** Exercise the deployable family Worker in local workerd with a real R2 binding. */
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";
import {
  audioKey, fixtureEnv, fixtureManifest, imageKey, objectPrefix, origin, path, unlistedKey,
} from "./fixtures/christmas-private.mjs";

const run = promisify(execFile);
const modulePath = resolve(process.env.CHRISTMAS_MINIFLARE_ROOT ?? "/tmp/christmas-tools/node_modules", "miniflare/dist/src/index.js");
const { Miniflare, convertV4MiniflareOptions } = await import(pathToFileURL(modulePath));
const shellPath = ".local/christmas-93-shell/assets";
const sources = [
  ...["private-worker", "private-book", "private-content", "pages", "content", "public-content", "art", "soundtrack"].map(name => "christmas/" + name),
  "seasonal/florida-winter",
];
const modules = await Promise.all(sources.map(async (name) => ({
  type: "ESModule",
  path: name + ".mjs",
  contents: await readFile("src/" + name + ".mjs", "utf8"),
})));
const { ADVENTURE_BOOK_BUCKET: _, ...bindings } = fixtureEnv(undefined);

// This wrapper supplies artificial identity only to this local synthetic test.
// Production code accepts only the Cloudflare runtime identity on its context.
const harness = `
import book from "./christmas/private-worker.mjs";
export default {
  fetch(request, env) {
    const url = new URL(request.url);
    const probe = request.headers.get("x-synthetic-reader");
    const ctx = probe ? { access: {
      aud: probe === "wrong-app" ? "different-app" : env.ADVENTURE_BOOK_AUD,
      getIdentity: async () => ({ email: probe === "wrong-reader" ? "different@example.test" : env.ADVENTURE_BOOK_READERS }),
    }} : {};
    const settings = probe === "disabled" ? { ...env, ADVENTURE_BOOK_ENABLED: "false" } : env;
    return book.fetch(new Request(${JSON.stringify(origin)} + url.pathname + url.search, request), settings, ctx);
  }
};
`;
const mf = new Miniflare(convertV4MiniflareOptions({
  modules: [{ type: "ESModule", path: "test.mjs", contents: harness }, ...modules],
  compatibilityDate: "2026-10-29",
  bindings,
  r2Buckets: { ADVENTURE_BOOK_BUCKET: "synthetic-family-book" },
}));
const scratch = await mkdtemp(join(tmpdir(), "christmas-preflight-"));
const testRelease = "test-" + randomUUID();
const contentDir = ".local/christmas-93-content";
try {
  const original = join(scratch, "fixture.jpg");
  const raw = await sharp({ create: { width: 100, height: 60, channels: 3, background: "#74303b" } })
    .jpeg().withMetadata({ orientation: 6 }).toBuffer();
  assert.ok((await sharp(raw).metadata()).exif);
  await writeFile(original, raw);
  const prep = (args) => run(process.execPath, ["scripts/prepare-christmas-release.mjs", ...args]);
  const photo = JSON.parse((await prep(["photo", original])).stdout);
  assert.deepEqual([photo.width, photo.height], [60, 100]);
  await prep(["photo", original]);
  const photoPath = join(contentDir, "media", photo.key);
  const normalized = await readFile(photoPath);
  const digest = createHash("sha256").update(normalized).digest("hex");
  assert.equal(photo.key, digest + ".webp");
  assert.equal((await sharp(normalized).metadata()).exif, undefined);
  const manifestPath = join(scratch, "book.json");
  const draft = fixtureManifest({ photo: photo.key, music: false, width: photo.width, height: photo.height });
  draft.unapprovedNotes = "Excluded from the prepared release.";
  await writeFile(manifestPath, JSON.stringify(draft));
  await prep(["release", testRelease, manifestPath, join(contentDir, "media")]);
  await assert.rejects(prep(["release", testRelease, manifestPath, join(contentDir, "media")]), /Release already exists/);
  const checked = JSON.parse(await readFile(join(contentDir, "releases", testRelease, "book.json")));
  assert.equal(checked.unapprovedNotes, undefined);
  assert.equal(checked.chapters[0].photos[0].key, photo.key);

  const bucket = await mf.getR2Bucket("ADVENTURE_BOOK_BUCKET");
  await bucket.put(objectPrefix + "book.json", JSON.stringify(fixtureManifest({ width: photo.width, height: photo.height })));
  await bucket.put(objectPrefix + "media/" + imageKey, normalized, { httpMetadata: { cacheControl: "public, max-age=600" } });
  await bucket.put(objectPrefix + "media/" + unlistedKey, "Unlisted object");
  await bucket.put(objectPrefix + "media/" + audioKey, "0123456789");
  for (const name of await readdir(shellPath)) {
    await bucket.put(objectPrefix + "assets/" + name, await readFile(join(shellPath, name)));
  }
  const send = (location, reader, more = {}) => mf.dispatchFetch("http://localhost" + path + location, {
    ...more, headers: { ...more.headers, ...(reader ? { "X-Synthetic-Reader": reader } : {}) },
  });
  for (const reader of [undefined, "wrong-app", "wrong-reader", "disabled"]) {
    for (const location of ["", "book/", "assets/christmas-theme.css", "assets/diorama.js", "media/" + imageKey, "media/" + audioKey]) {
      const result = await send(location, reader);
      assert.equal(result.status, 404);
      assert.equal(await result.text(), "Not found");
    }
  }
  const html = await send("book/", "allowed");
  assert.equal(html.status, 200);
  assert.match(await html.text(), /Private fixture line/);
  assert.equal((await send("book.json", "allowed")).status, 404);
  assert.equal((await send("media/" + unlistedKey, "allowed")).status, 404);
  const image = await send("media/" + imageKey, "allowed", { method: "HEAD" });
  assert.equal(image.status, 200);
  assert.equal(image.headers.get("Content-Length"), String(normalized.length));
  assert.equal(image.headers.get("Cache-Control"), "private, no-store, max-age=0");
  const audio = await send("media/" + audioKey, "allowed", { headers: { Range: "bytes=0-1" } });
  assert.equal(audio.status, 206);
  assert.equal(audio.headers.get("Content-Range"), "bytes 0-1/10");
  assert.equal(await audio.text(), "01");
  const style = await send("assets/christmas-theme.css", "allowed");
  assert.equal(style.status, 200);
  assert.match(await style.text(), /winter-room\.webp/);
  const module = await send("assets/diorama.js", "allowed");
  assert.equal(module.status, 200);
  assert.equal(module.headers.get("Content-Type"), "text/javascript; charset=utf-8");
  assert.equal(module.headers.get("Cache-Control"), "private, no-store, max-age=0");
  assert.equal((await module.arrayBuffer()).byteLength, (await readFile(join(shellPath, "diorama.js"))).length);

  if (process.env.CHRISTMAS_BROWSER === "1" || process.env.CHRISTMAS_BROWSER_EXECUTABLE) {
    await run("python3", ["tests/christmas_private_browser.py", String(await mf.ready)], { env: process.env });
  }
  console.log("Local workerd/R2: authorized render, denied identities, no-store media, byte ranges, and preparation verified");
} finally {
  await mf.dispose();
  await rm(scratch, { recursive: true, force: true });
  await rm(join(contentDir, "releases", testRelease), { recursive: true, force: true });
  // Write-once synthetic media under the ignored local preparation directory.
}
