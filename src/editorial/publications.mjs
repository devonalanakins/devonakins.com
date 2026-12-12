// Public-only editorial catalog. Never store drafts or private source records here.
// A new entry requires reviewed source and registered public metadata.
import {approvedArticleSources} from "./reviewed-articles.mjs";
import {validateArticle} from "./article-content.mjs";
export const siteOrigin = "https://devonakins.com";
export const author = "Devon Alan Akins";
export const feedPaths = Object.freeze({all: "/feed.xml", research: "/feeds/research.xml"});

const keys = ["approved", "category", "excerpt", "id", "kind", "originalLocale", "path", "publishedAt", "revisedAt", "title"];
const kinds = new Set(["study-note", "essay", "tutorial", "preprint", "paper", "experiment", "blog-post", "book"]);
const categories = new Set(["research", "journal", "books"]);
const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value + "T00:00:00Z")) &&
  new Date(value + "T00:00:00Z").toISOString().slice(0, 10) === value;
const validText = (value, max) => typeof value === "string" && value.length > 0 && value.length <= max &&
  value.trim() === value && !/[<>\u0000-\u001f\ufffe\uffff]/u.test(value) && value.isWellFormed();

export function validatePublications(records) {
  if (!Array.isArray(records)) throw new TypeError("Expected publication records");
  const ids = new Set(), paths = new Set();
  const validated = Array.from(records, record => {
    if (!record || Object.getPrototypeOf(record) !== Object.prototype ||
        Object.keys(record).length !== keys.length || !keys.every(key => Object.hasOwn(record, key)) ||
        record.approved !== true || !categories.has(record.category) ||
        !kinds.has(record.kind) || (record.kind === "book") !== (record.category === "books") || record.originalLocale !== "en" || typeof record.id !== "string" ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(record.id) ||
        record.path !== "/" + record.category + "/" + record.id + "/" ||
        !validText(record.title, 200) || !validText(record.excerpt, 1000) ||
        !validDate(record.publishedAt) ||
        !(record.revisedAt === null || (validDate(record.revisedAt) && record.revisedAt >= record.publishedAt)) ||
        ids.has(record.id) || paths.has(record.path))
      throw new Error("Invalid or unapproved publication record");
    ids.add(record.id);
    paths.add(record.path);
    return Object.freeze({...record});
  });
  return Object.freeze(validated.sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt) || a.id.localeCompare(b.id, "en")));
}

// This is the existing, already selected editorial study note, not a new paper.
// The date is the date stated on the original note; no revision date was supplied.
const migrationNoteRecord = Object.freeze({
  id: "cryptographic-migration",
  path: "/research/cryptographic-migration/",
  category: "research",
  kind: "study-note",
  title: "Why long-lived data needs cryptographic migration",
  excerpt: "A reading note on public-key transitions and the security lifetime of digital records.",
  originalLocale: "en",
  publishedAt: "2026-12-06",
  revisedAt: null,
  approved: true,
});

export function createPublicationCatalog(sources = approvedArticleSources) {
  if (!Array.isArray(sources)) throw new TypeError("Expected reviewed article sources");
  const articles = Object.freeze(Array.from(sources, record => validateArticle(record)));
  const records = validatePublications([migrationNoteRecord, ...articles.map(entry => entry.metadata)]);
  return {articles, records};
}

const publicCatalog = createPublicationCatalog();
export const publications = publicCatalog.records;
export const reviewedArticles = publicCatalog.articles;

export const kindLabel = kind => ({
  "study-note": "Independent study note", essay: "Essay", tutorial: "Tutorial",
  preprint: "Preprint", paper: "Paper", experiment: "Experiment", "blog-post": "Blog post", book: "Book",
})[kind];
export const displayDate = date => new Intl.DateTimeFormat("en-US", {
  year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
}).format(new Date(date + "T00:00:00Z"));
const xml = value => String(value).replace(/[&<>"']/g, c =>
  ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&apos;"})[c]);

export function renderRss(category = "all", records = publications) {
  if (typeof category !== "string" || !Object.hasOwn(feedPaths, category)) throw new RangeError("Unknown feed");
  const entries = validatePublications(records).filter(record => category === "all" || record.category === category);
  const title = author + (category === "research" ? " — Research" : " — Journal");
  const channelPath = category === "research" ? "/research/" : "/journal/";
  // RSS requires an RFC 822 timestamp. Midnight UTC encodes the recorded
  // publication date consistently; it does not assert a known time of day.
  const items = entries.map(record => {
    const url = siteOrigin + record.path;
    return "<item><title>" + xml(record.title) + "</title><link>" + xml(url) +
      '</link><guid isPermaLink="true">' + xml(url) + "</guid><description>" + xml(record.excerpt) +
      "</description><category>" + xml(kindLabel(record.kind)) + "</category><pubDate>" +
      new Date(record.publishedAt + "T00:00:00Z").toUTCString() + "</pubDate></item>";
  }).join("\n");
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>' + xml(title) +
    "</title><link>" + siteOrigin + channelPath + "</link><description>Independent writing and research by " +
    xml(author) + '.</description><language>en</language><atom:link href="' + siteOrigin + feedPaths[category] +
    '" rel="self" type="application/rss+xml"/>\n' + items + "\n</channel></rss>\n";
}
