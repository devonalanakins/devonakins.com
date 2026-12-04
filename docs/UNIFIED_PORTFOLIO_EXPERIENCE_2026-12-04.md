# Unified portfolio experience — December 4, 2026

Status: owner direction established; design implementation requires rendered review.
Baseline: main c3505858890f52684e737fe31606b09024eae0e9; PR #177 deployed computational release. Do not create a new site or release variant. The independent HTTP observer passed; post-deploy browser acceptance and the verification-only fix remain separate outstanding gates. No changes to live production in this branch.

## Product direction
DevonAkins.com should feel like a deliberate personal software product, not an academic résumé, a generic SaaS dashboard, or an Apple marketing clone. Translate the latest Apple HIG and SwiftUI navigation/material/arrangement principles to semantic HTML/CSS and progressive enhancement:
- https://developer.apple.com/design/human-interface-guidelines/materials
- https://developer.apple.com/documentation/TechnologyOverviews/adopting-liquid-glass
- https://developer.apple.com/videos/play/wwdc2026/269/
- https://developer.apple.com/documentation/updates/swiftui

Use one adaptive navigation hierarchy, quiet glass only on functional controls, strong editorial typography, restrained navy/blue atmospheric art in the identity and project showcase, solid readable content surfaces, consistent iconography, useful motion and reduced-motion alternatives. Native-style controls are not evidence of a native SwiftUI app. Do not use copyrighted Apple marks or claim Apple affiliation.

## Information architecture
Home: name, full-stack developer / independent research identity, real portrait, one primary action to work, one secondary action to résumé, featured source-backed project and Open Lab Live in development.
Work: real project evidence, architecture, constraints, technology, maturity, source and demos. Developer: Apple-platform work, independent product testing, accessibility; confirmed program memberships only. Research: learning notes, original hypotheses, experiments and validated results clearly distinct; Open Lab bootcamp remains separate staged work (PR 179). Studio: Open Lab Live (Research. Build. Discover.), writing, garage/builds, learning, games and creative work, with honest publication and equipment states. About/resume: current public record, career/skills, nonclinical Nona operations, education, research/teaching and PDF download. Contact/search: discoverability and public contact only. Keep existing deep routes, seasonal Christmas experience and special-purpose owner areas intact.

## Existing architecture and first migration
src/public-portfolio.mjs explicitly opts 20 pages into preview/january-2027/jan27.mjs and research-style.mjs. The other public pages use src/professional/creator-pages.mjs, creator-pages.css, site-navigation.mjs and laboratory theme. Resume renderer src/professional/resume-page.mjs is the published fuller résumé; do not overwrite it with the abbreviated preview record. The Laboratory project detail renderer and other historical/public routes still require mapping. The existing two appearance scripts used separate localStorage keys. This branch bridges preference storage and updates creator/resume screen styling to match the current portfolio while retaining print, media, accessibility and publication logic. It is not the final design.

## Next integrated design work
1. Inventory actual public URLs (including nested project/media details), renderers, style sources, and existing approved art. Deduplicate stale branches rather than merging indiscriminately. Preserve verified live data and private controls.
2. Present comparative desktop/tablet/phone actual coded prototypes for Home, Work detail, Resume and Studio/Podcast. Use existing approved portrait and public project screenshots where available, not generic AI device graphics. Label illustrations and incomplete work. Review visual hierarchy before adding features.
3. Consolidate shared semantic shell, tokens, typography, icon components, navigation, focus, empty/loading/error states, and appearance. Desktop compact navigation/optional context sidebar; tablet adaptive layout; iPhone compact navigation with large touch targets and safe-area handling. Avoid universal glass cards, overlarge headings, and long repeated grids. Preserve no-JS navigation and readable pages.
4. Reconcile the public resume renderer and PDF with owner-approved latest source; maintain source/credential qualifiers and keep private contact, family and medical data excluded. The personal portfolio is a professional public surface, not an admin panel or clinical service.
5. Migrate remaining legacy route families, retaining canonical links, SEO, video/audio playback, RSS, approved media, protected exclusions, Christmas through the seasonal window and rollback. No unsupported program badges, active stream claims, verified scientific discovery, degree or license claims.
6. Gate publication on exact candidate build, route/canonical coverage, responsive layout at 320/390/430/768/1024/1440/1920, Chromium/WebKit, contrast and axe checks, keyboard/focus, no-script, reduced motion, color-scheme persistence, real downloads/media, and visual inspection of actual browser renders. Test the true production artifact and privacy boundaries. Use guarded manual deployment only after owner visual approval.

Do not claim full site redesign or production acceptance until all page families and final live checks have been observed. Scope the next pass to design quality and coherence, not new unrelated apps or providers.
