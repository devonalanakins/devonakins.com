import { bookTracks } from "../src/christmas/soundtrack.mjs";
import { createHash } from "node:crypto";
import { lstat, mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { chapters } from "../src/christmas/content.mjs";
import { privateShellAssets, privateShellAssetLimit } from "../src/christmas/private-book.mjs";
import {
  manifestBytes, musicBytes, photoBytes, readPrivateBook, releaseName,
} from "../src/christmas/private-content.mjs";

const repository = fileURLToPath(new URL("../", import.meta.url));
const privateRoot = resolve(repository, ".local/christmas-93-content");
const sha = (data) => createHash("sha256").update(data).digest("hex");

async function readAsset(path, maximum) {
  const info = await lstat(path);
  if (!info.isFile() || info.size < 1 || info.size > maximum) throw new Error("Input is missing or outside its size limit");
  const bytes = await readFile(path);
  if (bytes.length < 1 || bytes.length > maximum) throw new Error("Input changed during preparation");
  return bytes;
}

async function makePhoto(path) {
  const original = await readAsset(path, 25_000_000);
  const { data, info } = await sharp(original, { limitInputPixels: 40_000_000 })
    .autoOrient().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 83 }).toBuffer({ resolveWithObject: true });
  if (data.length > photoBytes) throw new Error("Normalized photo exceeds the delivery budget");
  const key = sha(data) + ".webp";
  const dir = resolve(privateRoot, "media");
  await mkdir(dir, { recursive: true, mode: 0o700 });
  // The destination is content-addressed. A retry can reuse identical bytes.
  try {
    await writeFile(resolve(dir, key), data, { mode: 0o600, flag: "wx" });
  } catch (error) {
    if (error.code !== "EEXIST" || sha(await readAsset(resolve(dir, key), photoBytes)) !== sha(data)) throw error;
  }
  console.log(JSON.stringify({ key, width: info.width, height: info.height }));
}

async function normalizedPhoto(bytes, references) {
  const metadata = await sharp(bytes, { limitInputPixels: 5_760_000 }).metadata();
  if (metadata.format !== "webp" || (metadata.pages ?? 1) !== 1 ||
      metadata.exif || metadata.iptc || metadata.xmp || metadata.icc ||
      references.some((photo) => photo.width !== metadata.width || photo.height !== metadata.height)) {
    throw new Error("Photo dimensions, format or metadata differ from the private media contract");
  }
}

async function prepare(name, manifestPath, mediaDir) {
  if (!releaseName.test(name)) throw new Error("Use a lower-case release ID with up to 48 letters, numbers and dashes");
  const manifest = await readAsset(manifestPath, manifestBytes);
  const book = readPrivateBook(JSON.parse(manifest.toString("utf8")));
  const photos = new Map();
  for (const photo of book.chapters.flatMap((chapter) => chapter.photos)) {
    if (!photos.has(photo.key)) photos.set(photo.key, []);
    photos.get(photo.key).push(photo);
  }

  const releases = resolve(privateRoot, "releases");
  await mkdir(releases, { recursive: true, mode: 0o700 });
  const temporary = await mkdtemp(resolve(releases, ".prepare-"));
  const release = resolve(releases, name);
  let published = false;
  try {
    const assets = resolve(temporary, "assets");
    const media = resolve(temporary, "media");
    await mkdir(assets, { mode: 0o700 });
    await mkdir(media, { mode: 0o700 });
    for (const [key, references] of photos) {
      const bytes = await readAsset(resolve(mediaDir, key), photoBytes);
      if (sha(bytes) !== key.slice(0, 64)) throw new Error("A referenced photo differs from its content address");
      await normalizedPhoto(bytes, references);
      await writeFile(resolve(media, key), bytes, { mode: 0o600 });
    }
    for (const { key } of bookTracks(book)) {
      const bytes = await readAsset(resolve(mediaDir, key), musicBytes);
      if (sha(bytes) !== key.slice(0, 64) || bytes[0] !== 0xff || (bytes[1] & 0xe0) !== 0xe0 ||
          bytes.subarray(-128, -125).toString() === "TAG" ||
          bytes.subarray(-32, -24).toString() === "APETAGEX") {
        throw new Error("Music must be a metadata-stripped MP3 with the matching content address");
      }
      await writeFile(resolve(media, key), bytes, { mode: 0o600 });
    }
    for (const filename of Object.keys(privateShellAssets)) {
      const bytes = await readAsset(resolve(repository, ".local/christmas-93-shell/assets", filename), privateShellAssetLimit(filename));
      await writeFile(resolve(assets, filename), bytes, { mode: 0o600 });
    }
    // Serialize only validated fields so stray notes and metadata are discarded.
    const { dedication, music, playlist, spotifyPlaylistId, chapters } = book;
    const canonical = {
      version: 1, dedication, ...(music ? { music } : {}), ...(playlist ? { playlist } : {}),
      ...(spotifyPlaylistId ? { spotifyPlaylistId } : {}),
      chapters: chapters.map(({ id, subtitle, lead, paragraphs, note, timeline, caption, photos, keepsake }) =>
        ({ id, subtitle, lead, paragraphs, ...(note ? { note } : {}), ...(timeline ? { timeline } : {}),
          caption, ...(photos.length ? { photos } : {}), keepsake })),
      letter: chapters.at(-1).letter,
    };
    const normalized = JSON.stringify(canonical);
    if (Buffer.byteLength(normalized) > manifestBytes) throw new Error("Validated book exceeds the manifest size limit");
    await writeFile(resolve(temporary, "book.json"), normalized, { mode: 0o600 });
    await rename(temporary, release);
    published = true;
    console.log("Prepared local release", name);
  } finally {
    if (!published) await rm(temporary, { recursive: true, force: true });
  }
}

async function template() {
  await mkdir(privateRoot, { recursive: true, mode: 0o700 });
  const draft = {
    version: 1,
    dedication: "Write the dedication here.",
    chapters: chapters.map(({ id, subtitle, art }) => ({
      id, subtitle, lead: "Write a chapter opening.",
      paragraphs: ["Write one memory or note here."],
      caption: "A place for a keepsake.",
      keepsake: { name: "Name this keepsake", note: "Write a short note." },
      ...(art === "postcard" ? { timeline: ["Add the first milestone."] } : {}),
    })),
    letter: ["Write the salutation.", "Write the letter."],
  };
  await writeFile(resolve(privateRoot, "book-template.json"), JSON.stringify(draft, null, 2) + "\n", {
    mode: 0o600, flag: "wx",
  });
  console.log("Created .local/christmas-93-content/book-template.json");
}

const [action, ...args] = process.argv.slice(2);
try {
  if (action === "template" && args.length === 0) await template();
  else if (action === "photo" && args.length === 1) await makePhoto(...args);
  else if (action === "release" && args.length === 3) await prepare(...args);
  else throw new Error("Usage: template | photo <source> | release <new-release-id> <manifest.json> <media-directory>");
} catch (error) {
  // Do not print paths, raw manifests or decoder/provider diagnostics.
  const message = error.code === "ENOTEMPTY" || error.code === "EEXIST"
    ? "Release already exists. Prepare a new release ID."
    : (error.code || error instanceof SyntaxError ? "Could not prepare the supplied files." : error.message);
  console.error(message);
  process.exitCode = 1;
}
