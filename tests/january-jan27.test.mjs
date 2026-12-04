import { test } from "node:test";
import assert from "node:assert/strict";
import {
  routes,
  handleJanuary,
  renderJanuary,
  css,
  script,
} from "../preview/january-2027/jan27.mjs";
const host = "jan27.devonakins.com";
const get = (
  path,
  method = "GET",
  hostname = host,
  portrait = new Uint8Array([1, 2, 3]),
) =>
  handleJanuary(
    new Request("https://" + hostname + path, { method }),
    portrait,
  );
test("professional homepage links directly to evidence and learning material", () => {
  const html = renderJanuary("/", true);
  assert.equal((html.match(/<h1>/g) || []).length, 1);
  for (const path of [
    "/research/psychopharmacology/",
    "/resume/",
    "/work/merit/",
    "/portrait.webp",
  ])
    assert.ok(html.includes(path));
  for (const m of html.matchAll(/href="(\/[^"]*)"/g))
    assert.ok(routes.includes(m[1]) || m[1] === "/portfolio.css", m[1]);
  assert.match(css, /@media print/);
  assert.match(script, /aria-pressed/);
});
test("half-life changes the result and rejects arbitrary parameter values", async () => {
  for (const [value, result] of [
    ["2", "25.00%"],
    ["0.5", "0.39%"],
    ["unknown", "6.25%"],
  ]) {
    const html = await get("/research/psychopharmacology/?h=" + value).text();
    assert.ok(html.includes(result));
  }
});
test("all approved routes render without private navigation, cache or indexing", async () => {
  for (const path of routes) {
    const r = get(path);
    assert.equal(r.status, 200, path);
    assert.equal(r.headers.get("Cache-Control"), "no-store");
    assert.match(r.headers.get("X-Robots-Tag"), /noindex/);
    assert.match(
      r.headers.get("Content-Security-Policy"),
      /connect-src 'none'/,
    );
    const h = await r.text();
    assert.match(h, /Portfolio design review/);
    assert.doesNotMatch(h, /cdn-cgi\/access\/logout|Private launch candidate/);
  }
});
test("preview is hostname-locked and denies other routes, methods and absent assets", async () => {
  for (const p of [
    "/owner/",
    "/api/private/",
    "/family/",
    "/christmas/book/",
    "/portrait.avif",
  ])
    assert.equal(get(p).status, 404, p);
  for (const p of [
    "/portfolio.css",
    "/theme.js",
    "/portrait.webp",
    "/robots.txt",
  ])
    assert.equal(get(p).status, 200, p);
  assert.equal(get("/portrait.webp", "GET", host, null).status, 404);
  assert.equal(get("/", "GET", "devonakins.com").status, 404);
  assert.equal(get("/", "POST").status, 405);
  assert.equal(await get("/", "HEAD").text(), "");
  assert.equal(get("/writing?q=1").headers.get("Location"), "/writing/?q=1");
});

test("the review entry denies unauthenticated documents and assets", async () => {
  const { serveReview } =
    await import("../preview/january-2027/research-review.mjs");
  for (const path of ["/", "/resume.pdf", "/portrait.webp", "/theme.js"]) {
    const response = await serveReview(
      new Request("https://" + host + path),
      {},
    );
    assert.equal(response.status, 403);
  }
});

test("public activity drops unapproved authors and private metadata", async () => {
  const { publicActivity } =
    await import("../preview/january-2027/research-activity.mjs");
  const entry = {
    author: { login: "devonalanakins" },
    sha: "b".repeat(40),
    commit: {
      message: "omit message",
      committer: { date: "2026-12-01T10:00:00Z", email: "omit email" },
    },
  };
  const activity = await publicActivity(async (url) =>
    url.includes("/merit/")
      ? Response.json([entry, { ...entry, author: null }])
      : new Response(null, { status: 503 }),
  );
  assert.deepEqual(activity, [
    { repo: "merit", sha: entry.sha, date: entry.commit.committer.date },
  ]);
  assert.match(
    renderJanuary("/activity/", false, 1, activity),
    /Inspect commit/,
  );
});

test("identity revision retains accessible routes and evidence-qualified Apple work", () => {
  const html = renderJanuary("/", true);
  assert.match(html, /Full-stack software developer/);
  assert.match(html, /Independent Apple product testing/);
  assert.match(html, /class="mobile-menu"><summary>Menu<\/summary>/);
  assert.match(html, /aria-label="Mobile primary"/);
  assert.match(html, /Fatherhood, writing, Formula 1/);
  const work = renderJanuary("/work/", true);
  assert.match(work, /archived IREN iOS source/);
  assert.match(work, /not a current App Store release/);
  assert.match(work, /developer-program enrollment and product-review arrangements are not asserted/);
  assert.match(css, /\.mobile-menu\[open\]/);
});

test("developer hub distinguishes archived source from program membership", () => {
  const html = renderJanuary("/developer/", true);
  assert.ok(routes.includes("/developer/"));
  assert.match(html, /independent full-stack developer and Apple product tester/);
  assert.match(html, /reference links, not claims of enrollment or certification/);
  assert.match(html, /not a current distributable app/);
  for (const href of ["https://developer.apple.com/programs/", "https://beta.apple.com/", "https://developer.apple.com/testflight/"])
    assert.ok(html.includes('href="' + href + '"'), href);
  assert.match(renderJanuary("/", true), /href="\/developer\/"/);
});

test("homepage showcases real destinations and a bounded teaching instrument", () => {
  const html = renderJanuary("/", true);
  for (const route of ["/work/merit/", "/developer/", "/research/psychopharmacology/", "/podcast/", "/live/", "/watch/"])
    assert.ok(html.includes('href="' + route + '"'), route);
  assert.match(html, /Open Lab Live/);
  assert.match(html, /Show in development · working title/);
  assert.match(html, /not a live execution/);
  assert.match(html, /makes no clinical predictions/);
  assert.equal((html.match(/id="probe-time"/g) || []).length, 1);
  assert.equal((renderJanuary("/", false).match(/id="probe-time"/g) || []).length, 1);
  assert.match(css, /\.showcase-grid/);
});
