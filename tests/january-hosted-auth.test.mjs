import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { serveReview } from "../preview/january-2027/research-review.mjs";
import { routes } from "../preview/january-2027/jan27.mjs";

// Synthetic identity and keys only. Exercise the hosted adapter, not the
// unauthenticated loopback content server used by the browser review.
const host = "jan27.devonakins.com";
const issuer = "https://example.cloudflareaccess.com";
const owner = "owner@example.invalid";
const audience = "synthetic-review-audience";
const env = {
  PREVIEW_HOST: host,
  ACCESS_ISSUER: issuer,
  ACCESS_AUDIENCE: audience,
  ACCESS_OWNERS: JSON.stringify([owner]),
};
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const otherKey = generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey;
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "review-test", alg: "RS256" };
const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
function token(overrides = {}, key = privateKey) {
  const now = Math.floor(Date.now() / 1000);
  const input = encode({ alg: "RS256", kid: jwk.kid }) + "." + encode({
    iss: issuer, aud: [audience], email: owner, type: "app",
    iat: now - 5, exp: now + 600, ...overrides,
  });
  return input + "." + sign("RSA-SHA256", Buffer.from(input), key).toString("base64url");
}
const portrait = new Uint8Array([1, 2, 3]);
const pdf = new TextEncoder().encode("%PDF-1.7 synthetic fixture");
function request(path, jwt, method = "GET", hostname = host, config = env) {
  return serveReview(new Request("https://" + hostname + path, {
    method,
    headers: jwt ? { "Cf-Access-Jwt-Assertion": jwt } : {},
  }), config, portrait, pdf);
}
function mockNetwork(t, { certFailure = false } = {}) {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url) => {
    calls.push(String(url));
    if (url === issuer + "/cdn-cgi/access/certs") {
      return certFailure ? new Response(null, { status: 503 }) : Response.json({ keys: [jwk] });
    }
    if (String(url).startsWith("https://api.github.com/repos/devonalanakins/")) {
      return Response.json([{
        author: { login: "devonalanakins" },
        sha: "a".repeat(40),
        commit: { committer: { date: "2026-12-01T10:00:00Z" } },
      }]);
    }
    assert.fail("Unexpected outbound request");
  });
  return calls;
}

test("signed owner can access every review route and download the actual supplied assets", async (t) => {
  const calls = mockNetwork(t);
  const jwt = token();
  for (const path of routes) {
    const response = await request(path, jwt);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get("Cache-Control"), "no-store", path);
    assert.match(response.headers.get("X-Robots-Tag"), /noindex/);
    if (path === "/activity/") assert.match(await response.text(), /Inspect commit/);
  }
  const result = await request("/resume.pdf", jwt);
  assert.equal(result.headers.get("Content-Type"), "application/pdf");
  assert.match(result.headers.get("Content-Disposition"), /attachment/);
  assert.deepEqual(new Uint8Array(await result.arrayBuffer()), pdf);
  const photo = await request("/portrait.webp", jwt);
  assert.equal(photo.headers.get("Content-Type"), "image/webp");
  assert.deepEqual(new Uint8Array(await photo.arrayBuffer()), portrait);
  assert.equal((await request("/resume.pdf", jwt, "HEAD")).status, 200);
  assert.equal(await (await request("/resume.pdf", jwt, "HEAD")).text(), "");
  assert.equal((await request("/resume.pdf", jwt, "POST")).status, 405);
  assert.equal((await request("/owner/", jwt)).status, 404);
  assert.equal(calls.filter((url) => url.startsWith("https://api.github.com/")).length, 2);
});

test("missing, expired, wrong-scope and forged credentials cannot receive documents or trigger activity", async (t) => {
  const calls = mockNetwork(t);
  const now = Math.floor(Date.now() / 1000);
  const bad = [
    undefined, "not-a-jwt", token({ email: "other@example.invalid" }),
    token({ aud: ["wrong-audience"] }), token({ iss: "https://wrong.cloudflareaccess.com" }),
    token({ exp: now - 1, iat: now - 10 }), token({ nbf: now + 600 }),
    token({}, otherKey),
  ];
  for (const jwt of bad) {
    for (const path of ["/", "/resume.pdf", "/portrait.webp", "/theme.js", "/activity/"]) {
      const response = await request(path, jwt);
      assert.equal(response.status, 403, path);
      assert.equal(response.headers.get("Cache-Control"), "private, no-store");
      assert.equal(await response.text(), "Owner authentication required.");
    }
  }
  assert.equal((await request("/", token(), "GET", "alternate.example.invalid")).status, 403);
  assert.equal((await request("/", token(), "GET", host, {})).status, 403);
  assert.equal(await (await request("/resume.pdf", undefined, "HEAD")).text(), "");
  assert.ok(calls.every((url) => url === issuer + "/cdn-cgi/access/certs"));
});

test("unavailable verification keys fail closed before any content or activity is served", async (t) => {
  const calls = mockNetwork(t, { certFailure: true });
  assert.equal((await request("/activity/", token())).status, 403);
  assert.deepEqual(calls, [issuer + "/cdn-cgi/access/certs"]);
});
