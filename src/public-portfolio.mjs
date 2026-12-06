import { editorialRedirects, editorialRuntimePaths } from "./editorial/routes.mjs";
import { renderEditorialArchive } from "./editorial/pages.mjs";
import { renderJanuary, renderJanuaryEntry } from "../preview/january-2027/jan27.mjs";
import { publicActivity } from "../preview/january-2027/research-activity.mjs";

// Explicit editorial release list. Staging a page never adds it to production.
export const publicPages = new Set([
  "/",
  "/work/",
  "/work/merit/",
  "/developer/",
  "/research/",
  "/research/psychopharmacology/",
  "/research/criticality/",
  "/research/grainit/",
  "/research/biocomputing/",
  "/research/quantum/",
  "/research/mathematics/",
  "/studio/",
  "/workshop/",
  "/writing/",
  "/writing/trans-cosmic/",
  "/writing/the-genius-idiot/",
  "/learn/",
  "/activity/",
  "/index/",
  "/contact/",
]);
const publicHeaders = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "public, max-age=0, must-revalidate",
  "Content-Security-Policy":
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security": "max-age=31536000",
};
export async function publicPortfolio(request, { editorial = false, resources } = {}) {
  const url = new URL(request.url);
  if (!["devonakins.com", "localhost", "127.0.0.1"].includes(url.hostname))
    return null;
  const candidate = url.pathname.replace(/\/index\.html$/, "/");
  const path = candidate.endsWith("/") ? candidate : candidate + "/";
  if (editorial && Object.hasOwn(editorialRedirects, path)) {
    const target = new URL(editorialRedirects[path], url);
    target.search = url.search;
    return new Response(null, {
      status: 308,
      headers: { ...publicHeaders, Location: target.href },
    });
  }
  if (!(editorial ? editorialRuntimePaths : publicPages).has(path)) return null;
  if (path !== url.pathname) {
    url.pathname = path;
    return Response.redirect(url.href, 308);
  }
  const value = Number(url.searchParams.get("h"));
  const halfLife = [0.5, 2].includes(value) ? value : 1;
  const activity =
    path === "/activity/" && request.method === "GET"
      ? await publicActivity()
      : [];
  const head = request.method === "HEAD";
  const body = head ? null : editorial
    ? renderEditorialArchive(path, renderJanuaryEntry(path, halfLife, activity), resources)
    : renderJanuary(path, true, halfLife, activity, true);
  const headers = { ...publicHeaders };
  if (editorial) headers["Content-Security-Policy"] += "; font-src 'self'; manifest-src 'self'";
  return new Response(body, { headers });
}
