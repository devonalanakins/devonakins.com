import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import assets from "../.release/assets.mjs";

const release = JSON.parse(await readFile(".release/release.json", "utf8"));
assert.equal(release.variant, "editorial");
const pages = ["/index.html", "/work/index.html", "/404/index.html", "/resume/index.html", "/about/index.html", "/research/index.html"];
const localPages = new Set(pages.map(path => path.replace(/index\.html$/, "")));
const decoded = (path) =>
  gunzipSync(Buffer.from(assets[path].gzip, "base64")).toString();
const html = pages.map(decoded).join("\n");
const builtResources = [
  ...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g),
].map((match) => match[1]);
const publicDestinations = [
  ...new Set(
    [...html.matchAll(/href="(\/[^"#]*)(?:#[^"]*)?"/g)]
      .map((match) => match[1])
      .filter(
        (path) =>
          !localPages.has(path) &&
          !path.startsWith("/editorial/") &&
          !path.startsWith("/assets/"),
      ),
  ),
];
// The preview has the editorial routes, 404, and their first-party assets.
// Existing public links in those documents resolve to the production site.
const paths = new Set([
  ...pages,
  ...builtResources,
  ...Object.keys(assets).filter((path) => path.startsWith("/editorial/")),
]);
const previewAssets = Object.fromEntries(
  [...paths].map((path) => {
    assert.ok(assets[path], "Missing preview asset: " + path);
    return [path, assets[path]];
  }),
);
const runtime = `
const files = ${JSON.stringify(previewAssets)};
const preserved = new Set(${JSON.stringify(publicDestinations)});
const release = ${JSON.stringify({ site: "devonakins.com", commit: release.commit, variant: "editorial", preview: true })};
const safety = {
  "X-Robots-Tag": "noindex, nofollow",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};
export default {
  fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;
    const head = request.method === "HEAD";
    const reply = (body, headers = {}, status = 200) =>
      new Response(head ? null : body, {status, headers: {...safety, ...headers}});
    if (!head && request.method !== "GET") return reply("Method not allowed", {Allow:"GET, HEAD"}, 405);
    if (path === "/_health") return reply(JSON.stringify(release), {"Content-Type":"application/json"});
    if (path === "/robots.txt") return reply("User-agent: *\\nDisallow: /\\n", {"Content-Type":"text/plain"});
    const aliases = new Map(${JSON.stringify([...localPages].flatMap(path => path === "/" ? [["/index.html", "/"]] : [[path.slice(0,-1),path],[path+"index.html",path]]))});
    if (aliases.has(path)) {
      url.pathname = aliases.get(path);
      return reply(null, {Location:url.href}, 308);
    }
    if (preserved.has(path)) return reply(null, {Location:"https://devonakins.com" + path}, 307);
    const key = path.endsWith("/") ? path + "index.html" : path;
    const file = Object.hasOwn(files,key) ? files[key] : null;
    const asset = file || files["/404/index.html"];
    const bytes = head ? null : Uint8Array.from(atob(asset.gzip), c => c.charCodeAt(0));
    const body = head ? null : new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    return reply(body, {"Content-Type":asset.type}, file ? 200 : 404);
  },
};
`;
await mkdir(".artifacts/editorial-preview", { recursive: true });
await writeFile(".artifacts/editorial-preview/worker.mjs", runtime);
console.log(
  "Packaged isolated editorial preview for " +
    release.commit +
    " with " +
    paths.size +
    " assets.",
);
