import test from "node:test";
import assert from "node:assert/strict";
import { publicPortfolio } from "../src/public-portfolio.mjs";
import { manualReleaseError } from "../scripts/manual-release-guard.mjs";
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
