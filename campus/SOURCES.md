# Public content and provenance

Checked December 15, 2026. Existing visual systems, templates and application code were not reused. The public profile and repository materials supplied facts, approved public writing and two personal files. The map and destinations are an imagined environment, with no claim of university affiliation.

## Devon's work

| Public reference | Use |
| --- | --- |
| [Homepage](https://devonakins.com/) and [About](https://devonakins.com/about/) | Name, roles, interests and public contact |
| [Professional](https://devonakins.com/professional/) and [résumé](https://devonakins.com/resume/) | Nonclinical scope, research assistantship, tutoring, student leadership and coursework |
| [Published résumé link](https://devonakins.com/professional/devon-akins-resume.pdf) | Public résumé reference. The preview uses Devon’s separately prepared public edition dated December 15, 2026. |
| [GitHub profile](https://github.com/devonalanakins) and [profile README](https://github.com/devonalanakins/devonalanakins) | Independent software development and authorship |
| [Public project repository](https://github.com/devonalanakins/devonakins.com) | Public PDF, portrait, study note, fieldnotes and editorial content |
| [Research](https://devonakins.com/research/) and [migration study note](https://devonakins.com/research/cryptographic-migration/) | Research interests and a reading guide to an independent note dated December 6, 2026 |
| [Journal](https://devonakins.com/journal/) and [publications](https://devonakins.com/publications/) | Current public catalog and publication categories |
| [Books](https://devonakins.com/books/) and [writing](https://devonakins.com/writing/) | The Genius Idiot and Trans Cosmic, both in development |
| [Mathematics fieldnote](https://devonakins.com/fieldnotes/periodic-signals/) and [engineering fieldnote](https://devonakins.com/fieldnotes/public-evidence/) | Historical public fieldnotes, distinct from the current publication index. The original articles and the newer reading companions have distinct URLs. |
| [Engineering](https://devonakins.com/engineering/), [Merit](https://github.com/devonalanakins/merit), [Knowledge](https://github.com/devonalanakins/knowledge) | Project descriptions based on verified public source, without deployment or service access claims |

The historical portrait comes from the public GitHub repository and is excluded from the built site. The preview résumé comes from Devon’s public-facing edition.

- Devon_Akins_Resume_Public_2026-12-15.pdf — stored as devon-akins-resume.pdf, SHA-256 26c9fc4856171ff2f6efb5c8cb9452f43dcb6d95624e8f039f03bbf9f6719144. The HTML résumé and biography use its nonclinical job title.
- public/professional/devon-resume-headshot.webp — d54f17102684c5a5b6ce75658c6ae43a7abd1079, stored locally as portrait.webp

## Learning and science

The four demonstrations, code walkthrough, exercise text and reading companions were written for this site. They are not attributed to Devon as prior publications, original Bat Signal items or research findings. Discovery articles summarize external work. The Observatory is curated, with dates, and has no live news feed.

- [MIT OpenCourseWare · Linear Algebra](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)
- [OpenStax · Calculus Volume 1](https://openstax.org/details/books/calculus-volume-1)
- [LIGO · First gravitational wave detection](https://www.ligo.caltech.edu/news/ligo20160211)
- [NASA · Webb’s first deep field](https://science.nasa.gov/learning-resources/science-for-everyone/webbs-first-deep-field/) and [NIRCam image](https://science.nasa.gov/asset/webb/webbs-first-deep-field-nircam-image/)
- [NIST · First three finalized post-quantum standards](https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards)

## Content gaps

No publicly verified original Bat Signal scans, personal diary entries, peer-reviewed research articles or finished editions of the listed manuscripts were imported. The collection guide documents the student organization and links to new exercises. The subjects in that guide describe the new learning route. Original full texts of the study note and the older fieldnotes remain at their existing public URLs. Some historical resources may change independently.

The campus now serves /research/, /research/cryptographic-migration/, /fieldnotes/periodic-signals/, /fieldnotes/public-evidence/, /books/ and /writing/ directly. It also includes /books/the-genius-idiot/. The source texts were recovered from the public devonalanakins/devonakins.com repository. Git blob IDs for src/editorial/pages.mjs and src/professional/fieldnotes.mjs are 1d99cca4ba86e4253f833dc85b32e62d87aac0fa and f416b6fc5a475f17a8b7a8b8fda1a8a02325058d. The study note preserves its section and paragraph IDs. The interactive edition explains the change from the earlier sketch to equal scales and 721 samples. Navigation, cross-links, summaries and the collection pages were adapted for the campus.

## Assets and dependencies

- Two new AI-generated campus illustrations and one distant-sky panorama, encoded as WebP. The vector mark, icons, 3D buildings, landscape geometry, audio synthesis and plots were created for this project.
- DM Sans and Cormorant Garamond via Fontsource, under SIL OFL 1.1. License files accompany the built fonts.
- Three.js for the static WebGL world and esbuild for its local bundle, both under the MIT license. The Three.js license accompanies the built world.
- KaTeX for pre-rendered math, MIT license bundled in dist/katex. Markdown-it for Markdown and LinkeDOM for tests, both MIT licensed. Package versions and integrity hashes are in package-lock.json.
- No new blanket license is assigned to Devon’s source, personal media or writing. Decide on redistribution terms separately before any public source release.


## Formula Physics

- [NASA Glenn, Drag Equation](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/drag-equation/) and [Lift Equation](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/lift-equation/). The wing model uses downward lift and effective areas rather than separate coefficient and area controls.
- [OpenStax University Physics, Centripetal Force](https://pressbooks.online.ucf.edu/osuniversityphysics/chapter/6-3-centripetal-force/) and [Acceleration Vector](https://pressbooks.online.ucf.edu/osuniversityphysics/chapter/4-2-acceleration-vector/). Braking distance in the lesson follows by integrating constant deceleration from entry speed to rest.
- The fictional circuit geometry, car parameters, ghost behavior and challenge thresholds are project choices. They have not been measured on a Formula One car. No affiliation with a series or team is claimed.
- Original racing illustrations were generated for this staging site. The recorded reference guided the camera and reflection treatment. No frames from it ship in the build. The car, grandstand, skyline, road shader, signage, track and synthesized audio are generated in code. Three.js includes the Reflector helper used for the road.
- [W3C Gamepad standard](https://www.w3.org/TR/gamepad/) for the standard layout. Hardware support depends on browser, OS, permissions and controller.

## Orbit Lab

The planet, its texture and the star field are original procedural illustrations. The two-body example uses invented physical parameters. The equations follow Bryan Weber, *Orbital Mechanics & Astrodynamics*, [Elliptical Orbits](https://orbital-mechanics.space/the-orbit-equation/elliptical-orbits/) and [Circular and Elliptical Orbits](https://orbital-mechanics.space/time-since-periapsis-and-keplers-equation/elliptical-orbits/). No observed flight data are used.

## Racing homepage

The sunset Alpine Circuit illustration (velocity.webp) and four-panel lab artwork (labs.webp) were created for this site with OpenAI image generation and delivered as WebP. They depict fictional environments. The DA monogram and lab icons are original SVG paths. The Formula 33 viewer generates the 3D geometry locally from mathematical cross-sections and the game's running gear. It uses Three.js and its RoomEnvironment under the bundled MIT license. No sponsor marks, official race data or external vehicle models are used.
