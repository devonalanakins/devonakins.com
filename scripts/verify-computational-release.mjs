import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { resumeDownloads } from "../src/editorial/profile.mjs";
import { readFile } from "node:fs/promises";
import { publicPages } from "../src/public-portfolio.mjs";
import { editorialPaths } from "../src/editorial/pages.mjs";
import { editorialRedirects } from "../src/editorial/routes.mjs";
import { feedPaths, renderRss } from "../src/editorial/publications.mjs";
import { verifyChristmasArchive } from "./verify-public-christmas.mjs";
import { approvedPhotoMetadata } from "../src/christmas/public-photos.mjs";
import worker from "../.release/worker.mjs";
import { readPublicPage } from "./read-public-release-page.mjs";

const origin = process.env.VERIFY_ORIGIN;
const release = JSON.parse(await readFile(".release/release.json", "utf8"));
const expected = process.env.EXPECTED_COMMIT || release.commit;
assert.equal(release.commit, expected);
const variant = process.env.EDITORIAL_PORTFOLIO === "1" ? "editorial" : "computational";
assert.equal(release.variant, variant);
const isEditorial = variant === "editorial";
const retained = isEditorial
  ? new Set([...editorialPaths].filter(path => path !== "/404/"))
  : publicPages;
const get = (path, init = {}) => {
  const request = new Request((origin || "https://devonakins.com") + path, {
    redirect: "manual",
    ...init,
  });
  return origin
    ? fetch(request, { cache: "no-store", signal: AbortSignal.timeout(20000) })
    : worker.fetch(request, {}, {});
};
let serving = false;
for (let i = 0; i < (origin ? 15 : 1); i++) {
  const health = await (await get("/_health")).json();
  if (health.commit === expected && health.variant === variant) {
    serving = true;
    break;
  }
  if (origin) await new Promise((resolve) => setTimeout(resolve, 4000));
}
assert.ok(serving, "Exact computational release did not become active");
for (const path of retained) {
  const r = origin
    ? await readPublicPage(get, path, {
        onRetry: (path, status, attempt) => console.log(`Public route ${path}: HTTP ${status}; readiness retry ${attempt}/4`),
      })
    : await get(path);
  assert.equal(r.status, 200, path);
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
  assert.match(
    r.headers.get("content-security-policy"),
    /frame-ancestors 'none'/,
  );
  const html = await r.text();
  assert.ok(
    html.includes('rel="canonical" href="https://devonakins.com' + path + '"'),
    path,
  );
  if (release.editorialReview) {
    assert.match(html, /<meta name="robots" content="noindex,nofollow">/, path);
    assert.match(r.headers.get("x-robots-tag") || "", /noindex/, path);
    assert.equal(r.headers.get("cache-control"), "no-store", path);
  } else {
    assert.doesNotMatch(html, /noindex|Portfolio design review/);
  }
  if (isEditorial) {
    if (!release.editorialReview)
      assert.match(r.headers.get("cache-control"), /(?:^|,\s*)no-transform(?:,|$)/, path);
    assert.doesNotMatch(html, /static\.cloudflareinsights\.com\/beacon\.min\.js/i, path);
    assert.match(html, /class="site-header"/, path);
    assert.doesNotMatch(html, /(?:devon-resume-headshot|\/portrait\.webp|pf-header)/, path);
  }
}
if (isEditorial) {
  const research = await (await get("/research/")).text();
  assert.match(research, /<h1>AI-Assisted Quantum Cybersecurity<\/h1>/);
  assert.match(research, /post-quantum cryptography \(PQC\)/);
  assert.match(research, /My primary focus is computational cryptography/);
  assert.match(research, /Published references, reproducible methods and independent verification/);
  const careerHome = await (await get("/")).text();
  assert.match(careerHome, /post-quantum cryptography \(PQC\)/);
  assert.match(careerHome, /<h2 id="pathways-heading">Explore the portfolio<\/h2>/);
  assert.match(careerHome, /<figure class="hero-portrait"><img src="\/editorial\/devon-portrait-576\.avif"/);
  for (const asset of ["devon-portrait-576.avif", "devon-portrait-1152.avif"]) {
    const portraitPath = "/editorial/" + asset;
    const response = await get(portraitPath);
    assert.equal(response.status, 200, portraitPath);
    assert.ok(response.headers.get("content-type")?.startsWith("image/avif"), portraitPath);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), await readFile("dist" + portraitPath), portraitPath);
  }
  assert.match(research, /data-lattice-cell/);
  const note = await (await get("/research/cryptographic-migration/")).text();
  assert.match(note, /csrc.nist.gov\/pubs\/ir\/8547\/final/);
  for (const path of ["/activity/", "/podcast/", "/watch/", "/live/", "/workshop/", "/setup/",
    "/research/psychopharmacology/", "/work/mizvo/", "/404/", "/portrait.webp", "/portfolio-theme.js",
    "/professional/devon-resume-headshot.webp", "/editorial/devon-editorial-likeness-768.webp", "/editorial/workbench.webp"])
    assert.equal((await get(path)).status, 404, path);
  assert.equal((await get("/resume.pdf")).status, 200);
  for (const [category, path] of Object.entries(feedPaths)) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get("content-type") || "", /^application\/rss\+xml/);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(await response.text(), renderRss(category));
    const head = await get(path, {method: "HEAD"});
    assert.equal(head.status, 200, path);
    assert.equal(await head.text(), "");
    assert.equal(head.headers.get("content-type"), response.headers.get("content-type"));
  }
  for (const path of ["/journal/private-draft/", "/feeds/private.xml"])
    assert.equal((await get(path)).status, 404, path);
} else {
  for (const path of ["/journal/", "/publications/", ...Object.values(feedPaths)])
    assert.equal((await get(path)).status, 404, path);
  assert.match(await (await get("/research/psychopharmacology/?h=2")).text(), /25.00%/);
}
const resume = await (await get("/resume/")).text();
assert.ok(
  resume.includes('href="/professional/devon-akins-resume.pdf" download='),
);
const pdf = await get("/professional/devon-akins-resume.pdf");
assert.deepEqual(
  Buffer.from(await pdf.arrayBuffer()),
  await readFile("dist/professional/devon-akins-resume.pdf"),
);
if (isEditorial) {
  assert.match(resume, /Business Operations &amp; Technology Lead \| Independent Software Developer &amp; Researcher/);
  assert.match(resume, /Nonclinical Operations &amp; Technology Lead, Nona Neuropsychology/);
  assert.ok(resume.includes("December 11, 2026") && resume.includes("print PDF is an earlier edition"));
  assert.ok(resume.includes("CristyBreathe and IdeaFlow"));
  assert.doesNotMatch(resume, /Chief Executive Officer|\bCEO\b|internally appointed|formal corporate records pending/i);
  assert.ok(resume.includes("Configured and tested practice voicemail, documented administrative handoffs, and translated practice needs into technical requirements."));
  const printPath = "/professional/devon-akins-resume-print.pdf";
  assert.ok(resume.includes(`href="${printPath}" download=`));
  for (const [path, edition] of [[printPath, resumeDownloads.print], ["/resume.pdf", resumeDownloads.application], [resumeDownloads.application.path, resumeDownloads.application]]) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    assert.ok(response.headers.get("content-type")?.startsWith("application/pdf"), path);
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.equal(createHash("sha256").update(bytes).digest("hex"), edition.sha256, path);
    assert.deepEqual(bytes, await readFile(edition.source || "dist" + edition.path), path);
  }
}
for (const path of [
  "/theme-missing-check/",
  "/family/adventure/",
  "/christmas/photos/unapproved.webp",
]) {
  assert.equal((await get(path)).status, 404, path);
}
const sharedAssets = ["/about/", "/robots.txt", "/favicon.svg", "/social-card.jpg"];
const variantAssets = isEditorial ? ["/editorial/manifest.webmanifest"] : [
  "/live/", "/podcast/", "/watch/", "/courses/man-of-the-house/start/",
  "/fieldnotes/", "/portfolio.css", "/portfolio-theme.js", "/portrait.webp",
];
for (const path of [...sharedAssets, ...variantAssets])
  assert.equal((await get(path, { method: "HEAD" })).status, 200, path);
