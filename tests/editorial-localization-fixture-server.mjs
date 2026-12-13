/** Loopback-only synthetic localization fixtures; never part of a site build. */
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {resolve} from "node:path";
import {createEditorialSite, prepareEditorialSource} from "../src/editorial/pages.mjs";
import {fixtureArticle, syntheticPdf, syntheticPlot} from "./editorial-article-fixtures.mjs";
import {editionSource} from "../src/editorial/editions.mjs";
import {resumeDownloads} from "../src/editorial/profile.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const note = "/research/cryptographic-migration/";
const originals = createEditorialSite([]);
const articleFixture = fixtureArticle();
const readerFixtures = createEditorialSite([], [articleFixture]);
const prefixes = {ar: "اختبار اصطناعي ", ja: "合成検証 "};
const paragraphs = {
  ar: "هذا نص عربي اصطناعي لاختبار العرض فقط، وليس ترجمة معتمدة للنشر. ",
  ja: "これは表示検証のための合成日本語です。公開用の翻訳ではありません。",
};
const localized = (locale, text) => {
  if (text === "Results") return locale === "ar" ? "نتائج الاختبار" : "検証結果";
  const outcome = /^Basis vectors \(4, 1\) and \(([2-5]), 3\)\. Cell area (\d+) square units\.$/.exec(text);
  if (outcome) return locale === "ar"
    ? `أساس تجريبي (4، 1) و (${outcome[1]}، 3). مساحة الخلية ${outcome[2]} وحدات مربعة.`
    : `検証用の基底 (4, 1) と (${outcome[1]}, 3)。格子面積は ${outcome[2]} 平方単位です。`;
  return prefixes[locale] + text;
};

// Japanese is deliberately complete; Arabic deliberately leaves English
// fallback destinations. Every record is synthetic and confined to this process.
const plans = ["ar", "ja"].flatMap(locale =>
  (locale === "ar" ? [note, "/research/", "/search/", "/languages/"]
    : [...originals.paths].filter(path => path !== "/404/")).map(sourcePath => {
    const markup = originals.source(sourcePath), source = editionSource(markup);
    const plain = raw => source.units.find(unit => unit.text === raw).plainText;
    return {locale, sourcePath,
      title: localized(locale, plain(markup.match(/<title>([^<]+)<\/title>/)[1])),
      description: localized(locale, plain(markup.match(/<meta name="description" content="([^"]+)"/)[1]))};
  }));
const records = plans.map(plan => {
  const markup = prepareEditorialSource(plan.sourcePath, plans), source = editionSource(markup);
  const title = markup.match(/<title>([^<]+)<\/title>/)[1];
  const description = markup.match(/<meta name="description" content="([^"]+)"/)[1];
  return {...plan, schemaVersion: 2, approved: true, sourceRevision: source.revision,
    translator: "Synthetic browser fixture", reviewer: "Independent fixture verifier",
    approval: "TEST ONLY — never publish this record",
    parallelLabel: plan.locale === "ar" ? "عرض الأصل الإنجليزي" : "英語の原文を表示",
    translation: source.units.map(unit => ({id: unit.id,
      text: unit.text === title ? plan.title : unit.text === description ? plan.description
        : unit.kind === "reader-paragraph"
          ? paragraphs[plan.locale].repeat(Math.ceil(Math.min(240, unit.plainText.length) / paragraphs[plan.locale].length)).trim()
          : localized(plan.locale, unit.plainText)}))};
});
const site = createEditorialSite(records);

// Exact paths only: no general filesystem handler, directory traversal, private
// routes, arbitrary source modules, provider requests, or deployed bindings.
const assets = new Map([
  ...["style.css", "spatial.css", "browser.js", "interactive.js", "motion.js", "spatial.js", "spatial-markup.mjs", "studies.mjs"].map(name => ["/src/editorial/" + name, "src/editorial/" + name]),
  ...["appearance.js", "source-serif-4.woff2", "source-serif-4-italic.woff2", "favicon.svg",
    "favicon-32.png", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "manifest.webmanifest",
    "social-card.jpg", "research-sky-960.webp", "research-sky-1920.webp",
    "devon-portrait-576.avif", "devon-portrait-1152.avif"]
    .map(name => ["/editorial/" + name, "public/editorial/" + name]),
  [resumeDownloads.application.path, fileURLToPath(resumeDownloads.application.source)],
  ["/professional/devon-akins-resume-print.pdf", "public/professional/devon-akins-resume-print.pdf"],
]);
const types = {css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8", mjs: "text/javascript; charset=utf-8",
  woff2: "font/woff2", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", webp: "image/webp", avif: "image/avif",
  webmanifest: "application/manifest+json", pdf: "application/pdf"};
const headers = {"cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer", "content-security-policy": "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; manifest-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'"};

export async function startLocalizationFixtureServer() {
  let origin;
  const server = createServer({maxHeaderSize: 8192}, async (request, response) => {
    const send = (status, body, type = "text/plain; charset=utf-8", extra = {}) => {
      const bytes = Buffer.isBuffer(body) ? body : Buffer.from(body);
      response.writeHead(status, {...headers, "content-type": type, "content-length": bytes.length, ...extra});
      response.end(request.method === "HEAD" ? undefined : bytes);
    };
    try {
      if (request.headers.host !== new URL(origin).host) return send(400, "Invalid fixture host");
      if (!["GET", "HEAD"].includes(request.method)) { request.resume(); return send(405, "Read-only fixture", undefined, {allow: "GET, HEAD"}); }
      const path = new URL(request.url, origin).pathname;
      if (path === articleFixture.metadata.path) {
        const label = '<aside class="frame"><p>SYNTHETIC PUBLICATION FIXTURE — layout testing only.</p></aside>';
        const page = readerFixtures.render(path, {review: true}).replace("<body>", "<body>" + label);
        return send(200, page, "text/html; charset=utf-8");
      }
      if (path === "/publication-assets/fixture-paper/diagram.png") return send(200, syntheticPlot, "image/png");
      if (path === "/publication-assets/fixture-paper/paper.pdf") return send(200, syntheticPdf, "application/pdf");
      if (site.paths.has(path)) {
        const notice = '<aside class="frame" lang="en" dir="ltr"><p>SYNTHETIC LOCALIZATION FIXTURE — layout and interaction testing only. These are not approved translations.</p></aside>';
        const markup = site.render(path).replace("<body>", '<body data-localization-fixture="true">' + notice)
          .replace("</head>", '<meta name="robots" content="noindex,nofollow"></head>');
        return send(path === "/404/" ? 404 : 200, markup, "text/html; charset=utf-8");
      }
      if (assets.has(path)) return send(200, await readFile(resolve(root, assets.get(path))), types[path.split(".").at(-1)]);
      return send(404, "Fixture path not available");
    } catch {
      return send(500, "Fixture rendering failed");
    }
  });
  server.requestTimeout = 10_000;
  await new Promise((ready, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", ready); });
  origin = "http://127.0.0.1:" + server.address().port;
  return {origin, close: () => new Promise((done, reject) => server.close(error => error ? reject(error) : done()))};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = await startLocalizationFixtureServer();
  console.log(JSON.stringify({origin: server.origin, synthetic: true, locales: {ar: "partial", ja: "complete"}}));
  for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => server.close().then(() => process.exit(0)));
}
