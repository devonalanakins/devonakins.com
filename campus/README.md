# Devon Akins · Library and open education

One site serves the portfolio, free lessons, research, interactive lab and journal. This source powers the live campus Worker and the owner-only preview. Keep its project and URL when editing. No new Site is needed for a lesson, experiment or redesign.

## Working on the site

- The homepage and family library live in `scripts/library.mjs`. The original Formula Physics homepage remains at `/studio/` in `scripts/portfolio.mjs`. Edit the shared header and reading templates in `scripts/templates.mjs`. Navigation must work without 3D. Keep `/` for the portfolio, `/academy/` for free resources, `/paddock/` for Formula Physics, `/formula-physics/` for the driving view and `/campus/` for the optional world.
- Define lessons in `content/catalog.mjs` and the corresponding Markdown. Keep old article links and fragment identifiers. Include only public material. The search index contains every lesson.
- Run `npm ci` and `npm run release:check` from this directory. Confirm the preview on desktop and phone. The build generates 59 searchable pages and a 404. Keep generated output out of version control.
- The existing public site uses a separate Cloudflare Worker route. GitHub's older root application serves other paths. Preserve that fallback, the current résumé, existing URLs and the public campus until a tested cutover is approved. The public GPT Site has a pending custom domain, which is not the production route.
- For a source-only GitHub checkout, run `node scripts/media.mjs /path/to/preview/src/assets` with a trusted export before building. The script checks each required binary against the preview manifest and refuses to clobber modified files. No external download or deployment is involved. In the full Sites checkout the media is already present.

## Driving

Select an 800 kg balanced car with steering assist for the first run. Hold Gas or W to accelerate and Brake or S to slow down. Manual steering adds A and D. Arrow keys work too. Enter on a focused pedal toggles the control. Escape pauses. A browser-mapped standard controller uses the left stick or D-pad for manual steering, right and left triggers for throttle and brake, the bottom face button to start and Start to pause or resume. Disconnect pauses the race. No controller identifier is retained. Leaving the window also pauses. Avoid the track edge, which adds two seconds per excursion. The cyan car follows a fixed reference strategy. Winning requires a lower corrected lap time. Inspect the speed trace after finishing and compare wing settings on the next attempt.

- The High preset prioritizes resolution and dynamic reflections when the GPU supports a floating point color buffer. Auto starts there and turns down reflections and resolution on slow frames. Performance skips the reflective pass. Track map mode works without WebGL and starts by default for reduced motion or data saver.
- No child profile, name, social feature, external analytics or ad integration is needed. Game settings, completed challenges and best time use session storage when available. One completed lap can be replayed during the tab session. Use Clear my lap to remove the saved replay. This leaves the tab’s best time, challenge progress and car preferences intact. The existing reader settings use browser local storage. The host still handles authentication and network requests. Review hosting logs, original outbound links and contact actions before a child-facing launch.
- The web manifest uses standalone display and local icons. The network-first service worker limits cache writes to selected artwork. HTML and authenticated redirects stay out of the cache. Offline navigation displays a reconnect message. Hosting must serve the worker as JavaScript from the root on HTTPS or localhost. Installation depends on the browser and hosting environment.

## Replay and onboard view

The replay at /lap-replay/ is a 2D interactive timeline. Open it from the paddock to drive a simulated pace lap through the analysis tools. Finish a race in this tab to replace the example with your latest result. Select any sector or peak speed, drag the distance slider, or use playback at half, normal, double or quadruple speed. The chart plots speed against track distance. The solid trace represents the selected lap and the dashed trace represents the reference.

Sector timing uses three equal distances along the circuit. It excludes penalties, as does the time gap at a given position. Markers show both cars at the same elapsed time. The final score adds two seconds per excursion. At any sample the wing experiment holds speed constant, computes drag and downforce again and leaves the lap intact. Try this wing in the garage transfers the recorded mass, the selected wing and steering mode for another run.

Press C, tap the camera control or use the left face button on a standard controller to switch between chase and onboard views. Onboard follows the chassis heading. The 100 m and 50 m signs mark distances along the track before selected points of maximum curvature. They are visual references for this simulated course.

