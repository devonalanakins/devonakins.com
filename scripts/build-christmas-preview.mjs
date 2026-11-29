import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { build } from "vite";
import { renderBook, renderEntry } from "../src/christmas/pages.mjs";

const repository = fileURLToPath(new URL("../", import.meta.url));
const root = resolve(repository, ".local/christmas-93");
const outDir = resolve(repository, ".artifacts/christmas-93/site");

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
    rollupOptions: {
      input: {
        christmas: resolve(root, "index.html"),
        book: resolve(root, "book/index.html"),
      },
    },
  },
});