const home = await get("/");
if (isEditorial) {
  assert.doesNotMatch(await home.clone().text(), /Christmas ’93 Arcade|(?:href|src)="\/christmas(?:\/|")/i);
  for (const path of ["/christmas", "/christmas/", "/christmas/index.html", "/christmas/book/",
    "/christmas/assets/christmas-theme.css", "/christmas/photos/unapproved.webp",
    "/%63hristmas/book/", "/christmas%2Fbook/", "/CHRISTMAS/",
    ...approvedPhotoMetadata().map(photo => "/christmas/photos/" + photo.key)]) {
    for (const method of ["GET", "HEAD"]) {
      const response = await get(path, {method});
      assert.equal(response.status, 404, method + " " + path);
      assert.match(response.headers.get("Cache-Control") || "", /no-store/);
      assert.match(response.headers.get("X-Robots-Tag") || "", /noindex/);
      assert.equal(await response.text(), method === "HEAD" ? "" : "Not found");
    }
  }
} else {
  assert.match(await home.clone().text(), /Christmas ’93 Arcade/);
  await verifyChristmasArchive(get, {
    requireApprovedPhotos: Boolean(origin),
    home,
  });
}
const sitemap = await (await get("/sitemap.xml")).text();
for (const path of retained)
  assert.ok(
    sitemap.includes("<loc>https://devonakins.com" + path + "</loc>"),
    path,
  );
if (isEditorial) {
  const indexed = [...sitemap.matchAll(/<loc>https:\/\/devonakins.com([^<]+)<\/loc>/g)].map(match => match[1]);
  assert.deepEqual(new Set(indexed), retained);
  for (const [path, destination] of Object.entries(editorialRedirects)) {
    assert.ok(!sitemap.includes("<loc>https://devonakins.com" + path + "</loc>"), path);
    for (const form of [path, path.slice(0, -1), path + "index.html"]) {
      const response = await get(form + "?check=1");
      assert.equal(response.status, 308, form);
      const link = new URL(response.headers.get("location"));
      const target = new URL(destination, origin || "https://devonakins.com");
      assert.equal(link.pathname + link.hash, target.pathname + target.hash);
      assert.equal(link.search, "?check=1");
    }
  }
}
const finalHealth = await (await get("/_health")).json();
assert.equal(finalHealth.commit, expected, "Release changed during acceptance");
assert.equal(finalHealth.variant, variant);
console.log(
  "Verified public portfolio, metadata, résumé bytes, historical routes, protected exclusions and exact release " +
    expected,
);
