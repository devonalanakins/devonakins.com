// January 2027 portfolio: public-safe, isolated editorial design source.
// This module is not referenced by the production build.
const mainNav=[["Home","/"],["Writing","/writing/"],["Work","/work/"],["Studio","/studio/"],["Learn","/learn/"],["About","/about/"]];
const moreNav=[["Watch","/watch/"],["Podcast","/podcast/"],["Live","/live/"],["Research","/research/"],["Activity","/activity/"],["Systems","/systems/"],["My setup","/my-setup/"],["Contact","/contact/"]];
const pages={
  "/writing/": {
    "kicker": "01 / THE WRITTEN WORD",
    "heading": "Writing.",
    "intro": "Fiction, essays, technical notes and the questions that become books.",
    "items": [
      [
        "BOOKS / IN DEVELOPMENT",
        "Books & manuscripts",
        "An ongoing body of fiction and nonfiction. Manuscripts remain private until a publication is ready.",
        "https://devonakins.com/work/writing/",
        "Current public overview"
      ],
      [
        "MATHEMATICS / PUBLIC WRITING",
        "How two sine waves draw a curve",
        "A mathematical fieldnote on periodic signals and the geometry of Lissajous figures.",
        "https://devonakins.com/fieldnotes/periodic-signals/",
        "Read public fieldnotes"
      ],
      [
        "ENGINEERING / PUBLIC WRITING",
        "What public engineering evidence proves",
        "A distinction between source code, passing checks and observed deployment.",
        "https://devonakins.com/fieldnotes/public-evidence/",
        "Explore public writing"
      ]
    ]
  },
  "/work/": {
    "kicker": "02 / SELECTED WORK",
    "heading": "Built with purpose.",
    "intro": "Professional responsibility, independent software and practical research. Evidence and status matter more than a polished claim.",
    "items": [
      [
        "PROFESSIONAL / NONCLINICAL",
        "Nona Neuropsychology",
        "Nonclinical operations, technology and administrative workflows. Clinical decisions remain with licensed professionals.",
        "https://devonakins.com/work/operations/",
        "Public operations overview"
      ],
      [
        "WEB ENGINEERING / PUBLIC SOURCE",
        "DevonAkins.com",
        "A personal website built as an inspectable Cloudflare Worker application with source-controlled releases.",
        "https://github.com/devonalanakins/devonakins.com",
        "Inspect source"
      ],
      [
        "ENGINEERING / IN DEVELOPMENT",
        "Merit",
        "An experimental toolkit for examining the evidence behind software claims.",
        "https://github.com/devonalanakins/merit",
        "Inspect public source"
      ],
      [
        "LANGUAGE / EXPERIMENTAL",
        "Rhen",
        "A small programming-language experiment in typed logic and explicit contracts.",
        "https://github.com/devonalanakins/rhen",
        "Inspect public source"
      ],
      [
        "APPLE PLATFORMS / HISTORICAL WORK",
        "Native interfaces",
        "An interest in accessible, privacy-conscious software for Apple platforms. Existing historical work does not imply an App Store release.",
        "https://devonakins.com/work/",
        "Current public project index"
      ],
      [
        "CREATIVE / ONGOING",
        "ANEVUM",
        "Original fiction, worldbuilding and family creative projects.",
        "https://devonakins.com/work/anevum/",
        "Public studio overview"
      ]
    ]
  },
  "/studio/": {
    "kicker": "03 / THE CREATIVE STUDIO",
    "heading": "A place to make things.",
    "intro": "Conversations, physical projects, original stories and experiments. A workshop, not a catalogue of things that have not been made.",
    "items": [
      [
        "CONVERSATIONS",
        "Podcast",
        "Long-form conversations and solo explorations.",
        "/podcast/",
        "Visit the podcast"
      ],
      [
        "FILM & DOCUMENTATION",
        "Watch",
        "A home for original recordings and selected completed projects.",
        "/watch/",
        "Visit Watch"
      ],
      [
        "BROADCASTS",
        "Live",
        "Only show a broadcast when an approved live source exists.",
        "/live/",
        "Visit Live"
      ],
      [
        "WORKSHOP",
        "My setup",
        "Explore the documented tools and evolving workspace.",
        "/my-setup/",
        "Explore the setup"
      ]
    ]
  },
  "/learn/": {
    "kicker": "04 / LEARN BY DOING",
    "heading": "Always a student.",
    "intro": "Practical skills, mathematics, science and thoughtful use of technology.",
    "items": [
      [
        "FREE / EXISTING PUBLIC LESSON",
        "Think with AI, not through AI",
        "A practical approach to using AI as a tool without outsourcing independent thought.",
        "https://devonakins.com/courses/",
        "Open the current learning page"
      ],
      [
        "MATHEMATICS & PHYSICS",
        "Research and fieldnotes",
        "Explore models and questions through transparent assumptions, worked examples and source evidence.",
        "/research/",
        "Explore research"
      ],
      [
        "IN DEVELOPMENT",
        "Future lessons",
        "Additional lessons belong here once their content and accessibility have been reviewed.",
        null,
        null
      ]
    ]
  },
  "/about/": {
    "kicker": "05 / THE PERSON",
    "heading": "A life in progress.",
    "intro": "Father, writer, independent developer and lifelong student.",
    "items": [
      [
        "ABOUT",
        "Curiosity and craft",
        "I work across software, nonclinical business operations and creative writing. Mathematics, physics and practical projects inform what I build.",
        "https://devonakins.com/about/",
        "Read the current biography"
      ],
      [
        "PROFESSIONAL RESPONSIBILITY",
        "Nona Neuropsychology",
        "My professional work centers on nonclinical operations and technology.",
        "/work/",
        "Explore selected work"
      ],
      [
        "CONVERSATIONS",
        "Get in touch",
        "For collaboration, writing and software inquiries.",
        "/contact/",
        "Contact"
      ]
    ]
  },
  "/watch/": {
    "kicker": "STUDIO / WATCH",
    "heading": "Watch.",
    "intro": "Original video, interviews and documentary projects. Unpublished media remains outside this preview.",
    "items": [
      [
        "PUBLIC DESTINATION",
        "Video archive",
        "Visit the existing Watch experience for approved public recordings.",
        "https://devonakins.com/watch/",
        "Open current Watch"
      ],
      [
        "RELATED",
        "Podcast and conversations",
        "Explore the podcast direction.",
        "/podcast/",
        "Open Podcast"
      ]
    ]
  },
  "/podcast/": {
    "kicker": "STUDIO / PODCAST",
    "heading": "Conversations.",
    "intro": "A personal show about life, science, technology and creative work.",
    "items": [
      [
        "PODCAST / CURRENT PUBLIC DESTINATION",
        "Devon Alan Akins",
        "Visit the existing podcast page for episodes and confirmed listening links. No unpublished episode is claimed available here.",
        "https://devonakins.com/podcast/",
        "Open the current podcast"
      ],
      [
        "WATCH",
        "Video and interviews",
        "Original recordings will be presented with their own context.",
        "/watch/",
        "Explore Watch"
      ]
    ]
  },
  "/live/": {
    "kicker": "STUDIO / LIVE",
    "heading": "Live.",
    "intro": "An honest viewing experience, with a clear offline state until an approved broadcast is available.",
    "items": [
      [
        "PREVIEW / NO CONNECTED STREAM",
        "Broadcast status",
        "This design preview is not connected to a camera, microphone or broadcast account.",
        "https://devonakins.com/live/",
        "Visit current Live"
      ],
      [
        "ARCHIVE",
        "Recorded work",
        "Browse the Watch experience instead.",
        "/watch/",
        "Visit Watch"
      ]
    ]
  },
  "/research/": {
    "kicker": "FIELDNOTES / INQUIRY",
    "heading": "Follow the question.",
    "intro": "Mathematics, physics and computing. Research interests are not claims of discovery.",
    "items": [
      [
        "MATHEMATICS",
        "Models and signals",
        "Explore existing mathematical notes and demonstrations.",
        "https://devonakins.com/research/",
        "Open research"
      ],
      [
        "LANGUAGE RESEARCH",
        "Rhen",
        "A source-level programming-language experiment.",
        "https://github.com/devonalanakins/rhen",
        "Inspect source"
      ],
      [
        "RESEARCH DIRECTION",
        "Scientific computing",
        "Computational experiments require reproducible methods, documented assumptions and independent evidence.",
        null,
        null
      ]
    ]
  },
  "/activity/": {
    "kicker": "PUBLIC RECORD / ACTIVITY",
    "heading": "A record of making.",
    "intro": "Public GitHub history documents changes, not proof of real-time work.",
    "items": [
      [
        "SOURCE",
        "Public development history",
        "Inspect dated public repositories and changes. The preview does not simulate live telemetry.",
        "https://github.com/devonalanakins",
        "Open GitHub"
      ],
      [
        "CURRENT SITE",
        "Activity experience",
        "Existing public integrations remain on the current site.",
        "https://devonakins.com/activity/",
        "Open current Activity"
      ]
    ]
  },
  "/systems/": {
    "kicker": "ENGINEERING / SYSTEMS",
    "heading": "Architecture for independence.",
    "intro": "Source-controlled systems, explicit privacy boundaries and verifiable outcomes.",
    "items": [
      [
        "WEB PLATFORM",
        "Personal website",
        "Review the public source and release history.",
        "https://github.com/devonalanakins/devonakins.com",
        "Inspect source"
      ],
      [
        "OWNER-CONTROLLED SOFTWARE",
        "DevonStation",
        "Private-first personal infrastructure. Only approved public descriptions belong here.",
        "https://devonakins.com/work/devonstation/",
        "Public overview"
      ],
      [
        "PRACTICE",
        "Engineering integrity",
        "Understand the problem, build, challenge the result and verify the release.",
        "/work/",
        "Explore work"
      ]
    ]
  },
  "/my-setup/": {
    "kicker": "STUDIO / TOOLS",
    "heading": "The workshop.",
    "intro": "Tools, software and physical spaces for writing, learning, building and recording.",
    "items": [
      [
        "DOCUMENTATION",
        "Current setup",
        "The current public setup page documents existing and considered equipment. No new equipment or studio completion is asserted here.",
        "https://devonakins.com/setup/",
        "Open current setup"
      ],
      [
        "PROJECTS",
        "Make something useful",
        "Explore selected source and practical experiments.",
        "/work/",
        "Explore work"
      ]
    ]
  },
  "/contact/": {
    "kicker": "CONTACT / DEVON ALAN AKINS",
    "heading": "Get in touch.",
    "intro": "For software, writing, research and collaboration.",
    "items": [
      [
        "PROFESSIONAL",
        "Email",
        "Use the existing public personal contact address. For clinical matters, use the practice's official channels; do not send confidential or medical information here.",
        "mailto:hello@devonakins.com",
        "Email Devon"
      ],
      [
        "PUBLIC SOURCE",
        "GitHub",
        "Explore source and public engineering history.",
        "https://github.com/devonalanakins",
        "GitHub profile"
      ]
    ]
  }
};
export const routes=Object.freeze(["/",...Object.keys(pages)]);
export const css=".name-period{color:var(--accent)}:root{color-scheme:light;--paper:#f7f1e5;--card:#fffaf0;--ink:#20372d;--muted:#506157;--line:#c8c9b9;--green:#213a2e;--cream:#f9ebd5;--accent:#803b44;--metal:#b69a6d;--wash:#e8e1d1;--shadow:0 15px 40px #18291f12;font-family:system-ui,-apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif;scrollbar-gutter:stable}html[data-theme=\"dark\"]{color-scheme:dark;--paper:#15271f;--card:#20362b;--ink:#f3e8d5;--muted:#c1cdba;--line:#526457;--green:#10251b;--cream:#f9ebd5;--accent:#f1b0ae;--metal:#c6ae83;--wash:#2b4135;--shadow:none}@media(prefers-color-scheme:dark){html:not([data-theme]){color-scheme:dark;--paper:#15271f;--card:#20362b;--ink:#f3e8d5;--muted:#c1cdba;--line:#526457;--green:#10251b;--cream:#f9ebd5;--accent:#f1b0ae;--metal:#c6ae83;--wash:#2b4135;--shadow:none}}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);line-height:1.6;min-width:0}a{color:inherit;text-decoration-thickness:1px;text-underline-offset:4px}a:hover{text-decoration-thickness:2px}a:focus-visible,button:focus-visible{outline:3px solid var(--accent);outline-offset:4px}button{font:inherit;color:inherit}button[hidden]{display:none}.skip{position:absolute;left:1rem;top:-10rem;background:var(--card);padding:.8rem;z-index:100}.skip:focus{top:1rem}.wrap{width:min(1180px,calc(100% - 48px));margin:auto}.preview-bar{background:var(--green);color:var(--cream);font-size:.71rem;letter-spacing:.09em;font-weight:650;text-transform:uppercase}.preview-inner{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:9px 0;flex-wrap:wrap}.preview-inner a{font-size:.72rem}.masthead{border-bottom:1px solid var(--line)}.mast{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:24px 0 18px}.brand{display:flex;gap:13px;align-items:center;text-decoration:none;flex-shrink:0}.monogram{display:grid;place-items:center;width:47px;height:47px;border:1px solid var(--line);border-radius:8px;font:700 29px/1 Georgia,serif;letter-spacing:-3px}.wordmark{font-size:.75rem;font-weight:700;line-height:1.3;letter-spacing:.1em;text-transform:uppercase}.nav{display:flex;gap:4px 20px;align-items:center;flex-wrap:wrap}.nav a{font-size:.85rem;padding:7px 0;text-decoration:none;color:var(--muted);font-weight:550}.nav a[aria-current=\"page\"]{color:var(--ink);border-bottom:2px solid var(--accent)}.theme{background:transparent;border:1px solid var(--line);border-radius:100px;padding:8px 13px;font-size:.76rem;cursor:pointer}.secondary-nav{border-top:1px solid var(--line);padding:10px 0;gap:6px 18px}.secondary-nav a{font-size:.75rem}.hero{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);gap:clamp(24px,5vw,70px);align-items:center;padding:64px 0 54px}.kicker{font-size:.72rem;font-weight:750;letter-spacing:.15em;color:var(--accent);text-transform:uppercase}.hero h1,.page-title{font-family:Georgia,\"Times New Roman\",serif;font-weight:400;letter-spacing:-.05em;line-height:.98;margin:17px 0 20px;font-size:clamp(3.2rem,6.2vw,6.2rem);overflow-wrap:break-word}.lede{font-size:clamp(1.08rem,2vw,1.33rem);line-height:1.5;max-width:37rem;color:var(--ink)}.intro{color:var(--muted);max-width:40rem;font-size:.97rem}.actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}.button{display:inline-block;border:1px solid var(--line);border-radius:5px;padding:12px 18px;font-size:.85rem;font-weight:650;text-decoration:none;min-height:44px}.button.primary{color:var(--cream);background:var(--green);border-color:var(--green)}.button:hover{box-shadow:var(--shadow);text-decoration:underline}.cover{margin:0;padding:12px;background:#253b2f;border:1px solid #8f8f74;border-radius:6px;box-shadow:var(--shadow);color:#f7ebd4}.cover-inner{border:1px solid #a7a181;position:relative;aspect-ratio:4/4.7;overflow:hidden;display:grid;align-items:end;background:radial-gradient(ellipse at 55% 35%,#c4a984 0,#647b64 30%,#253c31 78%)}.cover-inner img{width:100%;height:100%;position:absolute;inset:0;object-fit:cover;object-position:center 39%}.cover-inner:after{content:\"\";position:absolute;inset:40% 0 0;background:linear-gradient(transparent,#17291fd6);pointer-events:none}.cover-type{position:relative;z-index:1;padding:18px;font:400 clamp(1.45rem,3vw,2.5rem)/1.1 Georgia,serif}.cover figcaption{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:9px 3px 1px;letter-spacing:.12em;font-size:.65rem;text-transform:uppercase}.section{border-top:1px solid var(--line);padding:33px 0 42px}.section-heading{display:flex;justify-content:space-between;gap:12px;align-items:end;margin-bottom:22px;flex-wrap:wrap}.section h2,.section-heading h2{font-family:Georgia,serif;font-weight:400;letter-spacing:-.035em;font-size:clamp(2rem,4.3vw,3.25rem);line-height:1.08;margin:5px 0}.small{font-size:.77rem;color:var(--muted)}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px}.tile{background:var(--card);border:1px solid var(--line);border-radius:6px;min-height:212px;display:flex;flex-direction:column;padding:22px;text-decoration:none;transition:transform .18s,box-shadow .18s}.tile:hover{transform:translateY(-3px);box-shadow:var(--shadow)}.tile h3,.item h2{font:400 clamp(1.45rem,2.3vw,2.08rem)/1.15 Georgia,serif;letter-spacing:-.025em;margin:12px 0}.tile p,.item p{color:var(--muted);font-size:.91rem;margin:0 0 18px}.tile .arrow{margin-top:auto;display:flex;justify-content:space-between;font-weight:650;font-size:.78rem}.feature{background:var(--green);border:1px solid #53685b;color:var(--cream);padding:clamp(25px,5vw,55px);border-radius:6px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:30px;align-items:center}.feature .kicker{color:#d8bc96}.feature h2{font:400 clamp(2.3rem,4vw,3.8rem)/1.05 Georgia,serif;letter-spacing:-.04em;margin:10px 0}.feature p{color:#dfdfce;max-width:35rem}.feature .button{border-color:#8da28f;color:var(--cream)}.book{position:relative;background:linear-gradient(155deg,#733b44,#482b35);border:1px solid #c99c8d;min-height:230px;display:grid;align-content:center;padding:28px;color:#fae8d6;box-shadow:8px 9px 0 #131f18;overflow:hidden}.book:before{content:\"\";position:absolute;inset:12px;border:1px solid #d5ad99;pointer-events:none}.book span{font-size:.7rem;letter-spacing:.16em;text-transform:uppercase}.book strong{font:400 clamp(2rem,4vw,3.8rem)/1.1 Georgia,serif;margin:12px 0}.page-head{padding:54px 0 35px;max-width:850px}.page-title{font-size:clamp(3rem,6vw,5.5rem)}.items{border-top:1px solid var(--line)}.item{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.3fr);gap:25px;padding:28px 0;border-bottom:1px solid var(--line)}.item h2{margin:0 0 10px}.item p{max-width:650px}.item .button{padding:9px 13px}.bottom{border-top:1px solid var(--line);margin-top:50px;padding:24px 0 34px}.footer{display:grid;grid-template-columns:1fr 1fr;gap:30px;align-items:start}.footer p{font-size:.78rem;color:var(--muted);margin:9px 0}.footer-links{display:flex;gap:12px 18px;flex-wrap:wrap;justify-content:flex-end;font-size:.83rem}@media(max-width:800px){.wrap{width:calc(100% - 36px)}.mast{flex-wrap:wrap;gap:15px}.nav{order:3;width:100%;gap:8px 17px}.hero{padding:34px 0;grid-template-columns:1fr;gap:24px}.cover-inner{aspect-ratio:5/4;max-height:460px}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.feature{grid-template-columns:1fr}.item{grid-template-columns:1fr;gap:9px}.footer{grid-template-columns:1fr;gap:15px}.footer-links{justify-content:flex-start}}@media(max-width:440px){.wrap{width:calc(100% - 28px)}.hero h1{font-size:clamp(2.8rem,13vw,4rem)}.nav{gap:6px 13px}.nav a{font-size:.79rem}.secondary-nav a{font-size:.73rem}.grid{grid-template-columns:1fr}.tile{min-height:165px;padding:19px}.preview-inner{font-size:.62rem}.cover-inner{aspect-ratio:4/4.2}.page-head{padding-top:34px}.page-title{font-size:clamp(2.75rem,12vw,4.2rem)}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition:none!important;animation:none!important}}";
// Match the existing site-wide appearance preference; retain the older
// private preview toggle and migrate its former storage key once.
export const theme = `
(() => {
  const root = document.documentElement;
  const button = document.querySelector('[data-theme-toggle]');
  const select = document.querySelector('[data-portfolio-appearance]');
  const key = 'devonakins.appearance.v1', previousKey = 'portfolio-theme';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const valid = value => ['system', 'light', 'dark'].includes(value);
  function readPreference() {
    try {
      const saved = window.localStorage.getItem(key);
      if (valid(saved)) return saved;
      const previous = window.localStorage.getItem(previousKey);
      if (previous === 'light' || previous === 'dark') {
        window.localStorage.setItem(key, previous);
        window.localStorage.removeItem(previousKey);
        return previous;
      }
    } catch {}
    return 'system';
  }
  let preference = readPreference();
  function update() {
    const dark = preference === 'dark' || (preference === 'system' && system.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    root.dataset.themePreference = preference;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#101012' : '#f5f5f7');
    if (button) {
      button.textContent = dark ? 'Light mode' : 'Dark mode';
      button.setAttribute('aria-pressed', String(dark));
    }
    if (select) select.value = preference;
  }
  function setPreference(value) {
    if (!valid(value)) return;
    preference = value;
    try {
      window.localStorage.removeItem(previousKey);
      if (value === 'system') window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
    } catch {}
    update();
  }
  if (button) {
    button.hidden = false;
    button.addEventListener('click', () => setPreference(root.dataset.theme === 'dark' ? 'light' : 'dark'));
  }
  if (select) {
    select.hidden = false;
    select.addEventListener('change', () => setPreference(select.value));
  }
  system.addEventListener?.('change', update);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      preference = readPreference();
      update();
    }
  });
  update();
})();
`;

