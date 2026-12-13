# Spatial Editorial release candidate

The candidate uses the existing Vite renderer and packaged Cloudflare Worker. Research, journal, publications, books, library, search, languages, engineering, professional work, About and résumé share one public shell. The editorial build serves the December 12, 2026 application résumé unchanged at the canonical download and its alias. The résumé page identifies the earlier print PDF and supports printing the current HTML résumé. Historical build variants retain their prior résumé bytes.

Home and About use the existing owner-approved photograph in responsive AVIF. The earlier generated likeness remains in source history. The research instrument remains a deterministic geometry demonstration with four integer basis settings. The book art represents a typographic concept for a manuscript in development. See [asset provenance](../evidence/editorial-asset-provenance.md).

The language directory tracks course references separately from this publication’s coverage. English is the only approved edition. Add an edition only after independent language review and owner approval against the exact source fingerprint. Keep draft translations outside the build.

## Reviewed editions and source identity

`src/editorial/editions.mjs` owns the public `approvedEditions` manifest. It is empty until actual language review and publication approval have been recorded. The manifest is a first-party build input, never a request parameter, browser preference, external feed, or runtime permission switch. The existing production release approval remains separate.

Each schema-version-2 record identifies its canonical locale, original public path, exact source revision, translator, independent reviewer, approval reference, complete document title, description, and an array of `{id, text}` translation units. Translation text is plain Unicode and is escaped exactly once. Do not store serialized HTML or positional string arrays in the manifest. The title and description must match the translated document and social metadata, preventing discovery text from making claims that the approved page does not contain.

`editionSource(markup)` returns stable semantic unit IDs, serialized source text, decoded `plainText`, an exact text revision, and paragraph IDs where applicable. Structural link changes around translated units also change the affected IDs, even if the visible wording is identical. Unit order is irrelevant; missing, duplicate, foreign, ambiguous, or stale units abort the build. The four study paragraphs have explicit IDs so the reader can pair complete paragraphs without breaking links, emphasis, anchors, or English-original references.

The legacy study-note fingerprint is retained for provenance: `add972acc8f9cef509d0356e80b04f01f75a16ac83fe00d3f63f686afe9637e1`, covering 89 units. The recovered German and Simplified Chinese files are still unreviewed positional drafts. They require explicit migration to the current IDs and fresh independent review; the updated shell and reader links change the current source fingerprint, and no legacy positional draft can pass current validation.

### Prepare and review a new edition

1. Plan only approved public routes. `prepareEditorialSource(path, plans)` accepts proposed catalog metadata (`locale`, `sourcePath`, `title`, `description`) and returns the original English source. This lets translators prepare search and language-directory pages against the intended catalog without publishing any translated route. Plans cannot contain translation text or approval fields.
2. Extract the units with `editionSource`. Translate every required unit using its stable ID and `plainText`. Include navigation, accessibility labels, metadata, controls, and each finite lattice announcement. Keep the mathematical model, URLs, citations, and exact approved résumé downloads intact.
3. Preserve `translate="no"` subtrees. Language autonyms and public catalog records retain their approved text, language tags, and original destinations. A translated search interface must not relabel an English record or rewrite it into a duplicate translated record.
4. Obtain independent review against the exact source and the complete planned catalog. Record the real approval reference; synthetic test names and `approved: true` in a fixture are not authorization. If content or structural identities have changed, regenerate the units and review the affected edition again.
5. Add the reviewed record to the manifest. `createEditorialSite` validates every record before exposing any route, search result, language link, sitemap entry, or reciprocal `hreflang`. Partial language coverage is permitted only as explicitly available individual pages; it is never reported as a complete website edition.

Localized URLs use `/editions/<canonical-lowercase-locale>/<original-path>`. A complete localized page has its own canonical URL and reciprocal alternate links to reviewed equivalents and the English original. Unavailable routes remain 404. Links from a partial edition to known untranslated pages are marked `EN`, have `hreflang="en"`, and preserve valid queries and fragments. Same-page anchors, external sources, approved downloads, and the English side of a bilingual paragraph retain their destinations.

