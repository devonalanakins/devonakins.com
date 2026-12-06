# Living Portfolio replacement

The December 6 handoff supersedes the earlier consolidation candidate in PR #186. The release uses the existing editorial variant and Cloudflare Worker. Git history and the default build variant preserve the earlier implementations.

## Design and public claims

The hybrid concept supplies the name-first hero and navy-to-paper transition. The authority concept supplies the negative space, projection and depth. The editorial concept supplies the long-form reading and résumé style. The immersive research concept supplies the optional instrument, which is a mathematically defined two-dimensional lattice. The hero projects a finite cube of integer lattice coordinates. It illustrates geometry. The online figure and controls describe basis vectors and the determinant, with the initial figure rendered on the server.

The public title matches both the downloadable live résumé and the previously approved release wording, **Nonclinical Operations & Technology Lead, Nona Neuropsychology**. The HTML and revised one-page PDF use shared role, experience and education content. The Valencia AA, Arkansas undergraduate mathematics coursework, UCF undergraduate physics coursework and EMT training were reconciled across public and supplied records. The Arkansas attendance-year range is omitted because the records available for review contain different date contexts. No institutional transcript, formal CEO appointment or current credential was independently confirmed. Licensed practitioners direct clinical care. Contact remains the public portfolio inbox.

The current research is an early-stage direction in computational cryptography and post-quantum information security. The study note cites the final NIST IR 8547, FIPS 203–205 and academic work on quantum algorithms and resource estimation. The research copy makes no claim of a solved problem, institutional affiliation, released security product or compliance certification.

## Route dispositions

| Classification | Routes | Behavior |
| --- | --- | --- |
| Replace | `/`, `/about/`, `/research/`, `/resume/`, `/writing/` | Unified editorial and research presentation. |
| Add | `/professional/`, `/engineering/`, `/research/cryptographic-migration/` | Nonclinical practice scope, selected engineering evidence and sourced introductory note. |
| Preserve | `/christmas/`, `/christmas/book/`, their slash and index-document aliases | Existing seasonal renderer, static bundle, Christmas-only CSP and approved production photo binding. The book stays out of the sitemap. |
| Preserve | `/professional/devon-akins-resume.pdf`, `/resume.pdf` | Same updated PDF bytes at the existing URLs. |
| Redirect | `/contact/`, `/developer/`, `/experience/`, `/fieldnotes/`, `/index/`, `/portfolio/`, `/projects/`, `/source/`, `/systems/`, `/work/`, `/work/aiei/`, `/work/devonakins/`, `/work/knowledge/`, `/work/merit/`, `/work/operations/`, `/work/writing/` | 308 to a matching successor or anchor defined in `src/editorial/routes.mjs`. Slashes, index-document variants and query strings are covered. |
| Retire from editorial output | `/listening/`, `/activity/`, `/fieldnotes/periodic-signals/`, `/fieldnotes/public-evidence/`, `/watch/`, `/podcast/`, `/courses/`, `/setup/`, `/live/`, `/courses/man-of-the-house/start/`, `/studio/`, `/workshop/`, `/learn/` | 404 with the new shared shell. Source history retained. |
| Retire from editorial output | `/work/mizvo/`, `/work/rhen-language/`, `/work/squelch/`, `/work/vesper/`, `/work/rhen/`, `/work/anevum/`, `/work/ideaflow/`, `/work/devonstation/`, `/work/cristybreathe/` | 404. Approved links for selected retained projects point to their actual repositories. |
| Retire from editorial output | `/research/psychopharmacology/`, `/research/criticality/`, `/research/grainit/`, `/research/biocomputing/`, `/research/quantum/`, `/research/mathematics/`, `/writing/trans-cosmic/`, `/writing/the-genius-idiot/` | 404. Public content names topics and manuscripts where they remain relevant. |
| Protect | Existing owner pages, private APIs, unrelated Workers and domains | Existing handlers, permissions, CI and binding controls remain in place. |

The editorial sitemap contains eight portfolio URLs and the existing Christmas entry. The isolated preview sets noindex headers, has no production bindings, and routes the Christmas links to the original site. Local integration checks use the full packaged production candidate, including the existing seasonal build.

## Asset and motion provenance

| Asset | Origin and usage |
| --- | --- |
| `heroLattice()` and `latticeStudy()` | First-party vector drawings generated from integer coordinates. SVG keeps nodes and labels sharp without a large raster or a new graphics dependency. |
| `research-sky-960.webp` and `research-sky-1920.webp` | Procedural decorative atmosphere from the previous approved handoff. Responsive density variants behind the lattice, decorative only. |
| `devon-portrait-576.avif`, `devon-portrait-1152.avif` | Approved owner portrait, 576 × 768 and 1152 × 1536, used only on About. |
| `source-serif-4*.woff2` | Self-hosted Source Serif 4 variable fonts under SIL OFL. License supplied beside the files. |
| `social-card.jpg`, `favicon.svg`, raster icons and manifest | First-party editorial artwork and existing identity. Share card 1200 × 630. Icon sizes 32, 180, 192 and 512 px. |

Part of the desktop background moves with scroll only while visible, on compatible fine-pointer devices with motion enabled. Native CSS scroll timelines and cross-document transitions progressively enhance the baseline. The lattice controls modify the document's SVG and provide a text update. No private data, production cryptography, third-party JavaScript or browser 3D engine is needed for the portfolio. Successful portfolio HTML responses use `Cache-Control: no-transform` to keep Cloudflare's automatic Web Analytics script out of pages with a self-only script policy. The directive applies to the editorial HTML routes. Christmas, protected services and Cloudflare configuration retain their existing behavior.

## Release and rollback

Current production source independently observed at `/_health` is `fbe12e2be613c364202eeb23d1fec628bbd1af31`. Cloudflare showed Worker version `53d5c213-0395-4715-8325-96e1bb4ea5ee` at 100%, deployment `14cc37c5-17a1-476d-8d84-cfdc1835c586`. Re-read these immediately before releasing. The manual GitHub production workflow requires an exact tested main SHA and the existing editorial confirmation. The creative approval covers the preview. Production requires explicit approval for the exact final replacement. Retain the signed receiver and Threads publication options on preserve. If a release regresses, restore the recorded Worker version and independently recheck the live revision, canonical journeys and Christmas.
