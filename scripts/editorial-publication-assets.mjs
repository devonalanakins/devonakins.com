import {createHash} from "node:crypto";
import {lstat, mkdir, readFile, writeFile} from "node:fs/promises";
import {dirname} from "node:path";
import sharp from "sharp";
import {publicationAssetPath} from "../src/editorial/article-content.mjs";

export async function verifyArticleAsset(file, asset, figures = []) {
  const info = await lstat(file);
  if (!info.isFile() || info.size > 8_000_000) throw new Error("Invalid publication asset file: " + asset.file);
  const bytes = await readFile(file);
  if (createHash("sha256").update(bytes).digest("hex") !== asset.sha256)
    throw new Error("Published asset differs from reviewed bytes: " + asset.file);
  if (asset.role === "download") {
    if (!bytes.subarray(0, 5).equals(Buffer.from("%PDF-"))) throw new Error("Invalid PDF header: " + asset.file);
  } else {
    const {format, width, height} = await sharp(bytes).metadata();
    const extension = asset.file.split(".").at(-1);
    const expected = extension === "jpg" ? "jpeg" : extension === "avif" ? "heif" : extension;
    if (format !== expected || figures.some(figure => figure.width !== width || figure.height !== height))
      throw new Error("Figure format or dimensions differ from the article: " + asset.file);
  }
  return bytes;
}

export async function buildArticleAssets(articles) {
  for (const {metadata, body} of articles) {
    const figures = body.sections.flatMap(section => section.blocks).filter(block => block.type === "figure");
    for (const asset of body.assets) {
      const path = publicationAssetPath(metadata.id, asset);
      const file = new URL("../src/editorial" + path, import.meta.url);
      const bytes = await verifyArticleAsset(file, asset, figures.filter(figure => figure.asset === asset.id));
      const destination = "dist" + path;
      await mkdir(dirname(destination), {recursive: true});
      await writeFile(destination, bytes);
    }
  }
}
