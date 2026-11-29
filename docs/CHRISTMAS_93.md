# Christmas ’93 · Scrapbook review

## Run the review build

```sh
npm ci
npm run check
npm run build:christmas-preview
python3 -m http.server 8767 --bind 127.0.0.1 --directory .artifacts/christmas-93/site
```

Open <http://127.0.0.1:8767/>. The book is at `/book/`. The direct sample letter is at `/book/#under-the-mistletoe`. This build uses the site's Node-generated HTML, TypeScript and Vite stack with a separate output directory. It contains only synthetic material. The public website and manual Cloudflare deployment have no entry point to the preview. The noindex directive signals indexing preferences and provides no access control.

## Design foundation

| Token | Value | Role |
| --- | --- | --- |
| Evergreen | `#233D30` | Environment, navigation and selected paper controls |
| Cranberry | `#74303B` | Binding, ribbon and headings on paper |
| Parchment | `#F6ECD8` | Pages and light text on dark surfaces |
| Antique gold | `#D8B77A` | Section labels, area accents and foil details |
| Midnight navy | `#263449` | Seasonal night palette for future room treatments |

The editorial rhythm is a quiet masthead, a single focal object, then readable details. Entry art is a synthetic 1990s living-room plate, with a separate animated gift. Book navigation frames the parchment spread like index tabs. The mobile spread stacks in reading order. Use Georgia for book headings and prose, system type for controls, 44px targets where space permits, and modest event-triggered motion with an OS override. The generated room plate is bundled as optimized WebP. The gift, leather, paper, tape, ornaments and map use CSS and small authored vectors. The chime is a four-note synthesized motif. There are no network-loaded fonts, analytics, audio files or rendering dependencies.

## Add approved material after the private release gate

The preview fixture has stable chapter IDs and independent paragraph, note, caption, timeline, keepsake, letter and wishlist fields. Keep it synthetic. For private material, load a validated, versioned content record server-side after authorization. Preserve stable chapter and item IDs so saved positions survive edits.

| Content | Proposed fields | Review before activation |
| --- | --- | --- |
| Memory | Stable ID, chapter ID, optional date precision, order, caption, body and asset references | Verify wording and dates with the people concerned. Leave uncertain details blank. |
| Photograph | Object ID, alt text, optional caption, display dimensions and editorial approval reference | Obtain appropriate permission, re-encode without EXIF/IPTC/XMP, check the output, and serve only selected derivatives. |
| Letter | Revision, recipient-visible text, editor role and private publication state | Review exact wording before reader access. Keep revisions and draft rendering private. |
| Original music | Object ID, title, creator and rights status, duration and accessible label | Confirm rights and provide an intentional play/pause control. Store tracks privately by default. |
| Wishlist | Stable idea ID, text and optional author for shared contributions | Preview selections are device-local. Use private, authorized storage only if shared editing is approved. |

### Private release gate

Use a dedicated family-scoped Cloudflare Access application. The Worker must enforce the family audience and explicit participant authorization before returning HTML, content JSON, media, range responses or conditional responses. Prefer a private R2 bucket using a Worker binding. Give the bucket no public endpoint. Return private no-store headers, keep the route out of the public sitemap, and keep content, identifiers and access tokens out of telemetry. Treat visibility of an account's owner tools as separate from family authorization.

Before inserting any real material, prove allowed and denied synthetic identities against the intended Cloudflare environment. Verify every page and media response, including direct URLs, HEAD, ranges, expired sessions and a signed-in identity with the wrong role. Verify header behavior through Cloudflare, cache isolation, absence from both release bundles and public logs, and recovery with the route disabled. Only activate the surprise after owner approval, applicable participant permission and final letter review.

Cloudflare references [Access for Workers](https://developers.cloudflare.com/workers/configuration/cloudflare-access/), [JWT validation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/), and [R2 public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/).

## Extend DevonAkins.com by reusing live routes

| Room | Current destination or scope |
| --- | --- |
| The Bookshelf / The Journal | Use `/fieldnotes/` and its existing writing alias. Feature books and essays with a clear editorial hierarchy. |
| The Arcade | Feature existing relevant work at `/work/`. Add playable pieces only as they ship. |
| The Garage | Use `/setup/` and `/live/` as canonical paths. Review the separate Garage candidate [#165](https://github.com/devonalanakins/devonakins.com/pull/165) before proposing a navigation change. |
| The Laboratory | Keep `/research/` and `/systems/`. Link directly to experiments and documentation. |
| The Music Room | Start from the existing `/listening/` surface. Add approved original audio when supplied. |
| The Classroom | Use `/courses/`; keep free lessons easy to find. |
| The Wishlist | Add a public destination only when there is a curated public list. The book's wishlist stays independent. |
| Watch & Listen | Keep `/watch/`, `/podcast/` and `/live/` as distinct, direct destinations. |
| The Family Room | Plan an authenticated entry after the private release gate. |

For a site-wide proposal, carry the pine backdrop, gold keylines, cranberry accents and photography into one entry composition. Put ordinary navigation in the masthead, and use a bookshelf, a workbench or a recording table as a secondary route into actual work. Open the homepage with the current work or featured episode. Room names make good visual labels alongside conventional destinations. The book is a separate review increment.

## Verification

```sh
npm test
LABORATORY_SITE_CANDIDATE=1 npm run build
npm run build:christmas-preview
node tests/christmas_release_boundary.mjs
python3 tests/christmas_preview_browser.py --engine chromium
python3 tests/christmas_preview_browser.py --engine webkit
```

Playwright and its browser binaries are required for the last two commands. The PR workflow runs them and retains synthetic screenshots. The test covers native reading without JavaScript, viewport fit, keyboard and dialog behavior, the skip path, the audio preference, OS reduced motion, and blocked browser capabilities. Automated WCAG checks supplement manual assistive-technology review. Linux WebKit results cannot establish Safari, iPhone or VoiceOver behavior.
