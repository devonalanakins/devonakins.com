# Formula Physics · Private preview 3 · December 15, 2026

The build generated 43 searchable pages and 115 static files. The local Node 24 suite passed 41 tests. The prior preview is preserved in version history. The public domain is separate.

## What was exercised

- Local Chrome completed an assisted lap in track map mode using the keyboard. With full throttle, the driver finished in 37.60 simulated seconds plus 34 seconds in penalties. The score of 1:11.60 lost to a 1:00.01 reference. The new explanation correctly identified the reversal. These times are from the model and have no relation to real race data.
- The replay retained that lap across navigation and reload. A sector jump, 2× playback, peak-speed selection, wing comparison and garage transfer worked. Switching from balanced to high at peak speed showed about 1,206 N more drag. The garage received high wing, 800 kg and assisted steering.
- A 390 × 844 replay, 320 × 640 home and navigation drawer, and 610 × 350 landscape race were checked in browser frames. Each had matching content and viewport widths. The new map bounds include the entire track and a margin for the driver marker. The onboard view was exercised at the start and the helmet obstruction removed. The landscape briefing was tightened after review. The cloud browser's software renderer was slow and some screenshot attempts timed out.
- Tests include on-track versus corrected scores, sampled laps across car configurations, damaged storage, interpolation, a wing change at a fixed speed, map bounds, controller inputs, camera geometry, route coverage and local-only telemetry. The temporary viewport fixture is excluded from the build.
- The PDF is byte-identical to the supplied public edition. No employer-only résumé or private records are part of the site.

## Remaining checks

The tests do not establish real phone performance, controller hardware support, physical multi-touch, native installation, assistive technology behavior or signed-in hosted interaction. Before public deployment compare the current production release with this independent preview, verify legacy services and obtain launch approval.

---

## Earlier Formula Physics and visual math review · December 15, 2026

Run `npm run check` and `node scripts/edge.mjs` with Node 24. The new suite covers 42 searchable pages, plus the error page. The earlier review below describes the campus baseline.

- The track test measures chord length independently and compares curvature against changes in the tangent. Other checks cover square-law forces, traction budget, power limits, integration, controller dead zones, partial throttle, both steering modes, comparative scoring, challenge reachability, plot values, coordinate changes, modular collisions and polar symmetry.
- A feedback driver in the balanced car finished in 53.23 simulated seconds with no penalties. The reference ghost scored 60.01. Uninterrupted throttle scored 71.60 including 34 seconds in penalties. These are deterministic model results, not vehicle validation or real-time performance figures.
- Local Chrome review included the paddock, garage setup transfer, real 3D chase rendering, graphics selector, steering controls, keyboard acceleration, Escape, restart, a complete assisted map-mode lap, telemetry scrubbing, navigation and challenge progress. The map-mode result matched 71.60 seconds. Phone-size frames were inspected for the home, race briefing and garage during development. Physical phone rotation, simultaneous touch, controller hardware, assistive technology, iOS installation, sustained hardware frame rates and hosted authenticated gameplay remain unverified. The cloud GPU fallback ran slowly. No claim of production performance.
- The explorer was exercised through all four steps. At 42° on a 100 m bend, axes separated by 60° displayed (35.7, 77.3) m. Multiplier 2 gave 60 outputs on 120 inputs. The cornering challenge at 180 km/h and radius 240 m displayed 1.06 g and its completion indicator survived navigation.
- Source changes are isolated from the public site. Review the staging build with the owner before publication. Reconcile the newer public résumé, inspect all outbound destinations and perform physical device, assistive technology, privacy and rollback checks before cutover.

## Historical checks for the earlier campus

### Original launch checks

The release build produces 34 searchable pages plus a 404 page and 81 static files in total. All 19 automated groups passed in the source checkout. Four launch groups cover the restored articles and bookmarks, canonical and sitemap consistency, static edge routing for GET and HEAD and unchanged pass-through for legacy requests. The edge tests use local stand-ins. Repeat the public checks described in README.md after any live deployment. The earlier interactive review below describes the 3D preview, before the migration of the six original links.

## Earlier 3D preview

## Observed locally

The static build generated 28 search records with a separate 404 page. Fifteen automated test groups passed under Node 24. Run `npm run check` to repeat them. The dependency audit returned zero known vulnerabilities in this dependency snapshot. This is a point-in-time check.

- Browser modules parsed. The build excluded the viewport fixture, developer environment, Git data and repository identity.
- Internal links, asset URLs, search coverage, map and directory consistency, named controls, label associations, Markdown rendering, KaTeX output and malformed input cases passed.
- Clock tests covered 528 size and step combinations. Derivative checks compared 1,230 settings with directly evaluated finite differences. Lattice cases included parallel vectors, signed areas and equal point sets for two equivalent bases. Oscillator checks covered 64 frequency pairs, circular motion and a shorter common period.
- The world tests walked all six constrained routes, sampled 228 cinematic approaches from the plaza and other bridges, checked numeric bounds throughout the flights, and confirmed each endpoint and door state.
- Geometry tests verified finite indexed buffers and bounded scene size. Ray casting confirmed that closed doors block the doorway and open doors leave a clear line into each exhibit chamber.

## Interactive review

Chrome, with the static build on the internal preview server. Screen review included desktop and embedded 390 × 844, 320 × 640 and 380 × 820 viewports. The temporary viewport page is excluded from distribution.

| Flow | Observed |
| --- | --- |
| 3D campus | WebGL 2 loaded the procedural plaza, six distinct buildings, landscape, labels and responsive controls. Walking, drag-to-look and visible-building selection changed the scene. |
| Cinematic visits | Guided approaches reached all six interiors. Door animations completed, Skip ended entrance and exit transitions, and Back to campus returned to the plaza. |
| Interior exhibits | The Academy armillary, Laboratory lattice, Archive stack, Workshop knot, Observatory planet and Journal book appeared with rotatable controls and resource panels. |
| Mobile world | The 390 × 844 view framed the Academy, exposed a touch joystick, allowed drag-to-look, opened the Laboratory and Archive, and kept the interior resource panel scrollable. |
| Map | Each of the six illustrated buildings opened its destination. Zoom, reset, map/list switching and the audio toggle changed state. |
| Navigation | Mobile menu opened and led to the résumé with its local PDF link. The About page showed the verified portrait element. |
| Search | A scoped search for lattice opened the model. A nonsensical term showed an empty state. A subsequent query found a lesson. Searching resume returned Résumé first. |
| Reader | Paper selection survived a page reload. Reset returned to the navy palette. Controls for size, width and typeface were present. |
| Arithmetic | A clock of size 12 and step 4 returned to 0 after 3 steps, via 4 and 8. |
| Derivative | At x = 1 and h = 0.05 the secant slope was 2.05 and the tangent slope was 2. |
| Lattice | Matching (3, 1) vectors produced a zero area. Reset restored 8. |
| Oscillators | A 1 to 1 ratio with a 90 degree phase produced a circle. Trace returned to (0, 1) at 100 percent. |
| Contact | The email link targeted the published address and the copy action reported success. No message was sent. |

## Scope limits

This review used Chrome on a computer and emulated touch-sized frames. It does not establish Safari, hardware touch, VoiceOver or another screen reader, sound quality or email delivery behavior. The cloud test browser used software rendering and sometimes timed out while capturing moving frames, although the controls and settled states remained operable. No formal accessibility certification, external penetration test, third-party availability guarantee or public production verification is claimed. Exported files require separate access control when hosted elsewhere. The existing public site and DNS were outside that preview.

