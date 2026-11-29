import { copyFile, mkdir, readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { build } from "vite";
import { privateShellAssets } from "../src/christmas/private-book.mjs";
import { renderBook, renderEntry } from "../src/christmas/pages.mjs";

const repository = fileURLToPath(new URL("../", import.meta.url));
const root = resolve(repository, ".local/christmas-93");
const privateShell = process.argv.includes("--private-shell");
const outDir = resolve(repository, privateShell ? ".local/christmas-93-shell" : ".artifacts/christmas-93/site");

await mkdir(resolve(root, "book"), { recursive: true });
await Promise.all([
  writeFile(resolve(root, "index.html"), renderEntry()),
  writeFile(resolve(root, "book/index.html"), renderBook()),
]);

// This review build writes to its own output tree and never touches dist/,
// public/ or the deployable Worker artifact.
await build({
  configFile: false,
  root,
  base: "./",
  publicDir: false,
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
