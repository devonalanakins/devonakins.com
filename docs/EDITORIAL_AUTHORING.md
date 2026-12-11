# Publishing on DevonAkins.com

The editorial site builds static routes from the publication catalog. The cryptographic migration study note retains its original permalink, date, text, references and RSS GUID. Structured records in `src/editorial/reviewed-articles.mjs` extend the catalog after human review. The same record supplies the article, canonical metadata, journal, catalogs, search directory, sitemap and RSS.

## Draft and review

Use a private directory outside the checkout. The offline tool creates new files with restricted permissions and refuses to overwrite an existing file.

```sh
node scripts/editorial-author.mjs template /path/to/private/draft.json paper my-paper 2026-12-11
node scripts/editorial-author.mjs validate /path/to/private/draft.json
node scripts/editorial-author.mjs preview /path/to/private/draft.json /path/to/private/review.html
```

Choose an actual publication date before review. Supported kinds are study note, essay, tutorial, blog post, experiment, preprint, paper and book. Use stable lowercase hyphenated IDs. Essays and blog posts can use the journal, research can use the research catalog, and book publications use the books catalog. The validator reports the prospective permalink and source revision. The local preview uses the article renderer to display the text and structure. It displays figure captions and alternative text, so the reviewer should also inspect the exact image and PDF assets separately.

### Content blocks

| Type | Body fields |
| --- | --- |
| `paragraph` | Stable `id` and `text`. The ID also supports reviewed translated editions. |
| `quote` | `text` |
| `list` | Boolean `ordered` and text `items` |
| `code` | `language` and `text`. The renderer escapes the code and preserves indentation. |
| `equation` | Spoken `label` and `tokens` with `kind` (`identifier`, `number`, `operator`, `text`) and `text`. |
| `figure` | Approved asset ID, `alt`, `caption`, `width` and `height` |
| `table` | `caption`, `heading` and `rows` |
| `citation` | Stable mention `id` and citation IDs in `references`. |
| `link` | `label` and HTTPS `url` |

Sections have stable IDs, titles and block lists. Citations have an ID, label and HTTPS destination. List topic IDs as lowercase hyphenated slugs. Evidence labels describe the nature of the work. The publication kind alone conveys no peer-review status. Enter actual revision notes and dates in `versions` when applicable.

### Public inclusion

1. Obtain documented authorization for the precise metadata, text, citations and asset bytes. Use a public-safe approval reference and date. The source digest binds the corresponding public metadata and body. If either changes, obtain approval for the revised digest.
2. Add the reviewed record to `approvedArticleSources` with `metadata.approved: true` and a `review` object containing `reference`, `date` and `revision`. Use the prospective revision reported for the approved draft. Keep private reviewer information and rejected drafts outside this repository.
3. Add each approved asset to `src/editorial/publication-assets/<article-id>/`. Describe it in the article with an ID, label, basename, SHA-256 digest and its `figure` or `download` role. Figures support PNG, JPEG, WebP and AVIF. Downloads are PDF. Inspect PDFs and their metadata before approval. Packaging verifies the bytes, type and image dimensions. The public article link uses the same approved asset list.
4. Run the editorial build, the release verifier and the browser suites. Confirm the rendered URL, feeds, sitemap, catalog and search. Add a translation only through the independent reviewed-edition process. Retain existing URL and paragraph identities when revising published work.