function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

function navHTML(items,current,kind){return '<nav class="nav '+kind+'" aria-label="'+(kind==="secondary-nav"?"More sections":"Main navigation")+'">'+items.map(([label,href])=>'<a href="'+href+'"'+(href===current?' aria-current="page"':'')+'>'+escapeHTML(label)+'</a>').join("")+'</nav>';}

function cardHTML(item){const [label,title,desc,href]=item;return '<a class="tile" href="'+href+'"><span class="kicker">'+escapeHTML(label)+'</span><h3>'+escapeHTML(title)+'</h3><p>'+escapeHTML(desc)+'</p><span class="arrow">Explore <span aria-hidden="true">↗</span></span></a>';}

function homeHTML(portrait){const cards=[["01 / THE WRITTEN WORD","Writing","Books, essays, fieldnotes and original ideas.","/writing/"],["02 / SELECTED WORK","Work","Software, professional operations and inspectable source.","/work/"],["03 / THE STUDIO","Studio","Podcast conversations, videos and practical projects.","/studio/"],["04 / FIELDNOTES","Learn","Mathematics, technology and learning by doing.","/learn/"],["05 / INQUIRY","Research","Models, computational experiments and questions.","/research/"],["06 / THE PERSON","About","The person behind the projects and publications.","/about/"]];return '<section class="hero"><div><span class="kicker">PERSONAL PORTFOLIO / JANUARY 2027</span><h1>Devon Alan<br>Akins<span class="name-period">.</span></h1><p class="lede">I build software. I tell stories. I ask questions.</p><p class="intro">Father, author, independent software developer and lifelong student. This is a home for my writing, my work, and what I learn through life.</p><div class="actions"><a class="button primary" href="/writing/">Explore my writing</a><a class="button" href="/work/">Selected work</a></div></div><figure class="cover"><div class="cover-inner">'+(portrait?'<img src="/portrait.avif" alt="Portrait of Devon Alan Akins" width="480" height="640" fetchpriority="high">':'')+'<div class="cover-type">A life of<br>curiosity &amp; creation.</div></div><figcaption><span>DEVON ALAN AKINS / PERSONAL PORTFOLIO</span><span>'+(portrait?'Existing public portrait · 2026':'Portrait pending')+'</span></figcaption></figure></section><section class="section"><div class="section-heading"><div><span class="kicker">THE PERSONAL ARCHIVE</span><h2>Explore my world.</h2></div><span class="small">Six starting points. One home.</span></div><div class="grid">'+cards.map(cardHTML).join("")+'</div></section><section class="section"><div class="feature"><div><span class="kicker">THE WRITING DESK</span><h2>Ideas deserve a place to live.</h2><p>Books, essays and notes are selected for publication when they are ready. This is a living archive, not a promise to produce on a schedule.</p><a class="button" href="/writing/">Enter the writing room ↗</a></div><div class="book" aria-hidden="true"><span>THE PERSONAL ARCHIVE / VOL. 01</span><strong>Words<br>in progress.</strong><span>DAA. / 2027</span></div></div></section><section class="section"><div class="section-heading"><div><span class="kicker">SELECTED PRACTICE</span><h2>Work with a source.</h2></div><a href="/work/">All work ↗</a></div><div class="grid">'+[["NONCLINICAL OPERATIONS","Nona Neuropsychology","Operations and technology with clear professional boundaries.","/work/"],["INDEPENDENT ENGINEERING","Software","Open source, useful systems and accessible digital experiences.","/work/"],["ORIGINAL CREATION","The studio","Conversations, craftsmanship and original worlds.","/studio/"]].map(cardHTML).join("")+'</div></section>';}

