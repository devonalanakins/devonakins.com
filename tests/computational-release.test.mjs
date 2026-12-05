import test from "node:test";
import assert from "node:assert/strict";
import { publicPortfolio } from "../src/public-portfolio.mjs";
import { manualReleaseError } from "../scripts/manual-release-guard.mjs";
import { readPublicPage } from "../scripts/read-public-release-page.mjs";
const sha = "e".repeat(40);
test("computational publication requires its own confirmed exact-main build", () => {
  const args = {
    expectedSha: sha,
    checkoutSha: sha,
    workerConfig: '"name": "devonakins-personal"',
    releaseVariant: "computational",
    v5BuildFlag: "0",
    laboratoryBuildFlag: "1",
    computationalBuildFlag: "1",
    laboratoryConfirmation: "COMPUTATIONAL-CUTOVER-APPROVED",
  };
  assert.equal(manualReleaseError(args), null);
  for (const change of [
    { checkoutSha: "f".repeat(40) },
    { computationalBuildFlag: "0" },
    { laboratoryConfirmation: "LABORATORY-CUTOVER-APPROVED" },
    { releaseVariant: "v4" },
  ])
    assert.ok(manualReleaseError({ ...args, ...change }));
});
test("public renderer publishes reviewed paths and delegates protected and seasonal routes", async () => {
  const get = (path) =>
    publicPortfolio(new Request("https://devonakins.com" + path));
  assert.match(
    await (await get("/")).text(),
    /rel="canonical" href="https:\/\/devonakins.com\/"/,
  );
  for (const path of [
    "/owner/",
    "/owner/github/",
    "/api/presence/owner",
    "/family/",
    "/christmas/book/",
    "/professional/devon-akins-resume.pdf",
    "/live/",
  ])
    assert.equal(await get(path), null);
  assert.equal(
    await publicPortfolio(new Request("https://jan27.devonakins.com/")),
    null,
  );
  assert.equal(
    (await get("/research/psychopharmacology/index.html?h=2")).headers.get(
      "Location",
    ),
    "https://devonakins.com/research/psychopharmacology/?h=2",
  );
});

test("developer hub is explicitly public while the preview host is not", async () => {
  const get = (path, init = {}) => publicPortfolio(new Request("https://devonakins.com" + path, init));
  const page = await get("/developer/");
  assert.equal(page.status, 200);
  assert.ok((await page.text()).includes('rel="canonical" href="https://devonakins.com/developer/"'));
  assert.equal((await get("/developer")).headers.get("Location"), "https://devonakins.com/developer/");
  assert.equal(await (await get("/developer/", { method: "HEAD" })).text(), "");
  assert.equal(await publicPortfolio(new Request("https://jan27.devonakins.com/developer/")), null);
});

test("public readiness tolerates a bounded transient missing route", async () => {
  const statuses = [404, 503, 200];
  const retries = [];
  const response = await readPublicPage(async () => new Response(null, { status: statuses.shift() }), "/developer/", {
    delay: async () => {},
    onRetry: (...args) => retries.push(args),
  });
  assert.equal(response.status, 200);
  assert.deepEqual(retries, [["/developer/", 404, 1], ["/developer/", 503, 2]]);
});
test("public readiness returns a persistent failure and never retries authorization failures", async () => {
  let calls = 0;
  const opts = { delay: async () => {} };
  assert.equal((await readPublicPage(async () => { calls++; return new Response(null, { status: 404 }); }, "/developer/", opts)).status, 404);
  assert.equal(calls, 5);
  for (const status of [401, 403, 500]) {
    calls = 0;
    const response = await readPublicPage(async () => { calls++; return new Response(null, { status }); }, "/developer/", opts);
    assert.equal(response.status, status);
    assert.equal(calls, 1);
  }
});

test("professional introduction uses the approved portrait and public case studies", async () => {
  const html = await (await publicPortfolio(new Request("https://devonakins.com/"))).text();
  assert.match(html, /Software Developer &amp; Independent Researcher/);
  assert.match(html, /src="\/professional\/devon-portrait.avif"/);
  assert.ok(html.includes('srcset="/professional/devon-portrait.avif 540w, /professional/devon-portrait-hd.avif 1080w"'));
  for (const project of ["merit", "knowledge", "devonakins"]) {
    assert.ok(html.includes('href="/work/' + project + '/"'));
  }
  assert.doesNotMatch(html, /observatory-1920|class="device-study"/);
  assert.ok(Buffer.byteLength(html) < 32 * 1024, "Homepage HTML budget is 32 KiB before compression");
});
