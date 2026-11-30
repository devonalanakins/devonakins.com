import { bookTracks } from "./soundtrack.mjs";
import { renderBook, renderEntry } from "./pages.mjs";
import {
  manifestBytes, musicBytes, musicKey, photoBytes, photoKey, readPrivateBook, releaseName,
} from "./private-content.mjs";

export const familyHost = "family.devonakins.com";
export const familyPath = "/family/adventure/";

export const privateShellAssets = Object.freeze({
  "diorama.js": "text/javascript; charset=utf-8",
  "entry.js": "text/javascript; charset=utf-8",
  "book.js": "text/javascript; charset=utf-8",
  "progress.js": "text/javascript; charset=utf-8",
  "christmas-theme.css": "text/css; charset=utf-8",
  "winter-room.webp": "image/webp",
  "three-license.txt": "text/plain; charset=utf-8",
});

export const privateShellAssetLimit = (name) => name === "diorama.js" ? 720_000 : 500_000;

const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  "CDN-Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Strict-Transport-Security": "max-age=31536000",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; media-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

function reply(body, status, extra = {}) {
  return new Response(body, { status, headers: { ...privateHeaders, ...extra } });
}

function failure(request, status, message, extra = {}) {
  return reply(request.method === "HEAD" ? null : message, status, {
    "Content-Type": "text/plain; charset=utf-8", ...extra,
  });
}

async function allowed(env, ctx) {
  if (typeof env.ADVENTURE_BOOK_AUD !== "string" || !env.ADVENTURE_BOOK_AUD ||
      ctx?.access?.aud !== env.ADVENTURE_BOOK_AUD ||
      typeof env.ADVENTURE_BOOK_READERS !== "string") return false;
  const readers = new Set(env.ADVENTURE_BOOK_READERS.split(",").map((reader) => reader.trim().toLowerCase()).filter(Boolean));
  if (readers.size === 0 || readers.size > 16) return false;
  try {
    // Cloudflare sets this runtime context on directly authenticated invocations.
    // Request headers and cookies never substitute for it.
    const identity = await ctx.access.getIdentity();
    return typeof identity?.email === "string" && readers.has(identity.email.trim().toLowerCase());
  } catch {
    return false;
  }
}

async function loadBook(bucket, key) {
  const object = await bucket.get(key);
  if (!object || !object.body || object.size < 1 || object.size > manifestBytes) {
    await object?.body?.cancel();
    return null;
  }
  return readPrivateBook(await object.json());
}

function rangeFor(header, size) {
  const parts = /^bytes=(\d*)-(\d*)$/i.exec(header);
  if (!parts || (!parts[1] && !parts[2])) return null;
  const first = parts[1] === "" ? null : Number(parts[1]);
  const last = parts[2] === "" ? null : Number(parts[2]);
  if ((first !== null && !Number.isSafeInteger(first)) ||
      (last !== null && !Number.isSafeInteger(last))) return null;
  if (first === null) {
    if (last <= 0) return null;
    const length = Math.min(size, last);
    return { offset: size - length, length };
  }
  if (first >= size || (last !== null && last < first)) return null;
  return { offset: first, length: Math.min(size - 1, last ?? size - 1) - first + 1 };
}

