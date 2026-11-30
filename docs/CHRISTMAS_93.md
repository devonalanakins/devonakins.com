# Christmas ’93 · Scrapbook review

## Run the review build

```sh
npm ci
npm run check
npm run build:christmas-preview
python3 -m http.server 8767 --bind 127.0.0.1 --directory .artifacts/christmas-93/site
```

Open <http://127.0.0.1:8767/>. The book is at `/book/`. The direct sample letter is at `/book/#under-the-mistletoe`. This build uses the site's Node-generated HTML, TypeScript and Vite stack with a separate output directory. It contains only synthetic material. The standalone preview is separate from the public Laboratory pages and deployment. The noindex directive signals indexing preferences and provides no access control.

## Design foundation

| Token | Value | Role |
| --- | --- | --- |
| Evergreen | `#233D30` | Environment, navigation and selected paper controls |
| Cranberry | `#74303B` | Binding, ribbon and headings on paper |
| Parchment | `#F6ECD8` | Pages and light text on dark surfaces |
| Antique gold | `#D8B77A` | Section labels, area accents and foil details |
| Midnight navy | `#263449` | Seasonal night palette for future room treatments |

The editorial rhythm is a quiet masthead, a single focal object, then readable details. The opening is a hand-built miniature rendered with the site's existing Three.js dependency. A snowy window, table lamp, garland, book spines, layered pine, ornaments and woven rug establish the room. The camera approaches as the ribbon, lid and folded sides move independently. The leather book lifts, turns into the light and physically opens and briefly holds before the reader lands on the first page. Book navigation frames the parchment spread like index tabs. The mobile spread stacks in reading order. Use Georgia for book headings and prose, system type for controls, 44px targets where space permits, and modest event-triggered motion with an OS override. The original image and animated CSS gift provide a fallback. Book turns animate decorative parchment leaves in the direction of travel. The cover, timber and paper textures are painted procedurally, and the eight-note bell phrase is synthesized on-device when the reader opts in. No network-loaded fonts, analytics or media vendors are involved.

The entry now uses more periwinkle, mint, raspberry and amber in the room and the arcade-style Christmas countdown. The clock uses the reader's local midnight at the start of December 25, shows a greeting throughout Christmas Day and rolls over to next year's date on December 26. Gift, book and letter access remain available throughout the year.

The game shelf names Devon's Hammer Editor and Half-Life modding, Skyrim, World of Warcraft, D&D and Donkey Kong influences. The CRT platform vignette, controller, d20 and framed wireframe are original miniature props.

Three.js is a deferred entry-page chunk with a bundled license. The scene renders at up to roughly 33 frames per second and 750,000 physical pixels. The renderer pauses while offscreen, hidden or manually paused, and releases its GPU resources on exit. The reader can disable 3D. Reduced-motion readers bypass the sequence and keep the static book and direct letter links.

## Publish the public arcade

The Laboratory build packages the public Arcade at `/christmas/` and the sample scrapbook at `/christmas/book/`. The Laboratory home links to the Arcade and the sitemap lists its entry. The sample book is marked noindex. The public build always uses authored sample content, and its renderer rejects a private edition passed to the public mode.

Run the repository’s manual Laboratory deployment for the exact tested `main` SHA. Preserve the existing Threads and GitHub OIDC settings. The release preflight checks the public archive, navigation and asset isolation. After deployment it confirms the production SHA, anonymous Arcade and sample-book responses, first-party scripts, and private-route absence. The Family Room uses a separate Worker and release gate.

The public Laboratory shell, creator pages and Arcade share a Central Florida winter layer. The home postcard is an original fictional park scene. The Arcade window uses a painted Florida lagoon with palm lights, storybook spires and a studio globe. The Snowfall toggle follows the visitor across public pages on this origin. System reduced motion disables it, hidden tabs suspend it, and the layer is cosmetic and pointer-transparent. The seasonal shell is scoped to Laboratory and the public Arcade build.

## Prepare a private edition offline

The same book renderer accepts an edited release manifest with stable chapter IDs, plain-text paragraphs and letter, optional timeline and photograph records, and an optional original MP3. Authored content lives in a dedicated private R2 release prefix. The Worker renders it after authorization. It never packages the manifest into public Git, CI, Vite, the public Worker or the public sitemap.

```sh
npm run build:christmas-private-shell
node scripts/prepare-christmas-release.mjs template
node scripts/prepare-christmas-release.mjs photo /path/to/approved-photo.jpg
node scripts/prepare-christmas-release.mjs release edition-01 \
  .local/christmas-93-content/book-template.json .local/christmas-93-content/media
```

Edit the private template before preparing the release. The photo command auto-orients, resizes and re-encodes into WebP without metadata. It prints a content-addressed key and dimensions. Add these three fields plus meaningful `alt` and `caption` to the intended chapter's `photos` array. Add memories as plain text and put the reviewed letter in the top-level `letter` array. The template uses the fixed six chapter IDs.

For in-book music, prepare audio that you have permission to host as metadata-free MP3, calculate its SHA-256, and save it as `<digest>.mp3` in the local media directory. Keep an existing single `music` object with `key` and `title`, or use `playlist` for an ordered list of 1–12 distinct objects in the same format. The book waits for Play, then loops the single track or advances through and repeats the list. Each file is separately authorize-checked, range-enabled, and subject to the media size limit.

