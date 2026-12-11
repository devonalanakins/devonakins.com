# Spatial Editorial release candidate

The candidate uses the existing Vite renderer and packaged Cloudflare Worker. Research, journal, publications, books, library, search, languages, engineering, professional work, About and résumé share one public shell. Existing bookmarks and the approved PDF bytes are verified. The application résumé and print edition remain the previously approved versions, as the résumé page explains.

The owner-selected, AI-generated editorial likeness on Home and About is disclosed in the image caption. The previous portrait variants remain in source. The research instrument remains a deterministic geometry demonstration with four integer basis settings. The book art represents a typographic concept for a manuscript in development. See [asset provenance](../evidence/editorial-asset-provenance.md).

The language directory tracks course references separately from this publication’s coverage. English is the only approved edition. Add an edition only after independent language review and owner approval against the exact source fingerprint. Keep draft translations outside the build.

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
