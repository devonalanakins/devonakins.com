import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import assets from "../.release/assets.mjs";
import { editorialPaths } from "../src/editorial/pages.mjs";
import { editorialRedirects } from "../src/editorial/routes.mjs";
import {publicationAssetPath} from "../src/editorial/article-content.mjs";
import { feedPaths, reviewedArticles } from "../src/editorial/publications.mjs";

const release = JSON.parse(await readFile(".release/release.json", "utf8"));
assert.equal(release.variant, "editorial");
const pages = [...editorialPaths].map(path => path + "index.html");
const decoded = path => gunzipSync(Buffer.from(assets[path].gzip, "base64")).toString();
const html = pages.map(decoded).join("\n");
const builtResources = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(match => match[1]);
const graph = JSON.parse(await readFile("dist/.vite/manifest.json", "utf8"));
const reachable = new Set();
function include(entry) {
  if (reachable.has("/" + entry.file)) return;
  reachable.add("/" + entry.file);
  for (const file of [...(entry.css ?? []), ...(entry.assets ?? [])]) reachable.add("/" + file);
  for (const key of [...(entry.imports ?? []), ...(entry.dynamicImports ?? [])]) include(graph[key]);
}
for (const entry of Object.values(graph)) {
  if (builtResources.includes("/" + entry.file)) include(entry);
}
const staticAssets = new Set([
  ...pages, ...builtResources, ...reachable,
  ...reviewedArticles.flatMap(({metadata, body}) => body.assets.map(asset => publicationAssetPath(metadata.id, asset))),
  ...Object.keys(assets).filter(path => path.startsWith("/editorial/")),
  ...Object.values(feedPaths),
  "/professional/devon-akins-resume.pdf", "/professional/devon-akins-resume-print.pdf", "/resume.pdf", "/sitemap.xml",
]);
const previewAssets = Object.fromEntries([...staticAssets].map(path => {
  assert.ok(assets[path], "Missing preview asset: " + path);
  return [path, assets[path]];
}));

// A binding-free review Worker using the approved editorial static output.
const runtime = `
const files = ${JSON.stringify(previewAssets)};
const aliases = ${JSON.stringify(editorialRedirects)};
const publishedPaths = new Set(${JSON.stringify([...editorialPaths])});
const release = ${JSON.stringify({site:"devonakins.com",commit:release.commit,variant:"editorial",preview:true})};
const safety = {
  "X-Robots-Tag": "noindex, nofollow",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};
export default {
  fetch(request) {
    const url = new URL(request.url);
    const head = request.method === "HEAD";
    const reply = (body, headers = {}, status = 200) =>
      new Response(head ? null : body, {status, headers: {...safety, ...headers}});
    if (!head && request.method !== "GET") return reply("Method not allowed", {Allow:"GET, HEAD"}, 405);
    let path;
    try { path = decodeURIComponent(url.pathname); }
    catch { return reply("Bad request", {"Content-Type":"text/plain; charset=utf-8"}, 400); }
    if (path.includes("\\\\") || path.includes("\\0"))
      return reply("Bad request", {"Content-Type":"text/plain; charset=utf-8"}, 400);
    if (/^\\/christmas(?:\\/|$)/i.test(path))
      return reply("Not found", {"Content-Type":"text/plain; charset=utf-8"}, 404);
    if (path === "/_health") return reply(JSON.stringify(release), {"Content-Type":"application/json"});
    if (path === "/robots.txt") return reply("User-agent: *\\nDisallow: /\\n", {"Content-Type":"text/plain"});
    const withoutIndex = path.replace(/\\/index\\.html$/, "/");
    const normalized = withoutIndex.endsWith("/") ? withoutIndex : withoutIndex + "/";
    if (Object.hasOwn(aliases, normalized)) {
      const destination = new URL(aliases[normalized], url);
      destination.search = url.search;
      return reply(null, {Location:destination.href}, 308);
    }
    if (path !== normalized && publishedPaths.has(normalized)) {
      url.pathname = normalized;
      return reply(null, {Location:url.href}, 308);
    }
    const key = path.endsWith("/") ? path + "index.html" : path;
    const file = Object.hasOwn(files,key) ? files[key] : null;
    const asset = file || files["/404/index.html"];
    const bytes = head ? null : Uint8Array.from(atob(asset.gzip), c => c.charCodeAt(0));
    const body = head ? null : new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    return reply(body, {"Content-Type":asset.type}, file && path !== "/404/" ? 200 : 404);
  },
};
`;
await mkdir(".artifacts/editorial-preview", { recursive: true });
await writeFile(".artifacts/editorial-preview/worker.mjs", runtime);
console.log("Packaged isolated editorial preview for " + release.commit + " with " + staticAssets.size + " assets.");
