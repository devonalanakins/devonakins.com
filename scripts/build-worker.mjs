import { readFile, writeFile, readdir, mkdir, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";
const mime = {
  ".html": "text/html; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg",
  ".pdf": "application/pdf",
  ".vtt": "text/vtt; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((e) =>
        e.isDirectory() ? walk(dir + "/" + e.name) : dir + "/" + e.name,
      ),
    )
  ).flat();
}
// Keep retired generated imagery in source history, but do not publish it
// as accessible assets in the approved 2D laboratory variant. V4 and all
// other design variants retain their original assets and behavior.
const computational = process.env.LABORATORY_SITE_CANDIDATE==="1" && process.env.COMPUTATIONAL_PORTFOLIO==="1";
const editorial = computational && process.env.EDITORIAL_PORTFOLIO === "1";
const editorialReview = editorial && process.env.EDITORIAL_REVIEW === "1";
if(process.env.LABORATORY_SITE_CANDIDATE==="1"){
  await rm("dist/professional/cinematic",{recursive:true,force:true});
  if (editorial) {
    // Remove generated public assets only. Retain archive source and storage.
    await rm("dist/christmas",{recursive:true,force:true});
  } else {
    execFileSync(process.execPath, ["scripts/build-christmas-preview.mjs", "--public"], { stdio: "inherit", timeout: 120_000 });
  }
}
let editorialStaticPaths;
const { feedPaths } = await import("../src/editorial/publications.mjs");
// Feed paths are reserved for the editorial variant, including on repeated builds.
for (const path of Object.values(feedPaths)) await rm("dist" + path, {force:true});
await rm("dist/publication-assets", {recursive: true, force: true});
if (computational) {
  const { publicPages } = await import("../src/public-portfolio.mjs");
  if (editorial) {
    const { resumeDownloads } = await import("../src/editorial/profile.mjs");
    // Select the new application edition only for the editorial release.
    // Other release variants keep their own existing download.
    for (const edition of Object.values(resumeDownloads)) {
      const destination = "dist" + edition.path;
      const bytes = await readFile(edition.source || destination);
      if (createHash("sha256").update(bytes).digest("hex") !== edition.sha256)
        throw new Error("Approved résumé edition missing or changed: " + edition.path);
      if (edition.source) {
        await writeFile(destination, bytes);
        await writeFile("dist/resume.pdf", bytes);
      }
    }
    const { editorialPaths } = await import("../src/editorial/pages.mjs");
    editorialStaticPaths = [...editorialPaths];
    const { renderRss, reviewedArticles } = await import("../src/editorial/publications.mjs");
    const { buildArticleAssets } = await import("./editorial-publication-assets.mjs");
    await buildArticleAssets(reviewedArticles);
    await mkdir("dist/feeds", {recursive:true});
    for (const [category, path] of Object.entries(feedPaths))
      await writeFile("dist" + path, renderRss(category));
    const editorialAssets = new Set([
      "appearance.js", "favicon.svg", "favicon-32.png", "apple-touch-icon.png", "icon-192.png", "icon-512.png",
      "manifest.webmanifest", "social-card.jpg", "source-serif-4.woff2", "source-serif-4-italic.woff2",
      "OFL-source-serif-4.txt", "research-sky-960.webp", "research-sky-1920.webp",
      "devon-portrait-576.avif", "devon-portrait-1152.avif",
    ]);
    for (const file of await readdir("dist/editorial"))
      if (!editorialAssets.has(file)) await rm("dist/editorial/" + file);
    for (const file of await readdir("dist/professional"))
      if (!["index.html", "devon-akins-resume.pdf", "devon-akins-resume-print.pdf"].includes(file)) await rm("dist/professional/" + file, {recursive:true});
    await rm("dist/portfolio", {recursive:true,force:true});
    await rm("dist/portfolio-shell.css", {force:true});
    // Old external share URLs still resolve to the current portfolio metadata art.
    await writeFile("dist/social-card.jpg", await readFile("dist/editorial/social-card.jpg"));
  } else {
    await writeFile("dist/resume.pdf", await readFile("dist/professional/devon-akins-resume.pdf"));
    const { css, portfolioInteractions } = await import("../preview/january-2027/jan27.mjs");
    await writeFile("dist/portfolio.css",css);
    await writeFile("dist/portfolio-theme.js",portfolioInteractions);
    await writeFile("dist/portrait.webp",await readFile("preview/january-2027/portrait.webp"));
    const sitemap = await readFile("dist/sitemap.xml","utf8");
    const additions = [...publicPages].map(path=>"<loc>https://devonakins.com"+path+"</loc>").filter(loc=>!sitemap.includes(loc));
    await writeFile("dist/sitemap.xml",sitemap.replace("</urlset>",additions.map(loc=>"<url>"+loc+"</url>").join("")+"</urlset>"));
  }
} else {
  await Promise.all([
    rm("dist/portfolio", { recursive: true, force: true }),
    rm("dist/portfolio-shell.css", { force: true }),
  ]);
}
const files = (await walk("dist")).filter(file => file !== "dist/.vite/manifest.json");
const assets = {};
let original = 0,
  compressed = 0;
