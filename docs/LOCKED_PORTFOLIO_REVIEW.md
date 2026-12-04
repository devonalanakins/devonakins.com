# Locked portfolio candidate

The candidate continues the computational portfolio on `design/unified-portfolio-20261204` from `d9d954a82ea6ad0c7175ba48754148b52d7acb48`. The production deployment is subject to the existing exact-main workflow and explicit visual approval. [Release control](https://github.com/devonalanakins/devonakins.com/issues/148)

## Reference measurements

Rectangles use the 1536×1024 original PNG coordinate space. The approved originals and inspection crops are private review inputs.

| Primary board rectangle | Semantic counterpart | Adaptation |
|---|---|---|
| `[483,5,1200,61]` | Brand, primary links and appearance in the shared header | Segmented navigation at desktop widths, bottom navigation with a native disclosure menu on touch-sized screens |
| `[255,65,640,395]` | Published portrait layered over the observatory illustration | CSS cutout of the approved photograph, portrait-led mobile header |
| `[637,82,1135,329]` | HTML heading, role, description and primary/secondary links | Right column at desktop widths, stacked identity and links on phones |
| `[202,359,1431,553]` | Four linked feature tiles | Four columns on desktop, two on tablet, compact titled rows with chevrons on phones |
| `[237,634,638,975]` | Merit title, layer diagram, section links and review workflow | Four workflow steps on desktop and two columns on phones |
| `[641,634,909,975]` | The Open Lab header, local links and learning model | Wide art and learning paths on tablet, compact art and independently readable cards on phones |
| `[910,634,1050,964]` | Mobile portrait and identity with destinations | Six major links with safe-area spacing and a menu for secondary destinations |
| `[1050,634,1186,964]` | Developer Lab hero, topical links and evidence | Devices illustration, apps and tools, independent testing and resources |
| `[1186,634,1326,964]` | Studio hero, episode links, topics and guests | Existing podcast, watch and live-channel routes with published or in-development states |
| `[1327,634,1519,973]` | Light résumé, actual PDF and jump links | Same published credentials and experience in both appearances, with an independent print layout |

The supporting board `[0,0,1536,633]` informs the warm study staging and contrast. Its `[0,633,1536,1024]` strip informs portrait framing, tablet and phone reading density, and the light résumé. The full light palette follows that résumé reference and adapts the neutral reading surfaces to both page families.

## Route inventory

| Family | URL coverage | Renderer and behavior |
|---|---|---|
| Identity and engineering | `/`, `/work/`, `/work/merit/`, `/developer/` | Computational renderer and shared shell. Real project links and source references, public portrait, and home research instrument |
| Research | `/research/`, `/research/{psychopharmacology,criticality,grainit,biocomputing,quantum,mathematics}/` | Computational renderer. Half-life presets, keyboard slider, reset and numerical check |
| Studio and workshop | `/studio/`, `/workshop/` | Computational renderer. Existing map and workshop destinations with separate show information |
| Writing and learning | `/writing/`, `/writing/{trans-cosmic,the-genius-idiot}/`, `/learn/` | Computational reading pages with existing deep links |
| Utility | `/activity/`, `/index/`, `/contact/` | Public development projection, server-rendered index with optional search, public contact link |
| Creator | `/watch/`, `/podcast/`, `/courses/`, `/setup/`, `/live/`, `/courses/man-of-the-house/start/`, `/about/`, `/resume/` | Existing creator renderer with shared chrome. Media details and RSS remain driven by the release allowlists. Résumé uses the original published PDF |
| Archived project details | `/work/{mizvo,rhen-language,squelch,vesper,rhen,operations,writing,anevum,ideaflow,devonstation,knowledge,devonakins,cristybreathe}/` | Existing Laboratory project renderer with shared chrome and evidence links. Merit uses the computational case study |
| Historical hubs and notes | `/portfolio/`, `/systems/`, `/listening/`, `/fieldnotes/`, `/fieldnotes/{periodic-signals,public-evidence}/` | Existing public Laboratory renderer. Navigation follows actual document links and retains the display settings, controls and consent-aware listening projection |
| Historical aliases | `/projects/`, `/experience/`, `/source/`, `/gpt/`, `/work/{aiei,isl,phatcake}/`, canonical trailing slash and index aliases | Existing Worker redirects and precedence preserved |
| Separate experiences | `/christmas/`, `/christmas/book/`, owner and receiver endpoints, protected January host | Existing session, publication and access controls remain owned by their original handlers |

## Assets

| Published asset | Source and delivery |
|---|---|
| `/portfolio/observatory-{960,1920}.webp` | New generated illustration of an imaginary study, without people or embedded interface. Width-based responsive source, high-priority decorative asset, about 39 and 112 KiB |
| `/professional/devon-portrait.avif` | Previously published owner photograph, 420×560, about 12 KiB. CSS clipping restricts the picture to the subject. The source pixels still depict the approved outdoor photo |
| `/portfolio/{merit,research,developer,studio}.webp` | Four newly generated illustrative stills, 640×425, about 16–33 KiB each. The code and product scenes are decorative. The brain is an illustration and the studio imagery does not establish equipment ownership |
| `/professional/devon-resume-headshot.webp` and `/professional/devon-akins-resume.pdf` | Existing public résumé assets. The published PDF and credential record retain their original content |
| Navigation and workflow marks | Local decorative SVG, with actual visible text or screen-reader names supplied by HTML |

Hero art and card images are first party WebP. Current supported Chromium and WebKit decode the approved AVIF portrait. Page color, identity and navigation remain readable if decorative requests fail. Text, illustrations and UI can be reviewed independently.

## Verification

The former WebKit gate rejected an HTTP 304 on the second visit to `/resume/`. A clean request returned 200 and WebKit then rendered the cached response on revalidation. The new matrix requires a successful first response, matching ETag on revalidation, the correct visible document heading, canonical URL and the real PDF link. The download and print reading views are separately exercised. Both fresh and cached documents must remain usable.

The verification-only patch at `3c18a23b8392a59508d024f57a80938c36c0a6b4` addresses an independent live rollout timing issue. Its retries and observation job are separate from the repeatable WebKit cache case. The candidate retains the existing production deployment and observer workflows.

```sh
npm ci
npm run build
npm test
LABORATORY_SITE_CANDIDATE=1 COMPUTATIONAL_PORTFOLIO=1 npm run build
node scripts/verify-computational-release.mjs
python3 scripts/january/production-browser.py --engines chromium webkit
```

Browser tests use the packaged artifact in isolated HTTPS workerd. The workflow records exact revision, route status, appearance, viewport geometry and captures. The owner reviews the rendered evidence before the protected release workflow is run.
