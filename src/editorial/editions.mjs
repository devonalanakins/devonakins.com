import { createHash } from "node:crypto";
import { languageFor } from "./languages.mjs";

// Public editions contain independently reviewed, complete translations only.
// Schema 2 binds plain Unicode translations to source IDs; positional drafts
// must be migrated and reviewed before being added to this manifest.
export const approvedEditions = Object.freeze([]);

const hash = value => createHash("sha256").update(value).digest("hex");
const escape = value => value.replace(/[&<>"']/g, token =>
  ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"})[token]);
const cleanText = (value, limit) => typeof value === "string" && value.trim() === value &&
  value.length > 0 && value.length <= limit && value.isWellFormed() &&
  value.replace(/\p{Cf}/gu, "").trim().length > 0 &&
  !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(value);
const plainRecord = value => value !== null && typeof value === "object" &&
  Object.getPrototypeOf(value) === Object.prototype;
const identity = value => value.normalize("NFKC").toLowerCase().replace(/\p{Cf}/gu, "").replace(/[\p{Z}\s]+/gu, " ").trim();
const unitId = value => cleanText(value, 320) && /^[\w.:%/-]+$/.test(value);
const htmlToken = /<!--[^]*?-->|<(?:[^'"<>]|"[^"]*"|'[^']*')*>|[^<]+/g;
const attributes = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
const translatedAttributes = new Set(["aria-label", "alt", "placeholder", "title"]);
const voidElements = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const namedReferences = Object.freeze({amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0"});
const sourceMarkup = node => node.raw ?? node.open + node.children.map(sourceMarkup).join("") + node.close;

// First-party HTML uses escaped Unicode, not an arbitrary HTML entity dialect.
// Unknown named references fail clearly instead of becoming double-escaped text.
function plainText(value) {
  return value.replace(/&(#(?:x[\da-f]+|\d+)|[a-z][a-z\d]*);/gi, (reference, name) => {
    if (name.startsWith("#")) {
      const point = name[1].toLowerCase() === "x" ? Number.parseInt(name.slice(2), 16) : Number(name.slice(1));
      if (point > 0 && point <= 0x10ffff && !(point >= 0xd800 && point <= 0xdfff) &&
          !(point < 0x20 || (point >= 0x7f && point <= 0x9f))) return String.fromCodePoint(point);
    } else if (Object.hasOwn(namedReferences, name)) return namedReferences[name];
    throw new Error("Unsupported editorial source character reference: " + reference);
  });
}

export function editionRoute(locale, sourcePath) {
  return "/editions/" + locale.toLowerCase() + sourcePath;
}

function reviewedRecord(entry) {
  if (!plainRecord(entry)) throw new Error("Invalid public edition record");
  let language;
  if (typeof entry.locale === "string") {
    try { language = languageFor(Intl.getCanonicalLocales(entry.locale)[0]); } catch { /* Invalid BCP47 fails below. */ }
  }
  if (!language || language.locale === "en" || entry.approved !== true ||
      typeof entry.sourcePath !== "string" || !/^\/(?:[a-z0-9-]+\/)*$/.test(entry.sourcePath) || entry.sourcePath === "/404/" ||
      typeof entry.sourceRevision !== "string" || !/^[a-f0-9]{64}$/.test(entry.sourceRevision) ||
      !cleanText(entry.translator, 120) || !cleanText(entry.reviewer, 120) ||
      identity(entry.translator) === identity(entry.reviewer) || !cleanText(entry.approval, 160) ||
      !cleanText(entry.title, 200) || !cleanText(entry.description, 600) ||
      (entry.parallelLabel !== undefined && !cleanText(entry.parallelLabel, 80))) {
    throw new Error("Invalid public edition or missing independent translation review");
  }
  if (entry.schemaVersion !== 2 || !Array.isArray(entry.translation) ||
      entry.translation.some(unit => typeof unit === "string")) {
    throw new Error("Public edition requires schemaVersion 2 source IDs; positional drafts need migration and review");
  }
  const ids = new Set();
  const translation = Array.from(entry.translation, unit => {
    if (!plainRecord(unit) || Object.keys(unit).length !== 2 || !Object.hasOwn(unit, "id") ||
        !Object.hasOwn(unit, "text") || !unitId(unit.id) || !cleanText(unit.text, 5000)) {
      throw new Error("Invalid public edition translation unit");
    }
    if (ids.has(unit.id)) throw new Error("Duplicate public edition translation unit: " + unit.id);
    ids.add(unit.id);
    return Object.freeze({id: unit.id, text: unit.text});
  });
  if (!translation.length) throw new Error("Public edition is incomplete: no translated units");
  return Object.freeze({
    schemaVersion: 2, approved: true, locale: language.locale, language,
    sourcePath: entry.sourcePath, sourceRevision: entry.sourceRevision,
    translator: entry.translator, reviewer: entry.reviewer, approval: entry.approval,
    title: entry.title, description: entry.description,
    ...(entry.parallelLabel === undefined ? {} : {parallelLabel: entry.parallelLabel}),
    route: editionRoute(language.locale, entry.sourcePath), translation: Object.freeze(translation),
  });
}

export function indexEditions(records, originalPaths) {
  if (!Array.isArray(records) || !(originalPaths instanceof Set || originalPaths instanceof Map))
    throw new Error("Invalid public edition registry");
  const editions = new Map();
  for (const record of records) {
    const edition = reviewedRecord(record);
    if (!originalPaths.has(edition.sourcePath)) throw new Error("Invalid public edition source path");
    if (editions.has(edition.route)) throw new Error("Duplicate public edition");
    editions.set(edition.route, edition);
  }
  return editions;
}

// Preserve the original sourceRevision algorithm so the recovered 89-unit
// drafts keep their provenance. Schema 2 separately validates every stable ID;
// the legacy reader-fragment classification is no longer used for rendering.
function sourceRevision(markup) {
  const units = [];
  let readerParagraph = false;
  markup.replace(htmlToken, token => {
    if (token.startsWith("<")) {
      readerParagraph = /^<p\b[^>]*\sdata-reader-paragraph(?:\s|>)/.test(token);
      if (token.startsWith("<!--")) return token;
      token.replace(/\b(aria-label|alt|placeholder|title)="([^"]*)"/g, (_, key, text) => {
        if (text) units.push({text, kind: "attribute"});
      });
      if (/\b(?:name="description"|property="og:(?:title|description|image:alt)")/.test(token))
        token.replace(/\bcontent="([^"]*)"/, (_, text) => units.push({text, kind: "metadata"}));
    } else {
      const text = token.trim();
      if (text && !/^[\s→↑·☰]+$/.test(text)) units.push({text, kind: readerParagraph ? "reader-paragraph" : "text"});
    }
    return token;
  });
  return hash(JSON.stringify(units));
}

// This small parser accepts balanced markup from the trusted first-party
// renderer. It is not a sanitizer for externally supplied HTML. Keeping nodes
// intact lets a bilingual paragraph retain links, emphasis and escaped text.
function inspectSource(markup) {
  if (typeof markup !== "string") throw new Error("Invalid editorial source markup");
  const root = {children: [], scope: "document", context: ""};
  const stack = [root];
  const anchors = new Set();
  const tokens = new RegExp(htmlToken.source, "g");
  let position = 0;
  let token;
  while ((token = tokens.exec(markup))) {
    if (token.index !== position) throw new Error("Unsupported editorial source markup");
    position = tokens.lastIndex;
    const raw = token[0];
    const parent = stack.at(-1);
    if (/^<\//.test(raw)) {
      const tag = /^<\/([\w:-]+)\s*>$/.exec(raw)?.[1].toLowerCase();
      if (stack.length === 1 || parent.tag !== tag) throw new Error("Unbalanced editorial source markup");
      parent.close = raw;
      stack.pop();
    } else if (raw.startsWith("<!--") || /^<!/i.test(raw)) {
      parent.children.push({raw});
    } else if (raw.startsWith("<")) {
      const start = /^<([\w:-]+)/.exec(raw);
      if (!start) throw new Error("Unsupported editorial source markup");
      const tag = start[1].toLowerCase();
      const attrs = new Map();
      const matches = new RegExp(attributes.source, "g");
      matches.lastIndex = start[0].length;
      let match;
      while ((match = matches.exec(raw.slice(0, raw.length - (raw.endsWith("/>") ? 2 : 1))))) {
        const name = match[1].toLowerCase();
        if (attrs.has(name)) throw new Error("Duplicate editorial source attribute: " + name);
        attrs.set(name, {value: match[2] ?? match[3] ?? match[4] ?? "", start: match.index, end: matches.lastIndex});
      }
      const rawIdentity = attrs.get("data-translation-id")?.value || attrs.get("id")?.value;
      const explicit = rawIdentity ? plainText(rawIdentity) : undefined;
      if (explicit && anchors.has(explicit)) throw new Error("Duplicate editorial source identity: " + explicit);
      if (explicit) anchors.add(explicit);
      const semantic = ["name", "property", "href", "for", "value", "role", "class"].flatMap(key =>
        attrs.has(key) ? [[key, attrs.get(key).value]] : []);
      const node = {
        tag, open: raw, close: "", attrs, children: [], parent,
        scope: explicit ? "id:" + encodeURIComponent(explicit) : parent.scope,
        context: (explicit ? "" : parent.context) + "/" + tag + JSON.stringify(semantic),
        paragraph: parent.paragraph,
        protected: parent.protected || attrs.get("translate")?.value.toLowerCase() === "no",
      };
      if (tag === "p" && attrs.has("data-reader-paragraph")) {
        node.paragraph = node;
        node.paragraphId = explicit;
      }
      parent.children.push(node);
      if (tag === "script" || tag === "style") {
        const close = new RegExp("</" + tag + "\\s*>", "ig");
        close.lastIndex = tokens.lastIndex;
        const end = close.exec(markup);
        if (!end) throw new Error("Unbalanced editorial source markup");
        node.children.push({raw: markup.slice(tokens.lastIndex, end.index)});
        node.close = end[0];
        tokens.lastIndex = close.lastIndex;
        position = tokens.lastIndex;
      } else if (!voidElements.has(tag) && !raw.endsWith("/>")) stack.push(node);
    } else parent.children.push({raw, text: true, parent});
  }
  if (stack.length !== 1 || position !== markup.length) throw new Error("Unbalanced editorial source markup");

  const units = [], fields = new Map(), ids = new Set();
  const add = (node, text, kind, slot, field) => {
    const id = `${node.scope}/${slot}:${hash(node.context + "\0" + slot + "\0" + text).slice(0, 24)}`;
    if (ids.has(id)) throw new Error("Ambiguous editorial source unit; add data-translation-id: " + id);
    ids.add(id);
    const unit = {id, text, plainText: plainText(text), kind,
      ...(node.paragraph ? {paragraphId: node.paragraph.paragraphId} : {})};
    units.push(unit);
    if (field) fields.set(field, [...(fields.get(field) ?? []), unit]);
    return unit;
  };
  const walk = node => {
    if (node.protected) return;
    if (node.text) {
      const text = node.raw.trim();
      if (text && !/^[\s→↑·☰]+$/.test(text)) node.unit = add(node.parent, text,
        node.parent.paragraph ? "reader-paragraph" : "text", "text",
        node.parent.tag === "title" && node.parent.parent?.tag === "head" ? "title" : undefined);
    } else if (node.tag) {
      if (node.paragraph === node && !node.paragraphId)
        node.paragraphId = "paragraph-" + hash(node.scope + node.context + node.children.map(sourceMarkup).join("")).slice(0, 24);
      node.attributeUnits = new Map();
      for (const [name, attr] of node.attrs)
        if (translatedAttributes.has(name) && attr.value) node.attributeUnits.set(name, add(node, attr.value, "attribute", "attribute:" + name));
      const field = node.tag === "meta" && (node.attrs.get("name")?.value === "description" ? "description" : node.attrs.get("property")?.value);
      if (["description", "og:title", "og:description", "og:image:alt"].includes(field) && node.attrs.has("content"))
        node.attributeUnits.set("content", add(node, node.attrs.get("content").value, "metadata", "metadata:" + field, field));
      if (node.tag === "script" || node.tag === "style") return;
    }
    node.children?.forEach(walk);
  };
  walk(root);
  return {root, units, fields, revision: sourceRevision(markup)};
}

export function editionSource(markup) {
  const {units, revision} = inspectSource(markup);
  return {units, revision};
}

function validateSource(source, edition) {
  if (edition.sourceRevision !== source.revision)
    throw new Error("Public edition source revision has changed");
  const translated = new Map(edition.translation.map(unit => [unit.id, unit.text]));
  const expected = new Set(source.units.map(unit => unit.id));
  if (translated.size !== expected.size || [...translated.keys()].some(id => !expected.has(id)))
    throw new Error("Public edition is incomplete or contains foreign source units");
  for (const [field, value] of [["title", edition.title], ["description", edition.description],
    ["og:title", edition.title], ["og:description", edition.description]]) {
    const units = source.fields.get(field) ?? [];
    if (((field === "title" || field === "description") && units.length !== 1) ||
        units.length > 1 || units.some(unit => translated.get(unit.id) !== value))
      throw new Error("Public edition metadata conflicts with its translated " + field);
  }
  return translated;
}

export function validateEditionSource(markup, entry) {
  const edition = reviewedRecord(entry);
  const source = inspectSource(markup);
  validateSource(source, edition);
  return {units: source.units, revision: source.revision};
}

function opening(node, changes) {
  let markup = node.open;
  const replacements = [...changes].filter(([name]) => node.attrs.has(name)).map(([name, value]) =>
    ({...node.attrs.get(name), value: `${name}="${escape(value)}"`})).sort((a, b) => b.start - a.start);
  for (const replacement of replacements)
    markup = markup.slice(0, replacement.start) + replacement.value + markup.slice(replacement.end);
  const additions = [...changes].filter(([name]) => !node.attrs.has(name)).map(([name, value]) => ` ${name}="${escape(value)}"`).join("");
  return markup.replace(/\/?\>$/, ending => additions + ending);
}

export function renderReviewedEdition(markup, entry, editions, originalPaths) {
  if (originalPaths !== undefined && !(originalPaths instanceof Set || originalPaths instanceof Map))
    throw new Error("Invalid original-page registry for public edition links");
  const edition = reviewedRecord(entry);
  const source = inspectSource(markup);
  const translated = validateSource(source, edition);
  const render = (node, originalIds) => {
    if (node.protected && !originalIds) return sourceMarkup(node);
    if (!node.tag) return node.text && node.unit && !originalIds
      ? node.raw.replace(node.unit.text, () => escape(translated.get(node.unit.id)))
      : node.raw ?? node.children.map(child => render(child, originalIds)).join("");
    const changes = new Map();
    let fallback = false;
    if (originalIds) {
      const rawId = node.attrs.get("id")?.value;
      const id = rawId && plainText(rawId);
      if (originalIds.has(id)) changes.set("id", originalIds.get(id));
      for (const name of ["aria-labelledby", "aria-describedby", "for"]) {
        const value = node.attrs.get(name)?.value;
        if (value) changes.set(name, plainText(value).split(/\s+/).map(id => originalIds.get(id) ?? id).join(" "));
      }
      const rawHref = node.attrs.get("href")?.value;
      const href = rawHref && plainText(rawHref);
      if (href?.startsWith("#") && originalIds.has(href.slice(1))) changes.set("href", "#" + originalIds.get(href.slice(1)));
    } else {
      for (const [name, unit] of node.attributeUnits) changes.set(name, translated.get(unit.id));
      if (node.tag === "html" || node.attrs.get("lang")?.value.toLowerCase() === "en") {
        changes.set("lang", edition.language.locale);
        if (node.tag === "html" || node.attrs.has("dir")) changes.set("dir", edition.language.dir);
      }
      const href = node.tag === "a" && node.attrs.get("href")?.value;
      const local = href && !node.attrs.has("download") && !node.attrs.has("data-language-original") &&
        /^(\/(?!\/)[^?#]*)([?#].*)?$/.exec(href);
      if (local && editions.has(editionRoute(edition.locale, local[1])))
        changes.set("href", plainText(editionRoute(edition.locale, local[1]) + (local[2] ?? "")));
      else if (local && originalPaths?.has(local[1])) {
        fallback = true;
        changes.set("hreflang", "en");
        changes.set("data-edition-fallback", "");
        const label = changes.get("aria-label");
        if (label) changes.set("aria-label", label + " — English");
      }
    }
    let contents = node.children.map(child => render(child, originalIds)).join("");
    if (fallback) contents += ' <span class="edition-fallback" lang="en" dir="ltr">EN</span>';
    if (!originalIds && node.paragraph === node && edition.parallelLabel) {
      const ids = new Map();
      const collect = child => {
        const rawId = child.attrs?.get("id")?.value;
        const id = rawId && plainText(rawId);
        if (id) ids.set(id, "edition-original-" + hash(node.paragraphId).slice(0, 12) + "-" + id);
        child.children?.forEach(collect);
      };
      node.children.forEach(collect);
      changes.set("data-paragraph-id", node.paragraphId);
      contents = `<span class="edition-copy">${contents}</span><span class="edition-original" lang="en" dir="ltr">${node.children.map(child => render(child, ids)).join("")}</span>`;
    }
    return opening(node, changes) + contents + node.close;
  };
  return render(source.root);
}