for (const f of files) {
  const bytes = await readFile(f);
  const zipped = gzipSync(bytes, { level: 9 });
  const ext = f.slice(f.lastIndexOf("."));
  original += bytes.length;
  compressed += zipped.length;
  assets[f.slice(4)] = {
    type: editorial && Object.values(feedPaths).includes(f.slice(4))
      ? "application/rss+xml; charset=utf-8" : mime[ext] || "application/octet-stream",
    etag:
      '"' + createHash("sha256").update(bytes).digest("hex").slice(0, 24) + '"',
    gzip: zipped.toString("base64"),
  };
}
let commit = "uncommitted";
try {
  commit = execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
} catch {}
const release = {
  version: process.env.LABORATORY_SITE_CANDIDATE === "1"?"1.4.0":"1.3.0",
  session: "DEVONAKINS.BUILD.2026-10-29.001",
  commit,
  ...(process.env.LABORATORY_SITE_CANDIDATE === "1"?{variant:editorial?"editorial":computational?"computational":"laboratory"}:{}),
};
await mkdir(".release", { recursive: true });
await writeFile(
  ".release/assets.mjs",
  "export default " + JSON.stringify(assets) + ";\n",
);
await writeFile(".release/handler.mjs", await readFile("src/worker.mjs"));
await writeFile(".release/public-telemetry.mjs", await readFile("src/public-telemetry.mjs"));
for (const module of [
  "spotify-presence", "listening-crypto", "listening-owner-page",
  "listening-owner-core", "listening-oauth-start", "listening-oauth-callback",
  "listening-owner-api", "listening-playback-probe", "listening-d1-presence",
  "presence-model", "presence-api", "presence-owner-page", "owner-source-readiness", "gpt-observation-bridge",
  "gpt-snapshots", "gpt-owner-page",
  "github-integration", "github-integration-auth", "github-integration-page",
  "presence-preferences", "presence-editor-api",
  "cloud-presence-model", "cloud-presence-api", "activity-tasks", "github-actions-oidc", "live-signal", "activity-history",
  "listening-collections", "threads-public", "threads-public-d1", "threads-owner-probe", "threads-owner-oauth", "threads-meta-lifecycle",
  "professional/github-public", "professional/laboratory-routes", "professional/mobile-live",
]) {
  if (module.includes("/")) await mkdir(".release/" + module.split("/")[0], {recursive:true});
  await writeFile(".release/" + module + ".mjs", await readFile("src/" + module + ".mjs"));
}
// Server-only pure public graph renderers support no-JS date replay on an
// explicitly compiled full-site candidate. They cannot create a V5 route in V4.
await mkdir(".release/christmas",{recursive:true});
await writeFile(".release/christmas/public-photos.mjs",await readFile("src/christmas/public-photos.mjs"));
await mkdir(".release/v5",{recursive:true});
for(const file of await readdir("src/v5")) {
  if(file.endsWith(".mjs")) await writeFile(".release/v5/"+file,await readFile("src/v5/"+file));
}
await writeFile(".release/content.mjs",await readFile("src/content.mjs"));
await writeFile(".release/publication-manifest.mjs",await readFile("src/publication-manifest.mjs"));
await writeFile(
  ".release/worker.mjs",
  `${computational?"import {publicPortfolio} from '../src/public-portfolio.mjs';":""}import assets from './assets.mjs';import {createHandler} from './handler.mjs';export default createHandler(assets,${JSON.stringify(release)},{${computational?`publicPortfolio:request=>publicPortfolio(request,{editorial:${editorial}}),`:""}editorialPaths:${JSON.stringify(editorialStaticPaths)},editorialReview:${editorialReview},professionalCandidate:${JSON.stringify(process.env.PROFESSIONAL_SITE_CANDIDATE === "1")},laboratoryCandidate:${JSON.stringify(process.env.LABORATORY_SITE_CANDIDATE === "1")}});\n`,
);
await writeFile(
  ".release/release.json",
  JSON.stringify(
    {
      ...release,
      editorialReview,
      assetCount: files.length,
      originalBytes: original,
      compressedBytes: compressed,
    },
    null,
    2,
  ),
);
console.log(
  `Worker bundle: ${files.length} assets, ${(original / 1024).toFixed(0)} KiB original, ${(compressed / 1024).toFixed(0)} KiB compressed.`,
);