A `spotifyPlaylistId` may point to a playlist that its owner specifically chose to share. It adds a link in the private book without loading an embedded player or requesting account access. The owner's Spotify profile URL provides no access to their Liked Songs. The private book also links to the official Apple Music listings for the Friends theme and selected bands.

The release command checks every referenced object and strips fields outside the manifest schema. It writes the approved manifest, shell assets, and referenced media to `.local/christmas-93-content/releases/<release-id>/`, with a new release ID for each revision. Keep these files in authorized private storage. The prepare command performs no upload.

### Private release gate

`wrangler.family.jsonc` defines an isolated Family Room Worker with public preview endpoints disabled. It starts off and has no deployed bindings or hostname in source. The public Worker and its release workflow are independent of this configuration.

| Setting | Approved Cloudflare setup |
| --- | --- |
| Host and Access | Host `family.devonakins.com` with an Access application covering the entire host and an explicit allowed-reader policy. |
| `ADVENTURE_BOOK_AUD` | The dedicated Access application's audience. The Worker checks Cloudflare's runtime-authenticated context. |
| `ADVENTURE_BOOK_READERS` | A secret comma-delimited allowlist of approved reader email addresses. |
| `ADVENTURE_BOOK_BUCKET` | A dedicated R2 binding with public URLs and public access disabled. |
| `ADVENTURE_BOOK_RELEASE` | An immutable release ID in the bucket under `adventure-book/<release-id>/`. Upload the prepared files under that prefix. |
| `ADVENTURE_BOOK_ENABLED` | Set to `true` only during an approved review or release. All other values deny access. |

The family origin is distinct so public-site code and browser storage do not share the book's origin. The Worker checks the exact origin, audience, and reader before reading storage. The manifest stays internal, only known shell assets and referenced media are servable, and every response carries no-store headers. The private route is `/family/adventure/`.

After approval, configure Access and a private bucket for a synthetic staging release. Keep the production surprise offline while proving allowed read, anonymous denial, wrong identity and audience denial, expiry and revocation, direct image/audio URLs, HEAD, ranges, cache isolation and rollback with the gate disabled. Include real iPhone Safari and VoiceOver. Switch the release ID only after approved content is fully staged and verified, keeping the prior release ID for rollback. Review the exact letter and get appropriate permission before any public use of family material.

Cloudflare references [Access for Workers](https://developers.cloudflare.com/workers/configuration/cloudflare-access/) and [R2 private buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/).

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
npm run build:christmas-private-shell
node tests/christmas_release_boundary.mjs
python3 tests/christmas_preview_browser.py --engine chromium
python3 tests/christmas_preview_browser.py --engine webkit
python3 tests/christmas_diorama_browser.py
```

Playwright and its browser binaries are required for the last two commands. The PR workflow runs them and retains synthetic screenshots. The test covers native reading without JavaScript, viewport fit, keyboard and dialog behavior, the skip path, the audio preference, OS reduced motion, and blocked browser capabilities. Automated WCAG checks supplement manual assistive-technology review. Linux WebKit results cannot establish Safari, iPhone or VoiceOver behavior.

The review workflow exercises the Family Room Worker in local workerd with a local R2 binding and synthetic Access contexts. A separate synthetic Chromium check loads the protected shell and an image, verifies direct anonymous denial and takes mobile and desktop captures. Cloudflare identity propagation requires hosted staging validation.

## Gift soundtrack and private snowfall

The selected gift song is [If You Can't Hang by Sleeping With Sirens](https://music.apple.com/us/album/if-you-cant-hang/1675488719?i=1675488723). During the public unwrap sequence the entry fetches the canonical book, including the Worker-approved photo gallery. At the reveal it opens the book in the same document and updates the URL to the shareable chapter link. The compact disclosure mounts the official Apple Music embed and keeps it mounted between chapters. Closing the disclosure or leaving the document releases the player. Direct book visits stay quiet, and the ordinary navigation path remains available if the handoff fails. Apple may require native Play, sign-in or a subscription. An embedded frame loading does not establish audible playback. Real iPhone Safari playback remains a device acceptance check.

The Apple Music frame source is allowed on both public Christmas HTML routes. It does not change the Family Room policy. The private entry and book keep their existing controls. Public snowfall uses the shared, persisted Laboratory setting.

The public reader pairs accessible paper spreads with six Three.js pop-ups, a curved page mesh and a kinetic M87 finale. The semantic chapters and photograph links work without WebGL. Reduced motion skips the opening animation and 3D pop-ups. The artwork in the public gift room is an original generated environment plate with no personal photographs.

## Approved public photographs

Only the six explicitly approved WebP photographs are eligible for the live public scrapbook. Their bytes stay in the dedicated R2 bucket `devonakins-christmas-approved-media`, with bucket public URLs disabled, not in Git or CI. The Laboratory release preflight binds that exact bucket as `CHRISTMAS_APPROVED_MEDIA`, preserving existing runtime configuration. The Worker serves only the exact six names and checks recorded object sizes and ETags, replacing the first three chapter placeholders only when all six approved objects exist. The public edition uses separate gift copy, the owner's supplied M87 inscription, and original illustration motifs. The private Family Room and original private letter stay unchanged. The public gift does not add private media or personal history. Missing or altered media fails closed. The public build without the binding remains synthetic. Production acceptance must check all six live photo responses and the book HTML, in addition to the existing protected release workflow.
