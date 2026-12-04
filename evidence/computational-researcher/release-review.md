# January 27 portfolio review

## Source inventory, December 3, 2026

| Source inspected | What it establishes |
| --- | --- |
| [Existing preview PR 168](https://github.com/devonalanakins/devonakins.com/pull/168), branch revision a983140 | Separate preview renderers for signed owner access, public review and the January hostname. The previous January handler served 14 server-rendered routes, a portrait, appearance controls and eight editorial tiles. The hostname-only entry did not call the signed authorization function. |
| [Résumé PR 170](https://github.com/devonalanakins/devonakins.com/pull/170), revision 256a798 | November 29 owner-provided professional record, public biography, employment, education, expired EMT credential and selected work. The accessible source is a résumé implementation. No original cover letter, diploma, transcript, EMT registry extract or employer confirmation was located in the inspected material. Omitted GPA, unverified affiliations and formal Nona executive titles. |
| [Public developer profile](https://github.com/devonalanakins) and [Merit source](https://github.com/devonalanakins/merit/tree/172da56de88e3f3c78b3c4137efc7568839373bd) | Repository, implementation, license, package configuration, test files and exact revision. Ran all 46 Merit tests locally. |
| Production at main revision 298313f, manual deploy workflow | Existing TypeScript/Vite build, static assets and Worker routes. The live apex served the Laboratory homepage. The Christmas ’93 experience responded at /christmas/. Other open PRs cover creator, podcast, Live, Garage and protected preview work. This candidate stacks on the January branch. |
| January custom hostname | Anonymous GET returned the earlier public design preview and its approved WebP portrait. The December 3 comment on PR 168 describes a separate local Frontier prototype. Its source was absent from the January branch and workspace. |
| Owner's December 3 brief | Professional positioning, developing research interests, target date, manuscript status and public-content boundaries. |

## Candidate behavior

Twenty-six HTML routes share a server-rendered navigation shell. The January application uses the existing approved portfolio content for legacy sections. New research and résumé data are in research-record.mjs. The browser-generated two-page PDF uses the same résumé HTML and print stylesheet. Run python scripts/january/browser-review.py --pdf after updating the record.

The six research programs distinguish learning, literature study and exploratory proposals. The half-life demonstration has three parameter choices, units, assumptions, a textual result and background reading. The index works as a directory without JavaScript. Search and theme switching enhance it. Seven keyboard-operable workshop rooms link to the same core content. The garage equipment roadmap contains proposed stages. Writing has individual manuscript pages. The offline Live page links to existing resources. Creator infrastructure is documented separately in preview/january-2027/creator-infrastructure.md.

Activity reads only anonymous default-branch commit metadata for two approved repositories. Results contain an allowlisted repository, a date and a validated commit SHA. The hosted adapter authenticates before fetching. No account discovery, author contact data, private commits or API token is used.

## Verification

- npm ci, npm run build (including tsc) and npm test after build succeeded, with 648 tests passing. The build regenerates production assets locally. Those generated differences are excluded from this branch.
- The five-source repository visibility gate passed. An anonymous read of both activity sources returned six commits. Eighteen distinct outbound URLs returned HTTP 200; the NCBI site returned a browser challenge.
- The isolated January entry bundled with Wrangler deploy --dry-run, including its two data modules. No deployment command targeting a live environment was run.
- Python Playwright exercised all 26 routes and checked horizontal overflow at 1440, 820 and 390 CSS pixels. Chromium exercised skip navigation, theme switching, the model's half-life choice, résumé download, directory filtering and opening a workshop room. Six screenshots accompany this record. No page exceptions occurred. Automated axe WCAG A/AA checks returned zero reported violations on all 26 routes. Manual assistive technology, other browser engines and hosted Access login remain unverified.
- Verify locally with npm ci, npm run build, npm test and python scripts/january/browser-review.py. The browser script starts an ephemeral loopback-only content server. Hosted traffic must enter through jan27-entry.mjs and its signed Access check.

## Release decision

Hold hosted promotion until the owner-only Access configuration and authorized login have been verified for the January hostname. The existing anonymous preview is a distinct earlier version. Production release requires explicit owner approval.

Remaining work includes documentary credential reconciliation, editorial review, richer case studies and research findings as evidence becomes available, creator media provisioning, and a controlled device and accessibility review of the authenticated preview. Book samples, collaborator biographies, business affiliations, equipment inventory and payment features require the corresponding content and authorization.

## December 4 interface revision

The masthead now exposes search and the current section. The homepage pairs the approved portrait with the professional introduction and direct links. The default palette follows the device appearance preference until the reader overrides it. The half-life notebook includes an optional keyboard-operated time probe. Its line, point and numeric output report the model value at the same time coordinate. The preset links and end-of-interval result work without JavaScript.

Chromium checked the probe at both endpoints for a half-life of two units and exercised all 26 routes at 390, 820 and 1440 CSS pixels. Updated captures include the homepage, résumé and model at each size. Hosted deployment and access observations belong to the corresponding PR deployment note.
