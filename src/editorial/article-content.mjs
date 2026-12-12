import {createHash} from "node:crypto";

const slug = value => typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 80;
const digest = value => typeof value === "string" && /^[0-9a-f]{64}$/.test(value);
const text = (value, max, multiline = false) => typeof value === "string" &&
  value.trim() === value && value.length > 0 && value.length <= max && value.isWellFormed() &&
  !(multiline ? /[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u
    : /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u).test(value);
const date = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const exact = (object, keys) => object && Object.getPrototypeOf(object) === Object.prototype &&
  Object.keys(object).length === keys.length && keys.every(key => Object.hasOwn(object, key));
const list = (values, min, max, check) => Array.isArray(values) && values.length >= min &&
  values.length <= max && Array.from(values).every(check);
const unique = values => new Set(values).size === values.length;
const reserved = new Set(["top", "main-content", "appearance", "quick-appearance", "references", "reader-contents",
  "article-progress", "article-progress-label", "article-versions", "reader-paper", "reader-size", "reader-width"]);
const evidence = Object.freeze({
  educational: "Educational explanation", independent: "Independent work",
  reproduction: "Reproduction", hypothesis: "Hypothesis", commentary: "Commentary",
});
const dimensions = value => Number.isInteger(value) && value >= 1 && value <= 4096;
const image = /\.(?:png|avif|webp|jpe?g)$/;
const safeUrl = value => {
  if (!text(value, 1200) || !/^https:\/\//.test(value) || /[\s<>"\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password && url.hostname.includes(".");
  } catch {
    return false;
  }
};

export const escapeArticle = value => String(value).replace(/[&<>"']/g, character =>
  ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[character]);

const definitions = {
  paragraph: [["type", "id", "text"], block => slug(block.id) && text(block.text, 12000)],
  quote: [["type", "text"], block => text(block.text, 4000)],
  list: [["type", "ordered", "items"], block => typeof block.ordered === "boolean" &&
    list(block.items, 1, 30, item => text(item, 1200))],
  code: [["type", "language", "text"], block => slug(block.language) && text(block.text, 12000, true)],
  equation: [["type", "label", "tokens"], block => text(block.label, 600) &&
    list(block.tokens, 1, 64, token => exact(token, ["kind", "text"]) &&
      ["identifier", "number", "operator", "text"].includes(token.kind) && text(token.text, 200))],
  figure: [["type", "asset", "alt", "caption", "width", "height"], block =>
    slug(block.asset) && text(block.alt, 600) && text(block.caption, 1600) &&
    dimensions(block.width) && dimensions(block.height)],
  table: [["type", "caption", "heading", "rows"], block => text(block.caption, 500) &&
    list(block.heading, 2, 12, cell => text(cell, 120)) &&
    list(block.rows, 1, 60, row => list(row, block.heading.length, block.heading.length, cell => text(cell, 500)))],
  citation: [["type", "id", "references"], block => slug(block.id) &&
    list(block.references, 1, 12, slug) && unique(block.references)],
  link: [["type", "label", "url"], block => text(block.label, 240) && safeUrl(block.url)],
};

function recordObject(value) {
  if (Array.isArray(value)) return value.map(recordObject);
  if (value && typeof value === "object") return Object.fromEntries(
    Object.keys(value).sort().map(key => [key, recordObject(value[key])]));
  return value;
}

export function articleRevision(record) {
  const payload = {schema: record.schema, metadata: record.metadata, body: record.body};
  const canonical = JSON.stringify(recordObject(payload));
  if (Buffer.byteLength(canonical) > 1_000_000) throw new Error("Article source exceeds 1 MB");
  return createHash("sha256").update(canonical).digest("hex");
}

function freezeDeep(value) {
  if (value && typeof value === "object") {
    Object.values(value).forEach(freezeDeep);
    Object.freeze(value);
  }
  return value;
}

export function validateArticle(record, {draft = false} = {}) {
  if (!exact(record, ["schema", "metadata", "body", "review"]) || record.schema !== 1 ||
      record.metadata?.approved !== !draft)
    throw new Error("The article requires a versioned public record or explicit private draft");
  const body = record.body;
  const {id, publishedAt, revisedAt} = record.metadata;
  if (!slug(id) || !date(publishedAt) || !(revisedAt === null || date(revisedAt)) ||
      !exact(body, ["evidence", "topics", "sections", "citations", "assets", "versions"]) ||
      !Object.hasOwn(evidence, body.evidence) ||
      !list(body.topics, 1, 12, slug) || !unique(body.topics) ||
      !list(body.sections, 1, 48, section => exact(section, ["id", "title", "blocks"]) &&
        slug(section.id) && text(section.title, 240) && list(section.blocks, 1, 60, block => {
          const spec = Object.hasOwn(definitions, block?.type) && definitions[block.type];
          return spec && exact(block, spec[0]) && spec[1](block);
        })) ||
      !list(body.citations, 0, 100, citation => exact(citation, ["id", "label", "url"]) &&
        slug(citation.id) && text(citation.label, 600) && safeUrl(citation.url)) ||
      !list(body.assets, 0, 32, asset => exact(asset, ["id", "file", "sha256", "role", "label"]) &&
        slug(asset.id) && text(asset.file, 120) && /^[a-z0-9][a-z0-9-]*\.(?:pdf|png|avif|webp|jpe?g)$/.test(asset.file) &&
        digest(asset.sha256) && text(asset.label, 240) &&
        (asset.role === "download" && asset.file.endsWith(".pdf") || asset.role === "figure" && image.test(asset.file))) ||
      !list(body.versions, 0, 32, entry => exact(entry, ["date", "summary"]) &&
        date(entry.date) && entry.date >= publishedAt && entry.date <= (revisedAt ?? publishedAt) && text(entry.summary, 1000)) ||
      !unique(body.versions.map(entry => entry.date)) || !unique(body.citations.map(citation => citation.id)) ||
      !unique(body.assets.map(asset => asset.id)) || !unique(body.assets.map(asset => asset.file)))
    throw new Error("Invalid structured article content");

  const blocks = body.sections.flatMap(section => section.blocks);
  const ids = [...body.sections.map(section => section.id), ...blocks.filter(block => block.id).map(block => block.id),
    ...body.citations.map(citation => "cite-" + citation.id)];
  if (!unique(ids) || ids.some(id => reserved.has(id))) throw new Error("Duplicate or reserved article anchor");
  const references = new Set(body.citations.map(citation => citation.id));
  const figures = new Set(blocks.filter(block => block.type === "figure").map(block => block.asset));
  const approvedFigures = new Set(body.assets.filter(asset => asset.role === "figure").map(asset => asset.id));
  if (blocks.some(block => block.type === "citation" && block.references.some(id => !references.has(id))) ||
      figures.size !== approvedFigures.size || [...figures].some(id => !approvedFigures.has(id)))
    throw new Error("Missing citation or approved figure");

  const revision = articleRevision(record);
  if (draft ? record.review !== null :
    !exact(record.review, ["reference", "date", "revision"]) ||
    !text(record.review.reference, 240) || !date(record.review.date) ||
    record.review.date > (revisedAt ?? publishedAt) || record.review.revision !== revision)
    throw new Error("Missing approval or article source revision mismatch");
  return freezeDeep(structuredClone(record));
}

export function publicationAssetPath(id, asset) {
  return "/publication-assets/" + id + "/" + asset.file;
}

const e = escapeArticle;

export function articleSections(article, {privatePreview = false} = {}) {
  const {body, metadata} = article;
  const assets = new Map(body.assets.map(asset => [asset.id, asset]));
  const citations = new Map(body.citations.map((citation, index) => [citation.id, index + 1]));
  const mentions = new Map(body.citations.map(citation => [citation.id, []]));
  const item = (id, title, content) => ({id, title, content});
  const render = {
    paragraph: block => `<p data-reader-paragraph id="${e(block.id)}">${e(block.text)}</p>`,
    quote: block => `<blockquote><p>${e(block.text)}</p></blockquote>`,
    list: block => {
      const tag = block.ordered ? "ol" : "ul";
      return `<${tag}>${block.items.map(text => `<li>${e(text)}</li>`).join("")}</${tag}>`;
    },
    code: block => `<pre class="article-scroll" dir="ltr" tabindex="0" aria-label="Code example"><code data-language="${e(block.language)}" translate="no">${e(block.text)}</code></pre>`,
    equation: block => {
      const tags = {identifier: "mi", number: "mn", operator: "mo", text: "mtext"};
      return `<p class="article-equation"><math display="block" dir="ltr" aria-label="${e(block.label)}"><mrow translate="no">${block.tokens.map(token =>
        `<${tags[token.kind]}>${e(token.text)}</${tags[token.kind]}>`).join("")}</mrow></math></p>`;
    },
    figure: block => `<figure class="article-figure">${privatePreview
      ? `<p>${e(block.alt)}</p>`
      : `<img src="${publicationAssetPath(metadata.id, assets.get(block.asset))}" alt="${e(block.alt)}" width="${block.width}" height="${block.height}" loading="lazy" decoding="async">`}<figcaption>${e(block.caption)}</figcaption></figure>`,
    table: block => `<div class="article-scroll" tabindex="0" role="region" aria-label="${e(block.caption)}"><table><caption>${e(block.caption)}</caption>
      <thead><tr>${block.heading.map(cell => `<th scope="col">${e(cell)}</th>`).join("")}</tr></thead>
      <tbody>${block.rows.map(row => `<tr>${row.map(cell => `<td>${e(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`,
    citation: block => `<p id="${e(block.id)}">Sources: ${block.references.map(id => {
      mentions.get(id).push(block.id);
      return `<a href="#cite-${e(id)}">[${citations.get(id)}]</a>`;
    }).join(" ")}</p>`,
    link: block => `<p><a href="${e(block.url)}">${e(block.label)}</a></p>`,
  };
  const sections = body.sections.map(section => item(section.id, section.title,
    section.blocks.map(block => render[block.type](block)).join("")));
  if (citations.size) sections.push(item("references", "References", `<ol>${body.citations.map(citation =>
    `<li id="cite-${e(citation.id)}"><a href="${e(citation.url)}">${e(citation.label)}</a>${mentions.get(citation.id).map((id, index) =>
      ` · <a href="#${e(id)}">Return to citation ${index + 1}</a>`).join("")}</li>`).join("")}</ol>`));
  if (body.versions.length) sections.push(item("article-versions", "Version history", `<ul>${[...body.versions].sort((a, b) => b.date.localeCompare(a.date)).map(version =>
    `<li><time datetime="${version.date}">${version.date}</time> · ${e(version.summary)}</li>`).join("")}</ul>`));
  return sections;
}

export function articleEvidence(article) {
  return evidence[article.body.evidence];
}