The bilingual reader starts with both language versions visible, including without JavaScript. Its native checkbox hides or reveals the original; narrow screens stack the pair, wide screens use two columns, and print uses readable sequential paragraphs. Logical layout and language tags preserve RTL and CJK behavior. Dynamic search counts use the document locale, while motion and lattice controls reuse reviewed DOM text instead of inserting English strings.

### Public directory interaction

The site-wide search ranks existing rendered public cards by exact title, title prefix, title phrase and title-term matches, then preserves original order for ties. The DOM order follows the visible ranking for keyboard and assistive-technology navigation. Clearing restores the original directory order. Journal, publication and language directories retain curated order. Filtering is in memory only; it neither writes queries to storage nor requests a search service. Enter focuses the first matching site-wide link only outside input-method composition. No-script visitors retain the entire original public directory. Localized cards keep their reviewed title, text, language and destination; no new translated content is inferred.

### Measure actual coverage

```sh
node scripts/editorial-localization-report.mjs
```

The report separates course-catalog evidence from page availability and includes a source fingerprint and reviewed/unavailable status for each locale and original page. The current manifest has **15 English pages, zero approved translated pages, and zero complete translated locales**. The directory contains 44 candidate locale records, including entries whose course availability still needs confirmation. This is not a claim that 44 translated editions exist or that every course listing has been verified today.

Synthetic Arabic and Japanese records are test data only. The focused unit and integration tests exercise complete and partial editions, all 15 original routes, source drift, escaped content, linked paragraph pairing, discovery exclusions, protected language identities, and translated interactive controls. Browser fixture captures are explicitly labeled as fixtures and are never included in a public build.

## Verify and package locally

```sh
npm ci
npm run build
npm test
npm audit

export LABORATORY_SITE_CANDIDATE=1 COMPUTATIONAL_PORTFOLIO=1 EDITORIAL_PORTFOLIO=1
npm run build
node scripts/verify-computational-release.mjs
python3 tests/editorial_browser.py --engines chromium webkit

EDITORIAL_REVIEW=1 npm run build
node scripts/verify-computational-release.mjs
node scripts/build-editorial-preview.mjs
```

The opt-in preview package contains the editorial routes, their public assets, both approved RSS feeds and the résumé downloads. It uses no production bindings and sends noindex and no-store headers. Keep the review package isolated until approval. Both editorial packages deny old Christmas pages and photo URLs. The repository history, original archive and older release variants preserve the historical experience.

## Production cutover and rollback

1. Require Devon’s approval of the exact tested release candidate, including the portrait and social art. Resolve any content approvals, inspect the exact PR head and wait for the existing CI gates on the proposed main revision.
2. In the individually authorized Cloudflare account, record the active Worker version, deployment and matching `/_health` revision immediately before any separately authorized release. Keep that version as the rollback target.
3. Use the existing protected release workflow and observe the exact production revision, canonical pages, RSS, résumé hashes, privacy exclusions and retired URL responses before calling the release live.
4. If the release must be rolled back, restore the recorded previous Worker version through the authorized rollback procedure and verify the restored revision and observed behavior. Treat changes to source history as a separate decision.

### Global appearance and navigation

The header appearance disclosure applies System, Light or Dark without scrolling away from the current page. Its native select and the existing footer control share one validated local preference; changes synchronize across tabs and restored history entries when storage is available. Reader paper remains independent. The mobile menu and appearance disclosure are mutually exclusive; Escape returns focus to the summary, while pointer and keyboard focus outside close an open panel. The primary navigation includes an introduction to the public learning resources on Writing. The mobile menu also includes Professional and Publications. Without scripts, the appearance controls are hidden and native navigation remains usable. Decorative hero motion starts when visible and the operating system allows it. It pauses offscreen and in hidden tabs, and a local stop preference also disables the hero parallax. The interactive 3D view opens on request.