function sectionHTML(page){return '<section class="page-head"><span class="kicker">'+escapeHTML(page.kicker)+'</span><h1 class="page-title">'+escapeHTML(page.heading)+'</h1><p class="lede">'+escapeHTML(page.intro)+'</p></section><section class="items" aria-label="Explore '+escapeHTML(page.heading)+'">'+page.items.map(([tag,title,desc,href,link])=>'<article class="item"><div class="kicker">'+escapeHTML(tag)+'</div><div><h2>'+escapeHTML(title)+'</h2><p>'+escapeHTML(desc)+'</p>'+(href?'<a class="button" href="'+escapeHTML(href)+'">'+escapeHTML(link)+' <span aria-hidden="true">↗</span></a>':'')+'</div></article>').join("")+'</section>';}

function renderPage(path,portrait=false){const page=pages[path];const known=path==="/"||Object.hasOwn(pages,path);const title=path==="/"?"Devon Alan Akins — Personal portfolio":known?page.heading+" — Devon Alan Akins":"Page not found — Devon Alan Akins";const body=path==="/"?homeHTML(portrait):known?sectionHTML(page):'<section class="page-head"><span class="kicker">404 / NOT FOUND</span><h1 class="page-title">Nothing here.</h1><p>Return to the portfolio to continue exploring.</p><a class="button primary" href="/">Return home</a></section>';return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer"><title>'+escapeHTML(title)+'</title><link rel="stylesheet" href="/portfolio.css"><script src="/theme.js" defer></script></head><body><a class="skip" href="#main">Skip to content</a><div class="preview-bar"><div class="wrap preview-inner"><span>Private design preview · January 1, 2027</span><a href="/cdn-cgi/access/logout">Sign out</a></div></div><header class="masthead"><div class="wrap mast"><a class="brand" href="/" aria-label="Devon Alan Akins home"><span class="monogram" aria-hidden="true">DA.</span><span class="wordmark">Devon Alan<br>Akins</span></a>'+navHTML(mainNav,path,"main-nav")+'<button type="button" class="theme" data-theme-toggle hidden aria-pressed="false">Dark mode</button></div><div class="wrap">'+navHTML(moreNav,path,"secondary-nav")+'</div></header><main id="main" class="wrap" tabindex="-1">'+body+'</main><footer class="bottom"><div class="wrap footer"><div><strong>Devon Alan Akins.</strong><p>Private launch candidate. Public content and media require final editorial review.</p></div><div class="footer-links"><a href="/about/">About</a><a href="/contact/">Contact</a><a href="https://github.com/devonalanakins">GitHub</a><a href="https://devonakins.com">Current public site</a></div></div></footer></body></html>';}
export {renderPage, pages, sectionHTML, escapeHTML};