- games/driver.js and games/trackside.js define the camera mount and signs.
- games/telemetry.js stores numeric samples approximately every 5 m and at the finish. Playback interpolates between them, so short events and long stationary periods can appear smoothed. The full simulation still calculates the score.
- games/replay.js, scripts/replay.mjs and src/replay.css implement the timeline without loading Three.js. Invalid or unavailable browser storage falls back to the reference lap. No lap data is sent to a server.
- tests/replay.test.mjs covers the lap calculations, validation, circuit bounds, camera and key routes.

## Simulation boundaries

The fictional car runs on a flat 1,900.70 m cubic spline. games/track.js integrates arc length and computes signed curvature. games/physics.js advances speed, displacement and heading in a track-relative frame at 120 Hz. games/loop.js separates rendering from fixed steps and caps catch-up at 250 ms per frame, so very slow hardware can stretch simulation time. games/scene.js, surface.js and stands.js implement the view. games/formula.js handles inputs, accessible controls and results. The original race art is bundled locally. Barlow Condensed is distributed with its OFL license.

The engine is force limited below its power crossover and power limited above it. Quadratic drag and downforce use configurable effective areas. Tire grip is a friction circle shared by braking, propulsion and turning. Air density, tire coefficient, power, rolling load and wing mapping are teaching assumptions. The speed guide is a look-ahead heuristic. The glossy surface is visual. Grip does not vary with water. Steering assistance, heading limits and shoulder recovery are game rules. No telemetry calibration, tire heating, suspension, CFD, gear dynamics or race-team data is represented.


## Visual math
The /explore/ route connects the race to a coordinate experiment, an ideal orbit, a rose curve and a modular arithmetic toy. src/geometry.js contains the pure functions. src/explore.js renders each step. The original academic files stay in content/ and the original campus remains available as a separate experience. Identity and academic navigation surround the featured game. There is no social backend, Discord connection, public chat, streaming integration or child account system in this version.

## Start with the finished site

