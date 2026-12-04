import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

export async function verifyPublicChristmas(get, {requireApprovedPhotos=false}={}) {
  const home = await get("/");
  assert.equal(home.status, 200);
  const homeText = await home.text();
  assert.match(homeText, /href="\/christmas\/">Christmas ’93 Arcade/);
  assert.match(homeText, /Snow under<br>the palm trees/);
  for (const route of ["/", "/work/", "/watch/", "/live/"]) {
    const html = route === "/" ? homeText : await (await get(route)).text();
    assert.match(html, /data-florida-snow-toggle/, route);
    assert.doesNotMatch(html, /open\.spotify\.com\/playlist\/.*Open our playlist in Spotify/);
  }

  await verifyChristmasArchive(get, {requireApprovedPhotos, home});
}
export async function verifyChristmasArchive(get,{requireApprovedPhotos=false,home}={}) {
  const base="/christmas/";
  const entry = await get(base);
  assert.equal(entry.status, 200);
  const entryText = await entry.text();
  assert.match(entryText, /Our Adventure<br> <em>Book<\/em>/);
  assert.match(entryText, /Christmas countdown/);
  assert.match(entryText, /data-public-arcade/);
  assert.match(entryText, /name="description"/);
  assert.ok(entryText.includes('rel="canonical" href="https://devonakins.com/christmas/"'));
  assert.doesNotMatch(entryText, /noindex|Synthetic development preview|For my favorite adventure/);
  assert.match(entry.headers.get("Content-Security-Policy") ?? "", /connect-src 'self';/);
  assert.doesNotMatch(entry.headers.get("Content-Security-Policy") ?? "", /api\.github\.com/);
  const book = await get(base + "book/");
  assert.equal(book.status, 200);
  const bookText = await book.text();
  assert.match(bookText, /<h1 tabindex="-1">Our Adventure Book<\/h1>/);
  assert.match(bookText, /Christmas dedication/);
  assert.ok(bookText.includes("You are the most beautiful girl in the world and I love you through m87 and back"));
  assert.match(bookText, /data-personal-adventure/);
  assert.match(bookText, /noindex, nofollow, noarchive/);
  assert.match(entryText, /data-unwrap type="button" hidden aria-describedby="gift-track-description"/);
  assert.doesNotMatch(entryText, /data-unwrap-music|data-sound\b/);
  assert.match(bookText, /data-gift-track/);
  assert.doesNotMatch(bookText, /data-apple-player-toggle/);
  assert.ok(bookText.includes("https://music.apple.com/us/album/if-you-cant-hang/1675488719?i=1675488723"));
  assert.match(book.headers.get("Content-Security-Policy") ?? "", /frame-src https:\/\/embed\.music\.apple\.com/);
  assert.match(entry.headers.get("Content-Security-Policy") ?? "", /frame-src https:\/\/embed\.music\.apple\.com/);
  assert.doesNotMatch(home.headers.get("Content-Security-Policy") ?? "", /embed\.music\.apple\.com/);
  if (requireApprovedPhotos) {
    assert.match(bookText, /Approved photographs and Christmas dedication/);
    const photos = [...bookText.matchAll(/src="(\/christmas\/photos\/[a-z-]+\.webp)"/g)].map(m=>m[1]);
    assert.equal(photos.length, 6);
    assert.equal(new Set(photos).size, 6);
    for (const path of photos) {
      const image = await get(path);
      assert.equal(image.status, 200, path);
      assert.equal(image.headers.get("content-type"), "image/webp");
      assert.equal(image.headers.get("cache-control"), "no-store");
      const bytes = Buffer.from(await image.arrayBuffer());
      assert.ok(bytes.length > 1000 && bytes.toString("ascii",0,4)==="RIFF" && bytes.toString("ascii",8,12)==="WEBP", path);
    }
  } else {
    assert.match(bookText, /Illustrated Christmas gift/);
    assert.doesNotMatch(bookText, /src="\/christmas\/photos\//);
  }
  assert.equal((await get("/christmas/photos/unapproved.webp")).status,404);
  for (const html of [entryText, bookText]) {
    assert.match(html, /data-florida-snow-toggle/);
    assert.doesNotMatch(html, /\/family\/adventure|\.\.\/media\/|<audio\b|<iframe\b|The Rembrandts/);
  }

  for (const [route, html] of [[base, entryText], [base + "book/", bookText]]) {
    const scripts = Array.from(html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g), match => match[1]);
    assert.ok(scripts.some(path => path.endsWith(".js")));
    assert.ok(scripts.some(path => path.endsWith(".css")));
    for (const relative of scripts) {
      const url = new URL(relative, "https://devonakins.com" + route);
      assert.equal(url.origin, "https://devonakins.com");
      assert.ok(url.pathname.startsWith(base + "assets/"));
      const asset = await get(url.pathname, { method: "HEAD" });
      assert.equal(asset.status, 200, url.pathname);
      assert.equal(asset.headers.get("X-Content-Type-Options"), "nosniff");
    }
  }
  const sitemap = await get("/sitemap.xml");
  assert.equal(sitemap.status, 200);
  const routes = await sitemap.text();
  assert.ok(routes.includes("<loc>https://devonakins.com/christmas/</loc>"));
  assert.doesNotMatch(routes, /\/christmas\/book\/|\/family\/adventure\//);
  for (const path of ["/family/adventure/", "/family/adventure/book.json", "/christmas-93/", "/book/"]) {
    assert.equal((await get(path)).status, 404, path);
  }
  console.log("Christmas ’93: home entry, countdown, sample scrapbook, same-origin assets and private route isolation verified.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { default: worker } = await import("../.release/worker.mjs");
  await verifyPublicChristmas((path, init) => worker.fetch(new Request("https://devonakins.com" + path, init)));
}
