#!/usr/bin/env node
// Offline authoring. The public build never imports user-selected draft files.
import {readFile, realpath, stat, writeFile} from "node:fs/promises";
import {dirname, isAbsolute, relative, resolve, sep} from "node:path";
import {fileURLToPath} from "node:url";
import {articleRevision, validateArticle} from "../src/editorial/article-content.mjs";
import {renderPrivateArticleReview} from "../src/editorial/pages.mjs";
import {siteOrigin, validatePublications} from "../src/editorial/publications.mjs";

const repository = await realpath(fileURLToPath(new URL("../", import.meta.url)));
async function outsideRepository(path, existing = false) {
  if (!path) throw new Error("Select a local path outside the public repository.");
  const file = resolve(path);
  const target = existing ? await realpath(file) : await realpath(dirname(file));
  const location = relative(repository, target);
  if (!isAbsolute(location) && location !== ".." && !location.startsWith(".." + sep))
    throw new Error("Private authoring files must stay outside the public repository.");
  return existing ? target : file;
}

function template(kind, id, publishedAt) {
  const category = kind === "book" ? "books" : ["essay", "blog-post", "tutorial"].includes(kind) ? "journal" : "research";
  const metadata = {id, category, path: `/${category}/${id}/`, kind, originalLocale: "en",
    title: "Draft title", excerpt: "Replace this with the public summary.", publishedAt, revisedAt: null, approved: false};
  return {schema: 1, metadata, review: null, body: {evidence: "educational", topics: ["topic"],
    sections: [{id: "introduction", title: "Introduction", blocks: [
      {type: "paragraph", id: "opening-paragraph", text: "Replace this with the article text."},
    ]}], citations: [], assets: [], versions: []}};
}

function prepare(input) {
  const draft = validateArticle(input, {draft: true});
  const metadata = {...draft.metadata, approved: true};
  validatePublications([metadata]);
  return {draft, metadata};
}

async function writePrivate(file, content) {
  await writeFile(await outsideRepository(file), content, {encoding: "utf8", mode: 0o600, flag: "wx"});
}

async function main([command, file, ...options]) {
  if (command === "template" && options.length === 3) {
    const [kind, id, date] = options;
    const {draft} = prepare(template(kind, id, date));
    await writePrivate(file, JSON.stringify(draft, null, 2) + "\n");
    console.log("Created a private draft template.");
    return;
  }
  if (!(command === "validate" && options.length === 0 || command === "preview" && options.length === 1))
    throw new Error("Usage: editorial-author.mjs template FILE KIND ID DATE | validate FILE | preview FILE HTML");
  const path = await outsideRepository(file, true);
  const info = await stat(path);
  if (!info.isFile() || info.size > 2_000_000) throw new Error("Select a JSON file under 2 MB.");
  const {draft, metadata} = prepare(JSON.parse(await readFile(path, "utf8")));
  const report = {canonical: siteOrigin + metadata.path, prospectiveRevision: articleRevision({...draft, metadata}),
    approval: "Pending human approval", citations: draft.body.citations.length,
    assets: draft.body.assets.map(({id, sha256}) => ({id, sha256}))};
  if (command === "preview") await writePrivate(options[0], renderPrivateArticleReview(draft));
  console.log(JSON.stringify(report, null, 2));
}

try {
  await main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
