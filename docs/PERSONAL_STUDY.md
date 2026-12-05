# The Personal Study

## Scope and checkpoint

The public apex reported computational release 501da95a98708461ac08b53f3b6fc48e6776fbc6 on December 5, 2026. The new branch continues PR 182 at 92d99f55a5be10c8cfe9d47e5582ce3bfcfc928c. Its review target is the Experience 2 branch. Independent bootcamp and commerce proposals remain on their own branches.

The Worker dispatches through the existing explicit public page set, approved laboratory project manifest, creator routes and fieldnotes. The résumé and About use the creator renderer. The research instruments use the computational renderer. The studio media, seasonal experience and private applications have separate handlers. None of these handlers needs a routing, database or access-policy change for the visual work.

## Design decisions

The opening spread puts the name, role and two employment-oriented actions together. The homepage uses 540 × 720 and 1080 × 1440 AVIF crops of the owner-supplied yellow-hoodie photograph. The browser selects a source for the display density. The web résumé uses a square crop from the same original. Earlier scenic compositions, four illustrated destination tiles, device mockups and the decorative waveform no longer appear on the professional homepage. The wide project index becomes three ruled entries on a narrow screen. The Open Lab introduces the research question before the list of exploratory programs.

- Apple’s Human Interface Guidelines informed native disclosure, visible focus, system appearance and controls that can be operated with a keyboard. [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- Bret Victor’s project index informed the short path from a work title to the artifact. [Bret Victor](https://worrydream.com/)
- Bartosz Ciechanowski’s essays and Distill informed the placement of diagrams beside their assumptions. The branching-process figure is calculated directly from the equation in the note. [Bartosz Ciechanowski](https://ciechanow.ski/) · [Distill](https://distill.pub/)

The stylesheet references locally available Georgia and Times for editorial display, the native system sans stack for controls and professional records, and native MathML for the derivation. This avoids font transfers and licensing dependencies. Navy marks the primary action, forest green identifies fields of study, and blue marks links. Print continues through the dedicated résumé stylesheet.

## Evidence and maintenance

The four concept sheets in `evidence/personal-study` are layout studies. Comparison sheets place observed production and candidate captures side by side. Specimens use actual rendered controls, text, project entries and the analytical figure. Browser captures are review artifacts. They are outside the site's public asset directory.

The public project index links to the reviewed Merit, Knowledge and website architecture pages. Personal and business software descriptions use public records. The résumé PDF and web experience retain the approved Full-Stack Software Developer résumé heading and existing employment and credential wording. The December professional identity appears on the portfolio itself.

Theoretical expectations use one initial event and offspring means 0.8, 1 and 1.2 through eight generations. These are analytical values. The site makes no primary-data or clinical claim. Edit the shared equation, figure and note components together in `src/professional/personal-study.mjs`.

## Verification and release

Run the default build and full test suite first. Next run the computational release separately in a clean workspace.

```sh
npm ci
npm run build
npm test
LABORATORY_SITE_CANDIDATE=1 COMPUTATIONAL_PORTFOLIO=1 npm run build
node scripts/verify-computational-release.mjs
python scripts/january/production-browser.py --engines chromium webkit
```

The browser suite exercises the packaged HTTPS Worker. Keep its build directory stable throughout the run. Captures and route measurements are written to `browser-qa/computational`. The homepage HTML budget is 32 KiB before compression. The analytical figure requires no client-side plotting library.

Review both stacked PRs, run the required checks on the integrated revision, obtain owner approval and record the current Cloudflare Worker version ID before release. Use the existing protected manual workflow on the tested main SHA with the computational variant and its dedicated confirmation. Preserve the publication settings. Verify the live health SHA, public routes, résumé bytes and private route isolation. If acceptance fails, restore the recorded previous Worker version using the existing Cloudflare rollback control, then repeat live verification. The source rollback is a reviewed revert. Consult [Release controls](RELEASE.md) for the repository procedure.