async function serveObject(request, bucket, key, { type, maxSize, rangeEnabled = false }) {
  const rangeHeader = rangeEnabled && request.method === "GET" && !request.headers.has("If-Range")
    ? request.headers.get("Range") : null;
  const metadata = request.method === "HEAD" || rangeHeader !== null
    ? await bucket.head(key) : await bucket.get(key);
  if (!metadata) return failure(request, 404, "Not found");
  if (!Number.isSafeInteger(metadata.size) || metadata.size < 1 || metadata.size > maxSize) {
    await metadata.body?.cancel();
    return failure(request, 503, "Book temporarily unavailable");
  }
  const headers = { "Content-Type": type, "Content-Length": String(metadata.size) };
  if (rangeEnabled) headers["Accept-Ranges"] = "bytes";
  if (request.method === "HEAD") return reply(null, 200, headers);
  if (rangeHeader === null) {
    if (!metadata.body) return failure(request, 503, "Book temporarily unavailable");
    return reply(metadata.body, 200, headers);
  }
  const range = rangeFor(rangeHeader, metadata.size);
  if (!range) return failure(request, 416, "Range not satisfiable", {
    "Accept-Ranges": "bytes", "Content-Range": "bytes */" + metadata.size,
  });
  const object = await bucket.get(key, { range, onlyIf: { etagMatches: metadata.etag } });
  if (!object?.body || object.size !== metadata.size || object.etag !== metadata.etag ||
      object.range?.offset !== range.offset || object.range?.length !== range.length) {
    await object?.body?.cancel();
    return failure(request, 503, "Book temporarily unavailable");
  }
  return reply(object.body, 206, {
    ...headers,
    "Content-Length": String(range.length),
    "Content-Range": `bytes ${range.offset}-${range.offset + range.length - 1}/${metadata.size}`,
  });
}

export async function servePrivateBook(request, url, env, ctx) {
  const notFound = () => failure(request, 404, "Not found");
  const barePath = familyPath.slice(0, -1);
  if (url.origin !== "https://" + familyHost ||
      (url.pathname !== barePath && !url.pathname.startsWith(familyPath)) ||
      env.ADVENTURE_BOOK_ENABLED !== "true" || !releaseName.test(env.ADVENTURE_BOOK_RELEASE ?? "") ||
      !(await allowed(env, ctx))) return notFound();
  if (!["GET", "HEAD"].includes(request.method)) {
    return failure(request, 405, "Method not allowed", { "Allow": "GET, HEAD" });
  }
  if (url.pathname === barePath || url.pathname === familyPath + "book") {
    return reply(null, 308, { "Location": url.pathname + "/" });
  }
  const path = url.pathname.slice(familyPath.length);
  const page = path === "" || path === "book/";
  const asset = path.startsWith("assets/") ? path.slice(7) : "";
  const media = path.startsWith("media/") ? path.slice(6) : "";
  const knownAsset = Object.hasOwn(privateShellAssets, asset);
  if (!page && !knownAsset && !photoKey.test(media) && !musicKey.test(media)) return notFound();

  const bucket = env.ADVENTURE_BOOK_BUCKET;
  if (typeof bucket?.get !== "function" || typeof bucket?.head !== "function") {
    return failure(request, 503, "Book temporarily unavailable");
  }
  const prefix = "adventure-book/" + env.ADVENTURE_BOOK_RELEASE + "/";
  try {
    if (knownAsset) return await serveObject(request, bucket, prefix + path, {
      type: privateShellAssets[asset], maxSize: privateShellAssetLimit(asset),
    });
    const book = await loadBook(bucket, prefix + "book.json");
    if (!book) return failure(request, 503, "Book temporarily unavailable");
    if (page) {
      const html = path ? renderBook(book) : renderEntry(book);
      return reply(request.method === "HEAD" ? null : html, 200, {
        "Content-Type": "text/html; charset=utf-8",
        ...(path === "book/" ? {"Content-Security-Policy": privateHeaders["Content-Security-Policy"] + "; frame-src https://embed.music.apple.com"} : {}),
      });
    }
    if (bookTracks(book).some(track => track.key === media)) return await serveObject(request, bucket, prefix + path, {
      type: "audio/mpeg", maxSize: musicBytes, rangeEnabled: true,
    });
    if (!book.chapters.some((chapter) => chapter.photos.some((photo) => photo.key === media))) return notFound();
    return await serveObject(request, bucket, prefix + path, {
      type: "image/webp", maxSize: photoBytes,
    });
  } catch {
    // Private content, object IDs and provider errors stay out of the response and logs.
    return failure(request, 503, "Book temporarily unavailable");
  }
}
