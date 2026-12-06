# Editorial portfolio release candidate

The home and work journal replace the presentation on `/` and `/work/`. The candidate builds on the active computational release. It retains the existing Worker, routes, bindings, deeper public pages, and private-service boundaries. The 404 template also adopts the new visual system. Legacy bookmarks and the public Christmas archive are exercised by the release verifier.

## Visual and content decisions

The locked primary board supplied the wide ivory and navy composition, gold rules, serif typography, portrait placement, and ruled journal grid. The hero uses Devon’s selected portrait with the green hoodie and black cap. The site serves 576- and 1152-pixel AVIF derivatives of the supplied image, with desktop and mobile framing applied in CSS. The photograph is presented against decorative studio art. The 1536-pixel studio art is from the handoff. The procedural sky reaches 3840 pixels and the mathematical drawings and mountain layers are vector assets. New journal stills are independent generated illustrations with 758 × 502 optimized crops. The microphone and coding imagery are based on the repository's existing editorial illustrations. These assets illustrate topics and do not establish any pictured location, device, episode, or research result.

The headline uses the published résumé's nonclinical title pending confirmation of the requested CEO title from Nona Neuropsychology's approved organizational record. The approved résumé and established professional email are retained. Open Lab Live is labeled in development. Project descriptions identify direction and available evidence without claiming unpublished results.

Source Serif 4 v5.3.1 Latin variable fonts are self-hosted under the SIL Open Font License supplied with the files. The social card and small-site icon are editorial-specific. Board images and synthetic portrait crops are never packaged.

## Verify and package

```sh
npm ci
npm run build
npm test
npm audit

export LABORATORY_SITE_CANDIDATE=1 COMPUTATIONAL_PORTFOLIO=1 EDITORIAL_PORTFOLIO=1
npm run build
node scripts/verify-computational-release.mjs
python tests/editorial_browser.py --engines chromium webkit
node scripts/build-editorial-preview.mjs
```

The preview package includes the two editorial pages and their assets. The noindex Worker is isolated, has no production bindings, and forwards its named legacy links to the existing apex. The full release is the separate artifact at `.release/worker.mjs`. Browser checks exercise the full Worker locally in CI. The same browser script can check the isolated hosted preview by setting `--origin`.

## Production cutover and rollback

1. Resolve title and final design/media approval on the draft PR. Require the existing CI and editorial browser review, then approve the exact tested main revision under the established production controls.
2. Record the currently active production version and confirm `https://devonakins.com/_health` immediately before dispatch. At preparation time the observed commit was `2e8585d6a008a6731a0104c2dc8d8bfad4eecc4c` and the Cloudflare version was `c6916c1f-1ef1-40da-b628-eba741c172b7`.
3. Use the existing protected GitHub deploy workflow with `release_variant=editorial`, the exact main SHA, `laboratory_confirmation=EDITORIAL-CUTOVER-APPROVED`, and existing publication settings set to preserve. The workflow verifies the built Worker and then the actual apex. Check both page paths, redirects, résumé, private exclusions, and version identity again using the public production observer.
4. If public verification fails, restore the Cloudflare version recorded immediately before dispatch and verify health, home, work, and preserved routes again. Follow the reviewed Git revert path for any subsequent source rollback. The Cloudflare production observability setting remains as configured.
