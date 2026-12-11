import { createHash } from "node:crypto";
import { languageFor } from "./languages.mjs";

// This manifest contains public, independently reviewed editions only.
// Draft translations and their source documents belong outside the site build.
export const approvedEditions = Object.freeze([]);

const escape = value => value.replace(/[&<>"']/g, token =>
  ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"})[token]);
const attribute = /\b(aria-label|alt|placeholder|title)="([^"]*)"/g;
const metadata = /\b(?:name="description"|property="og:(?:title|description|image:alt)")/;
const htmlToken = /<!--[^]*?-->|<(?:[^'"<>]|"[^"]*"|'[^']*')*>|[^<]+/g;
const cleanText = (value, limit) => typeof value === "string" && value.trim() === value &&
  value.length > 0 && value.length <= limit && value.isWellFormed() &&
  !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(value);

export function editionRoute(locale, sourcePath) {
  return "/editions/" + locale.toLowerCase() + sourcePath;
}

export function indexEditions(records, originalPaths) {
  const editions = new Map();
  for (const entry of records) {
    const language = languageFor(entry.locale);
    if (!language || language.locale === "en" || !originalPaths.has(entry.sourcePath) ||
        entry.sourcePath === "/404/" || entry.approved !== true ||
        !/^[a-f0-9]{64}$/.test(entry.sourceRevision) ||
        !cleanText(entry.translator, 120) || !cleanText(entry.reviewer, 120) ||
        entry.translator === entry.reviewer || !cleanText(entry.approval, 160) ||
        !cleanText(entry.title, 200) || !cleanText(entry.description, 600) ||
        (entry.parallelLabel !== undefined && !cleanText(entry.parallelLabel, 80)) ||
        !Array.isArray(entry.translation) || !Array.from(entry.translation).every(text => cleanText(text, 5000))) {
      throw new Error("Invalid public edition or missing independent translation review");
    }
    const route = editionRoute(language.locale, entry.sourcePath);
    if (editions.has(route)) throw new Error("Duplicate public edition");
    editions.set(route, Object.freeze({...entry, language, route, translation: Object.freeze([...entry.translation])}));
  }
  return editions;
}

// The only HTML input is a trusted first-party renderer. Approval covers the
// source text and accessibility labels, and each translated unit is escaped.
function visitUnits(markup, visit) {
  let readerParagraph = false;
  return markup.replace(htmlToken, token => {
    if (token.startsWith("<")) {
      readerParagraph = /^<p\b[^>]*\sdata-reader-paragraph(?:\s|>)/.test(token);
      if (token.startsWith("<!--")) return token;
      const edited = token.replace(attribute, (full, key, value) =>
        value ? `${key}="${visit(value, "attribute")}"` : full);
      return metadata.test(edited)
        ? edited.replace(/\bcontent="([^"]*)"/, (_, value) => `content="${visit(value, "metadata")}"`)
        : edited;
    }
    const text = token.trim();
    if (!text || /^[\s→↑·☰]+$/.test(text)) return token;
    return token.replace(text, () => visit(text, readerParagraph ? "reader-paragraph" : "text"));
  });
}

export function editionSource(markup) {
  const units = [];
  visitUnits(markup, (text, kind) => {
    units.push({text, kind});
    return text;
  });
  return {units, revision: createHash("sha256").update(JSON.stringify(units)).digest("hex")};
}

export function renderReviewedEdition(markup, edition, editions) {
  const source = editionSource(markup);
  if (edition.sourceRevision !== source.revision || edition.translation.length !== source.units.length)
    throw new Error("Public edition is incomplete or its source revision has changed");
  let unit = 0;
  return visitUnits(markup, (original, kind) => {
    const translated = escape(edition.translation[unit++]);
    return kind === "reader-paragraph" && edition.parallelLabel
      ? `<span class="edition-copy">${translated}</span><span class="edition-original" lang="en" dir="ltr">${original}</span>`
      : translated;
  }).replace('<html lang="en" id="top">', `<html lang="${edition.language.locale}" dir="${edition.language.dir}" id="top">`)
    .replace(/(<a\b[^>]*?\shref=")(\/(?!\/)[^"#?]*)(#[^"]*)?"/g, (full, prefix, path, anchor = "") => {
      const translated = editionRoute(edition.locale, path);
      return editions.has(translated) ? `${prefix}${translated}${anchor}"` : full;
    });
}