Run the build below to create the ready-to-serve **dist/** folder. A static server with directory indexes is sufficient. A preview server should bind to the local machine or sit behind authentication. Opening index.html directly from a file manager will not resolve root-relative links and modules.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [the local preview](http://127.0.0.1:8000/). The server only needs to serve files. No API keys, vendor SDK, database, runtime package install or cloud account is required.

## Rebuild from source

Use Node.js 22 or later and npm. The initial project was tested with Node 24. The dependency lock is part of the export.

```sh
npm ci
npm run check
```

The check command runs a clean build and the Node test suite. The build recreates **dist/** from scratch. Make edits to the source directories only. If a dependency is updated, review lockfile changes and run the tests again.

| Path | Purpose |
| --- | --- |
| content/catalog.mjs | Destination names, icons, article metadata, order, cross-listing and search tags |
| content/*.md | Page bodies, worked examples, source links and verified biographical details |
| scripts/build.mjs | Static generation, font and math assets, index and 404 |
| scripts/markdown.mjs | Markdown, KaTeX HTML and MathML, static plot markup |
| scripts/templates.mjs and scripts/icons.mjs | Navigation, map, articles, controls and line artwork |
| src/assets | Independently composed illustrations and 3D sky panorama, brand mark, portrait, résumé |
| src/site.css | Responsive scene, map positions, reading themes, print layout |
| src/map.js | Illustrated-map controls and optional synthesized audio |
| src/start.js and src/world.css | 3D capability selection, loading, fallback and responsive world interface |
| world/ | Procedural campus geometry, landscape, movement, camera paths and WebGL runtime |
| src/models.js and src/demos.js | Mathematical models and interactive controls |
| src/app.js, src/search.js and src/preferences.js | Search, dialog behavior, email copy and local preferences |
| tests/core.test.mjs and tests/world.test.mjs | Content, links, models, routes, geometry and build checks |
| SOURCES.md | Public evidence, missing content and rights notes |
| VERIFICATION.md | Test coverage and verification limits |

## Edit the collection

1. Add a kebab-case Markdown file in **content**. Do not use a page name that already exists.
2. Add a record to **notes** in the catalog. The fields, in order, are primary destination, type or publication status, title, short description, optional search terms and optional model key.
3. Include the slug in the resource list of at least one destination. Cross-listed articles maintain one URL and one canonical parent.
4. Put body headings at level two or below. The template supplies the title. Use normal Markdown links, inline math such as `$x^2$` or a separate display paragraph such as `$$x^2+y^2=1$$`. Use a code span for a literal equation. Math delimiters must be paired in a paragraph. This is a KaTeX subset of LaTeX, without document preambles or external file inclusion.
5. For interactive lessons insert `:::demo` alone on a line and set the matching model in the catalog. Extend the model registry to support another type. Give it a descriptive result, a nonvisual equivalent and deterministic tests.
6. Run `npm run check`. Check the mobile and desktop views and confirm every newly linked source. Verify status, dates and permission before adding personal writing or educational scans.

**Only use public material in the catalog, Markdown files and assets.** The search index includes Markdown text for every listed page. Do not put confidential notes, credentials, private drafts, student data or clinical records in these paths. Raw Markdown HTML is disabled. Treat the templates, JavaScript and reviewed inputs as trusted source code.

## Interaction guide

- The /campus/ route opens the 3D campus when WebGL 2 is available and motion or data-saving preferences permit it. Select **3D world** to request it explicitly.
- On a computer, drag to look and use W A S D or the arrow keys to walk. Hold Shift to move faster. Select a landmark, click a building, walk through its doorway or choose a destination from the conventional menu.
- On a touch screen, drag the world to look, use the lower-left joystick to walk and tap a visible building or label. A guided camera path opens the selected interior.
- Each interior has a rotatable exhibit, current resource links and a route to the complete destination collection. Back to campus reverses the approach. Skip finishes either transition immediately.
- The **Map** and **List** controls remain available. The illustrated map is the default for reduced-motion or data-saving preferences and is the fallback when WebGL 2 is unavailable.
- On larger screens use the zoom buttons, drag empty terrain when enlarged or pan with the arrow keys. On a phone the plus control becomes reset after zoom. The browser's own zoom is available.
- Search with the search button, Control/Command K or the slash key. Type to filter. Use arrow keys, Enter and Escape. Search collection filters only the current destination.
- Reading controls offer night, paper and high contrast, three sizes, three widths and two typefaces. Preferences are local to the browser. Reset restores defaults.
- Sound starts off. Activation synthesizes a quiet chord locally. It stops when the page is hidden. Automatic glints are brief and disabled on phones and with reduced motion. Plot motion starts only when Trace is pressed.
- Contact opens a mail client or copies the public address. The site does not collect submissions or send messages.

## 3D implementation

The world uses Three.js, bundled locally during the static build. Buildings, bridges, trees, plaza markings, lights and exhibits are generated from source geometry. The panorama supplies the distant sky and mountain background. No runtime CDN, tracking service, account, API key or remote asset request is required.

The runtime renders only while the camera or exhibit changes. It lowers resolution during motion if frames exceed the device budget, then restores the full stationary image. On capable desktop displays, the plaza includes a planar reflection. The lower-cost floor renders while moving and on smaller devices. This behavior is an optimization and does not affect the illustrated fallback.

## Independent hosting and release

Serve **only the contents of dist/** at the root of a domain or a private staging origin, for example using an ordinary web server with index.html directory handling. Support CSS, JS modules, WebP, WOFF2, JSON, SVG and PDF MIME types. Use the included 404.html for unknown routes. Avoid single-page fallback rewrites. If mounting under a subpath, update absolute asset URLs, internal Markdown links, the search fetch path and the templates first.

The portable export omits the Sites project identity, Git history, dependency cache and secrets. The Sites project itself retains its own hosting metadata. No access settings travel with the exported HTML. Restrict staging access at the hosting layer. Public pages use absolute canonical links, Open Graph tags and sitemap entries for devonakins.com. Change the origin in scripts/build.mjs, scripts/templates.mjs, cloudflare/handler.mjs and wrangler.toml before moving domains.

## Existing public campus deployment and rollback

This section describes the separate public campus. The included Cloudflare configuration targets the live domain. Keep this preview on its owner-only Sites project until Devon approves a public release.

The launch uses an independently deployed Worker named **devonakins-campus** with a static assets binding and the route `devonakins.com/*`. The existing Worker **devonakins-personal** retains both Custom Domains, DNS, certificates and its bindings. Its www redirect leads to the apex. The route Worker serves only GET and HEAD requests for exact campus assets and page aliases. Other requests pass through to the existing Custom Domain by native fetch, including legacy pages, feeds, downloads and APIs. This configuration assumes that origin remains available. For standalone hosting use dist/ alone and configure any additional legacy redirects, services and feeds separately.

After editing the source, use Node 22+ and a current Wrangler 4 CLI authenticated to the domain owner's Cloudflare account.

```sh
npm ci
npm run check
node scripts/edge.mjs
wrangler deploy --dry-run
```

Review the configured account, domain, bindings and build before running `wrangler deploy` for an approved live release. The build script generates .edge/worker.mjs and a deterministic X-Campus-Release value. Deploying a version in Sites alone does not update Cloudflare. Keep both copies on the same source revision. The direct Sites domain wizard is unnecessary for this setup. Do not replace the existing Custom Domains with Sites DNS records.

Verify the root and www redirect, all six bookmarks listed in SOURCES.md, the PDF, /search.json, /world.js, /sitemap.xml and a legacy feed. Confirm the release header on the campus and check a mobile browser. If the launch needs to be reversed, remove only the route `devonakins.com/*` assigned to **devonakins-campus** under Workers & Pages. Leave both Custom Domains attached to **devonakins-personal**. For a later campus-only update use the previous campus deployment in Cloudflare. Recheck the homepage, feeds and downloads after rollback.

Use the campus directory in the GitHub repository for the public Worker build. The repository root continues to supply the original fallback service. Keep the owner-only preview separate.

## Orbit Lab

Open /orbit-lab/ to match a target orbit. Each UTC date selects a reachable pair of controls from a repeating 940-day cycle. Choose another date for practice. The far point and period must each fall within 1% of the unrounded targets. Use the time slider for a paused view. Reduced motion starts paused.

The model uses tangential departure at the nearest point and solves Kepler’s equation for a point probe moving around a fictional planet. src/orbit-model.js handles the math, challenge, links and CSV. src/orbit-view.js draws the orbit and src/orbit.js controls playback. Run npm run release:check to include the analytic and navigation tests. A URL fragment holds only the selected date and two controls. Saving a setup writes one replaceable browser-local entry. Clear save removes that entry. No account or server storage is involved.

## Formula 33 studio

The /studio/ page presents Formula Physics and four labs with links to the full catalog and portfolio. The illustrated backdrop is static. The circuit trace samples the actual spline in games/track.js. Pause animation stops the running marker and reflected light. Motion preferences apply on load and can change during a visit.

View in 3D loads the local Three.js bundle on demand. The studio uses its own purpose-built chassis with the race's wheel geometry. Drag to rotate, use the arrow keys to turn or tilt, or use the rotation controls. Paint changes last for the current page and do not change race handling or vehicle settings. The renderer uses WebGL2 with studio reflections or a reduced-detail software projection when WebGL2 is unavailable. Without JavaScript the secondary action links to the garage.

Keep test pages outside the deployed build. Run node scripts/media.mjs and npm run release:check in campus. Check the viewer at phone widths, turn it overhead, switch paint, pause and reopen. The source retains the previous headshot for history. The build excludes it from distribution.

## Family library

The six launch articles in `content/library/` are rendered from Markdown. Register new titles, summaries and subject filters in `content/library.mjs`. Check the publication date, substantive claims, source links and authorship before release. The signal explorer has a static fallback. Its examples are educational and do not collect any responses. Book project pages are public descriptions only. Keep draft manuscripts outside the public repository.

Images study, mind, regulation, parenthood and writing are generated illustrations for the site. They do not depict the author's home or family. Source Serif 4 is bundled with its OFL license. Reader settings use the existing local preference keys.
