// Synthetic records. The production catalog never imports this module.
import {createHash} from "node:crypto";
import {articleRevision} from "../src/editorial/article-content.mjs";

export const syntheticPlot = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR9sAAAAASUVORK5CYII=", "base64");
export const syntheticPdf = Buffer.from("%PDF-1.7\nSynthetic test header; not a public document.\n");
const sha = bytes => createHash("sha256").update(bytes).digest("hex");

export function revisionBound(record) {
  return {...record, review: {...record.review, revision: articleRevision(record)}};
}

export function fixtureArticle(kind = "paper") {
  const id = "fixture-" + kind;
  const category = kind === "book" ? "books" : ["essay", "blog-post"].includes(kind) ? "journal" : "research";
  return revisionBound({
    schema: 1,
    metadata: {id, category, path: "/" + category + "/" + id + "/", kind,
      originalLocale: "en", title: "Synthetic " + kind + " & layout fixture",
      excerpt: "For testing only. Fictional research and publication metadata.",
      publishedAt: "2026-12-01", revisedAt: "2026-12-02", approved: true},
    review: {reference: "Synthetic approval fixture", date: "2026-12-02"},
    body: {evidence: "educational", topics: ["fictional-counting-system"], citations: [
      {id: "example-reference", label: "Fictional citation", url: "https://example.test/reference?a=1&b=2"},
    ], assets: [
      {id: "one-pixel", file: "diagram.png", sha256: sha(syntheticPlot), role: "figure", label: "Synthetic fixture image"},
      {id: "fixture-pdf", file: "paper.pdf", sha256: sha(syntheticPdf), role: "download", label: "Synthetic PDF download"},
    ], versions: [{date: "2026-12-02", summary: "Synthetic version change."}], sections: [
      {id: "example", title: "Layout example", blocks: [
        {type: "paragraph", id: "long-intro", text: ("This fictional example exists only to verify reading behavior. ").repeat(70).trim()},
        {type: "list", ordered: false, items: ["One layout item", "Another layout item"]},
        {type: "quote", text: "A synthetic quotation."},
      ]},
      {id: "results", title: "Sample components", blocks: [
        {type: "code", language: "text", text: '<fictional-markup>\n' + "long-line-".repeat(28) + "end"},
        {type: "equation", label: "One plus one equals two", tokens: [
          {kind: "number", text: "1"}, {kind: "operator", text: "+"}, {kind: "number", text: "1"},
          {kind: "operator", text: "="}, {kind: "number", text: "2"},
        ]},
        {type: "figure", asset: "one-pixel", alt: "A single test pixel", caption: "A synthetic layout image.", width: 1, height: 1},
        {type: "table", caption: "Example layout table", heading: ["Item", "Description", "Method", "Result", "Context"],
          rows: [["One", "Long description", "Synthetic", "Illustrative result", "Fixture only"]]},
        {type: "citation", id: "source-mention", references: ["example-reference"]},
      ]},
    ]},
  });
}
