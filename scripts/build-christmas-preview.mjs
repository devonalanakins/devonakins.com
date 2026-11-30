import { copyFile, mkdir, readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { build } from "vite";
import { privateShellAssets } from "../src/christmas/private-book.mjs";
import { renderBook, renderEntry } from "../src/christmas/pages.mjs";

const repository = fileURLToPath(new URL("../", import.meta.url));
const privateShell = process.argv.includes("--private-shell");
const publicEdition = process.argv.includes("--public");
if (publicEdition && (privateShell || process.env.LABORATORY_SITE_CANDIDATE !== "1")) {
  throw new Error("The public arcade belongs to the Laboratory release only");
}
const root = resolve(repository, publicEdition ? ".local/christmas-93-public" : ".local/christmas-93");
const outDir = resolve(repository, publicEdition ? "dist/christmas" :
  privateShell ? ".local/christmas-93-shell" : ".artifacts/christmas-93/site");

await mkdir(resolve(root, "book"), { recursive: true });
await Promise.all([
  writeFile(resolve(root, "index.html"), renderEntry(undefined, { publicEdition })),
  writeFile(resolve(root, "book/index.html"), renderBook(undefined, { publicEdition })),
]);

// Review artifacts use their own directory. The Laboratory packaging step is
// the only caller of the explicit public build.
await build({
  configFile: false,
  root,
  base: "./",
  publicDir: false,
  define: { "import.meta.env.PUBLIC_CHRISTMAS": JSON.stringify(publicEdition) },
  build: {
    outDir,
    emptyOutDir: true,
    target: "es2022",
    ...(privateShell ? { cssCodeSplit: false } : {}),
    rollupOptions: {
      input: {
        [privateShell ? "entry" : "christmas"]: resolve(root, "index.html"),
        book: resolve(root, "book/index.html"),
      },
      ...(privateShell ? { output: {
        entryFileNames: "assets/[name].js",
        chunkFileNames: "assets/[name].js",
        assetFileNames: (asset) => asset.names.some((name) => name.endsWith(".css"))
          ? "assets/christmas-theme.css" : "assets/[name][extname]",
      } } : {}),
    },
  },
});

await copyFile(resolve(repository, "public/three-license.txt"), resolve(outDir, "assets/three-license.txt"));

if (privateShell) {
  const assets = await readdir(resolve(outDir, "assets"));
  if (assets.length !== Object.keys(privateShellAssets).length ||
      assets.some((name) => !Object.hasOwn(privateShellAssets, name))) {
    throw new Error("Private shell output disagrees with the Worker asset allowlist");
  }
}
