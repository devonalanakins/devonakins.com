# Editorial cohesion review — 2026-12-05

Base: fbe12e2be613c364202eeb23d1fec628bbd1af31 (PR #185). The production home and work journal were independently rendered; mobile screenshots of /resume/, /about/, /work/merit/ and /research/ show prior shells. The résumé shows the superseded yellow hoodie portrait. Research still leads with neural criticality despite the approved computational cryptography direction. The about source retains the previous podcast name.

This first change aligns /resume/, /about/ and /research/ with the editorial shell and keeps all existing paths, original résumé PDF, seasonal archive, private boundaries and historical models. No claims about a new research result, formal title or released podcast are introduced.

Remaining work: inspect all reachable and indexed routes, including project case studies, development hub, individual research notes, creator/media pages, writing pages and the legacy redirects. Retain functional work and approved public records; consolidate redundant navigation and archives without deleting source or impairing private services. Audit portrait and social metadata derivatives, and exclude unreferenced legacy assets from the editorial release only after reference checking. Check redirects and sitemap together. Do not retire a route with a verified public function without a suitable replacement.

Release gate: exact-head build, Node tests, editorial browser review (including the new detail routes), link and asset checks, human inspection of desktop/mobile screenshots, and existing protected deployment approval. No production publication is implied by this change.

## Consolidation candidate

The editorial build uses one server-rendered shell for 39 indexed portfolio pages. A separate Christmas ’93 experience is the 40th indexed URL. The portfolio sitemap previously had 48 URLs. The original PDF remains at its established URL as a downloadable software résumé. The web résumé leads with Nona Neuropsychology and identifies computational cryptography as current work. The publishing manifests contain no approved Open Lab Live episodes or Watch recordings as of December 6, 2026.

### Route dispositions

| Classification | Routes | Destination or scope |
| --- | --- | --- |
| RETAIN | `/`, `/work/` | Portfolio homepage and journal. The journal includes the full project index and workshop illustration. |
| REDESIGN | `/resume/`, `/about/`, `/research/`, `/systems/`, `/listening/`, `/writing/`, `/404/` | Shared editorial shell. The 404 template is excluded from the sitemap. Listening uses the existing consent-gated data projection. |
| REDESIGN | `/work/merit/`, `/work/mizvo/`, `/work/rhen-language/`, `/work/squelch/`, `/work/vesper/`, `/work/operations/`, `/work/anevum/`, `/work/ideaflow/`, `/work/devonstation/`, `/work/knowledge/`, `/work/devonakins/`, `/work/cristybreathe/` | Existing project publication policy and approved evidence links. |
| REDESIGN | `/podcast/`, `/watch/`, `/live/`, `/setup/`, `/courses/`, `/courses/man-of-the-house/start/` | Existing media, live and learning functions. The podcast index uses the current Open Lab Live identity. |
| RETAIN | `/activity/`, `/workshop/`, `/writing/trans-cosmic/`, `/writing/the-genius-idiot/`, `/fieldnotes/periodic-signals/`, `/fieldnotes/public-evidence/`, `/research/grainit/` | Independent notes, public development records and manuscripts presented in the editorial shell. |
| ARCHIVE | `/research/criticality/`, `/research/psychopharmacology/`, `/research/biocomputing/`, `/research/quantum/`, `/research/mathematics/`, `/work/rhen/` | Existing bookmarks and public historical work. The exponential-decay model retains its half-life URL presets and slider. |
| ARCHIVE | `/christmas/` and `/christmas/book/` | Separate seasonal artwork and navigation. Existing approved media scope. |
| CONSOLIDATE | `/contact/`, `/developer/`, `/fieldnotes/`, `/index/` | 308 to `/#contact`, `/work/#development`, `/writing/#fieldnotes` and `/work/#project-index`, respectively. |
| CONSOLIDATE | `/learn/`, `/portfolio/`, `/studio/`, `/work/writing/` | 308 to `/courses/#learning-library`, `/about/`, `/about/#creative-practice` and `/writing/`, respectively. |
| REDIRECT | `/projects/`, `/source/`, `/experience/`, legacy project aliases | Existing behavior. The release verifier separately checks slash and index-document variants of the eight new redirects. |
| PROTECTED | Owner, administration, private family, identity and publishing endpoints | Existing Worker access boundaries and environment. No provider configuration change. |
| RETIRE AFTER APPROVAL | None | Original source and production rollback version remain available. |

### Visualization and browser choices

The study-to-observatory transition uses the approved responsive sky and separate vector layers. Viewport-aware transforms run only for onscreen artwork on wide fine-pointer layouts, and skip reduced-motion visitors. CSS scroll timelines drive the reading-progress rule where supported. Browsers without that support use the existing requestAnimationFrame fallback. Cross-document transitions are a short opt-in on supporting engines when motion is allowed. HTML navigation and the static mathematical figure work without scripts. The Lissajous demonstration reuses the existing analytic model with native range controls. The project index uses a separate small module shared with the demonstration, with HTML links rendered before enhancement.

The composition draws on NASA Eyes’ distinction between exploration and explanatory reading, and on Cooper Hewitt’s practice of attaching discoverable detail to the object in view. CSS and SVG fit this site’s needs without introducing a new browser-renderer dependency, downloads for full 3D environments or a required GPU path. The standalone Christmas archive and older build variants continue to use their existing renderer. AVIF bandwidth is reserved for visible, appropriately sized raster assets. The illustrated workshop is in the scroll journey rather than the homepage’s critical rendering path.

References: [MDN scroll-driven animations](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations), [Chrome cross-document transitions and fallback](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/cross-document-transitions), [MDN WebGPU availability](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API), [Three.js MIT license](https://github.com/mrdoob/three.js/blob/dev/LICENSE), [web.dev responsive images](https://web.dev/articles/serve-responsive-images), [Apple motion guidance](https://developer.apple.com/design/human-interface-guidelines/motion), [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [NASA interactives](https://www.nasa.gov/interactives/), [Cooper Hewitt interactive collection context](https://www.cooperhewitt.org/exhibitions/using-the-pen/).

### Editorial asset manifest

| Files under `public/editorial/` | Origin and rights | Delivery dimensions and use |
| --- | --- | --- |
| `devon-portrait-*.avif` | Owner-provided photograph, approved in PR #185. Permission applies to this site. | 576 × 768 and 1152 × 1536, home and web résumé. |
| `studio-*.webp`, `paper-768.webp` | Approved handoff's illustrative study and procedural paper, portfolio artwork. | 768 × 512, 1200 × 800, 1536 × 1024 and 768 × 768. Responsive home treatment and shared surface. |
| `research-sky-*.webp`, `mountains-*.svg`, `golden-geometry.svg` | Approved handoff's procedural sky, original vector geometry and landscapes. | 960 × 360 through 3840 × 1440, with resolution-independent vectors. Home, journal and footer. |
| `cryptography.svg`, `grainit-mesh.svg` | Original mathematical illustrations from the approved handoff. | 800 × 450 SVG viewboxes. Journal and research. No scientific result is inferred from the artwork. |
| `accessibility.webp`, `anevum.webp`, `books.webp`, `bonsai.webp`, `software.webp`, `microphone.webp` | Original editorial illustrations recovered from PR #185. | 758 × 502, with 640 × 425 software and microphone images. Journal, podcast and video library. |
| `workbench-*.avif`, `workbench.webp` | Original generated concept art for this release. Imagined unbranded equipment and drafting art. Source master 1774 × 887. | AVIF 640 × 320 (19 KB), 1120 × 560 (49 KB), 1760 × 880 (101 KB). 1120 × 560 WebP fallback (88 KB). Lazy loaded on journal and workshop. |
| `source-serif-4*.woff2` | Adobe Source Serif 4 v5.3.1, SIL Open Font License. Copy included alongside the fonts. | Self-hosted variable Latin upright and italic. |
| `social-card.jpg`, `favicon.svg`, generated PNGs and `manifest.webmanifest` | Repository's first-party editorial identity. | 1200 × 630 share card. SVG favicon and 32, 180, 192 and 512 px raster variants. |

Portfolio illustrations indicate subjects and creative interests. They depict imagined spaces and objects. No third-party photograph, team livery or product-mark asset was added.

### Release checkpoint

Production was independently queried before work. `/_health` reported `fbe12e2be613c364202eeb23d1fec628bbd1af31` with the editorial variant. The preceding GitHub deployment record for that revision identifies Cloudflare version `53d5c213-0395-4715-8325-96e1bb4ea5ee` and deployment `14cc37c5-17a1-476d-8d84-cfdc1835c586`. Reconcile those observations with the protected workflow’s active-version read before release. Preserve the existing Threads and signed receiver settings. If this candidate is deployed and regresses, restore the exact version recorded at preflight and independently check the apex revision and the preserved services.
