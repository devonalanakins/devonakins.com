import { pages, sectionHTML, escapeHTML as esc, theme } from "./portfolio.mjs";
import { role, record, programs } from "./research-record.mjs";
import { css } from "./research-style.mjs";
export { css };
export const script =
  theme +
  `
const probe = document.querySelector('[data-probe]');
if (probe) {
  const slider = probe.querySelector('input');
  const marker = probe.closest('figure').querySelector('[data-probe-marker]');
  function inspect() {
    const t = Number(slider.value);
    const remaining = 2 ** (-t / Number(probe.dataset.halfLife));
    const x = 32 + 120 * t;
    const line = marker.querySelector('line');
    line.setAttribute('x1', x);
    line.setAttribute('x2', x);
    const point = marker.querySelector('circle');
    point.setAttribute('cx', x);
    point.setAttribute('cy', 163 - 136 * remaining);
    const reading = t.toFixed(2) + ' units · ' + (100 * remaining).toFixed(2) + '% remaining';
    probe.querySelector('output').textContent = reading;
    slider.setAttribute('aria-valuetext', reading);
  }
  inspect();
  marker.setAttribute('visibility', 'visible');
  probe.hidden = false;
  slider.addEventListener('input', inspect);
}
const search = document.querySelector('#index-search');
if (search) {
  document.querySelector('#search-label').hidden = false;
  const entries = [...document.querySelectorAll('#directory li')];
  search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const entry of entries) {
      entry.hidden = !entry.textContent.toLowerCase().includes(query);
      if (!entry.hidden) count++;
    }
    document.querySelector('#result-count').textContent = count + (count === 1 ? ' result' : ' results');
  });
}
`;

const nav = [
  ["Research", "/research/"],
  ["Engineering", "/work/"],
  ["Writing", "/writing/"],
  ["Studio", "/studio/"],
  ["Résumé", "/resume/"],
];
const link = (href, title) => `<a href="${esc(href)}">${esc(title)}</a>`;
const heading = (label, title, description) =>
  `<header class="page-head"><p class="kicker">${esc(label)}</p><h1>${esc(title)}</h1><p class="lede">${esc(description)}</p></header>`;
function rows(entries) {
  return entries
    .map(
      ([tag, title, body, href, action]) =>
        `<article class="item"><span class="kicker">${esc(tag)}</span><div><h3>${esc(title)}</h3><p>${esc(body)}</p>${href ? link(href, action) : ""}</div></article>`,
    )
    .join("");
}
function chart(halfLife = 1, interactive = false) {
  const path = Array.from(
    { length: 121 },
    (_, i) =>
      `${i ? "L" : "M"}${32 + i * 4},${(163 - 136 * 2 ** (-i / 30 / halfLife)).toFixed(2)}`,
  ).join(" ");
  return `<figure class="plot"><svg viewBox="0 0 550 200" role="img" aria-label="Normalized concentration falls exponentially from one over four time units."><path class="grid" d="M32 27H512 M32 95H512 M32 163H512 M32 27V163 M152 27V163 M272 27V163 M392 27V163 M512 27V163"/><path class="curve" d="${path}"/>${interactive ? '<g data-probe-marker visibility="hidden" aria-hidden="true"><line y1="27" y2="163" stroke="#bedbd2" stroke-dasharray="4 4"/><circle r="5" fill="#ffe1a5" stroke="#0b2636" stroke-width="2"/></g>' : ""}<g fill="currentColor" font-size="13"><text x="7" y="32">1</text><text x="7" y="166">0</text><text x="30" y="185">0</text><text x="430" y="185">4 time units</text></g></svg><figcaption>Relative concentration · idealized first-order elimination</figcaption>${interactive ? `<div class="probe" data-probe data-half-life="${halfLife}" hidden><label for="probe-time">Inspect the curve</label><output for="probe-time" id="probe-output"></output><input type="range" id="probe-time" min="0" max="4" step="0.05" value="1" aria-label="Elapsed time in model units"></div>` : ""}</figure>`;
}
function home(portrait) {
  return `<section class="hero"><div><p class="kicker">Independent research & engineering</p><h1>Devon Alan<br>Akins<span>.</span></h1><p class="role">${esc(role)}</p><p>I study how mathematical models connect brains, behavior and medication response. I build software that makes an idea easier to test.</p><div class="actions">${link("/research/", "Explore research")}${link("/work/", "Engineering work")}${link("/resume/", "Experience & résumé")}</div></div>${portrait ? '<figure class="portrait"><img fetchpriority="high" width="480" height="480" src="/portrait.webp" alt="Devon Alan Akins"></figure>' : chart()}</section>
  <section class="feature"><div><p class="kicker">Computational psychopharmacology</p><h2>Where does a model stop explaining?</h2><p>A single curve can describe elimination under simple assumptions. Behavior is a much harder question. Explore the first step in my learning notebook.</p>${link("/research/psychopharmacology/", "Open the model →")}</div>${chart()}</section>
  <section class="selected"><h2>Selected work</h2>${rows([
    [
      "Engineering",
      "Merit",
      "What evidence should a reviewer ask for before accepting a software change?",
      "/work/merit/",
      "Read the case study",
    ],
    [
      "Experience",
      "From biophysics to software",
      "Undergraduate research, mathematics tutoring and nonclinical operations inform how I build and explain systems.",
      "/resume/",
      "Read my professional record",
    ],
    [
      "Manuscript",
      "The Genius Idiot",
      "A book about intelligence, judgment and responsibility, currently in proofreading and publication review.",
      "/writing/",
      "Visit the library",
    ],
    [
      "Workshop",
      "Beyond the screen",
      "I’m a father, lifter, gamer and gardener. The workshop connects the things I make with the questions I bring home.",
      "/studio/",
      "Explore the studio",
    ],
  ])}</section>`;
}
function resume() {
  return (
    heading("Professional record", "Experience & credentials", role) +
    '<p>Devon Alan Akins · Central Florida · github.com/devonalanakins</p><p>Education and employment dates come from my November 2026 professional record.</p><div class="actions screen">' +
    link("/resume.pdf", "Download résumé PDF") +
    "</div>" +
    record
      .map(
        ([name, entries]) =>
          `<section><h2>${esc(name)}</h2>${rows(entries)}</section>`,
      )
      .join("")
  );
}
const researchPath = (slug) => "/research/" + slug + "/";
const method =
  "I start with a question and the literature, write down assumptions, implement the model and run an experiment. I document failures and limitations so another person can check the result before publication.";
function programPage(program, h) {
  const [slug, title, status, question, body] = program;
  return (
    heading(status, title, question) +
    "<p>" +
    esc(body) +
    "</p>" +
    (slug === "psychopharmacology"
      ? `<h2>One compartment, one curve</h2><p>Assume instantaneous mixing, no additional input and a constant elimination rate. Relative concentration follows C(t)/C(0) = 2<sup>−t/h</sup>, where h is the half-life in arbitrary time units. At t = h, one half remains.</p><nav class="actions presets" aria-label="Choose half-life">${[0.5, 1, 2].map((n) => `<a href="?h=${n}"${h === n ? ' aria-current="true"' : ""}>Half-life ${n}</a>`).join("")}</nav>${chart(h, true)}<p>With h = ${h}, ${(100 * 2 ** (-4 / h)).toFixed(2)}% remains after four units. This teaching model uses no patient data and predicts neither dose nor clinical response.</p>${link("https://www.ncbi.nlm.nih.gov/books/NBK554498/", "Background reading · StatPearls, Pharmacokinetics")}`
      : "<h2>Method</h2><p>" + method + "</p>") +
    "<p>" +
    link("/research/", "All research programs") +
    "</p>"
  );
}
const meritSource =
  "https://github.com/devonalanakins/merit/tree/172da56de88e3f3c78b3c4137efc7568839373bd";
function merit() {
  return (
    heading(
      "Engineering case study · open source",
      "Merit",
      "A passing check is easy to cite. Did it test the requirement the reviewer actually approved?",
    ) +
    rows([
      [
        "Problem",
        "Keep the original requirements in view",
        "I developed Merit to compare a review receipt with the contract that defined the work. A changed acceptance criterion or a check from an older commit can invalidate the claim.",
      ],
      [
        "Architecture",
        "A small, offline core",
        "A Node.js CLI validates versioned contracts and receipts. A separate, read-only GitHub adapter inspects pull-request metadata. The original aiei command remains available for compatibility.",
      ],
      [
        "Verification",
        "Run the negative cases",
        "At revision 172da56, all 46 repository tests passed locally. Inspect the fixtures and run npm test with Node.js 22 or newer. The suite includes deliberately inconsistent receipts.",
        meritSource + "/tests",
        "Inspect test cases",
      ],
      [
        "Limitations",
        "The reviewer owns the decision",
        "Passing these tests establishes behavior on the included cases. A human reviewer still has to inspect the evidence and verify the deployed system.",
        meritSource,
        "Inspect the tested source",
      ],
    ])
  );
}
const catalog = new Map(
  Object.entries(pages).map(([path, page]) => [
    path,
    [page.heading, () => sectionHTML(page)],
  ]),
);
catalog.set("/", ["The Computational Researcher", home]);
catalog.set("/resume/", ["Experience & credentials", resume]);
catalog.set("/research/", [
  "Research",
  () =>
    heading(
      "Independent laboratory",
      "Research programs",
      "Questions about brains, behavior and computation, with room for uncertain answers.",
    ) +
    rows(
      programs.map(([slug, title, status, q]) => [
        status,
        title,
        q,
        researchPath(slug),
        "Read program",
      ]),
    ) +
    "<h2>Research methodology</h2><p>" +
    method +
    "</p>",
]);
for (const p of programs)
  catalog.set(researchPath(p[0]), [p[1], (_portrait, h) => programPage(p, h)]);
catalog.set("/work/merit/", ["Merit", merit]);
catalog.set("/work/", [
  "Engineering",
  () =>
    heading(
      "Software engineering",
      "Engineering",
      "Source, decisions and evidence from my software projects.",
    ) +
    rows([
      [
        "Case study",
        "Merit",
        "An offline requirements checker with a read-only GitHub adapter.",
        "/work/merit/",
        "Read the case study",
      ],
      ...pages["/work/"].items.filter((row) => row[1] !== "Merit"),
    ]),
]);
catalog.set("/writing/", [
  "Writing",
  () =>
    heading("Library", "Writing", "Books in progress and public fieldnotes.") +
    rows([
      [
        "Manuscript · proofreading",
        "The Genius Idiot",
        "Autobiographical nonfiction about intelligence, judgment and learning how to live. Final publication review is ahead.",
        "/writing/the-genius-idiot/",
        "Read the author note",
      ],
      [
        "Fiction · in development",
        "Trans Cosmic",
        "An original fictional universe. The manuscript remains private.",
        "/writing/trans-cosmic/",
        "Explore the book",
      ],
      ...pages["/writing/"].items.slice(1),
    ]),
]);
catalog.set("/studio/", [
  "Living workshop",
  () =>
    heading(
      "Studio",
      "The living workshop",
      "Explore the places where I read, build, play and learn. Open any room to see the work behind it.",
    ) + workshopRooms(),
]);
function workshopRooms() {
  const rooms = [
    [
      "Observatory",
      "Questions about mathematical physics and computation.",
      "/research/grainit/",
      "Explore GRAINIT",
    ],
    [
      "Neuroscience laboratory",
      "Change the timescale of a model and read the assumptions behind the result.",
      "/research/psychopharmacology/",
      "Experiment with half-life",
    ],
    [
      "Engineering garage",
      "An incremental plan for the physical workshop.",
      "/workshop/",
      "Visit the garage",
    ],
    [
      "Library",
      "Books in development and public fieldnotes.",
      "/writing/",
      "Browse the shelves",
    ],
    [
      "Arcade",
      "I want to build a shared tabletop environment with a game-master board, character sheets and accessible maps. This is a product concept.",
      "/learn/",
      "Explore educational work",
    ],
    [
      "Audio studio",
      "I’m interested in touch-first music tools, MIDI controls and recording conversations.",
      "/live/",
      "Visit the broadcast desk",
    ],
    [
      "Garden",
      "Bonsai, fitness and family gaming are part of my life beyond software.",
      "/about/",
      "Meet Devon",
    ],
  ];
  return (
    '<div class="rooms">' +
    rooms
      .map(
        ([name, body, href, action]) =>
          `<details><summary>${esc(name)}</summary><p>${esc(body)}</p>${link(href, action)}</details>`,
      )
      .join("") +
    "</div>"
  );
}
catalog.set("/workshop/", [
  "Engineering garage",
  () =>
    heading(
      "Workshop roadmap",
      "The garage",
      "A growing space for computing, recording and making. Each stage starts with a workload and a measurement.",
    ) +
    rows([
      [
        "Currently owned",
        "Document the baseline",
        "Inventory and photographs are awaiting public review.",
      ],
      [
        "Starter setup",
        "Measure one machine",
        "Record memory use, wall-clock time and storage throughput on a repeatable simulation before buying equipment.",
      ],
      [
        "Next upgrade",
        "Add capacity where measured",
        "Choose storage, RAM or an accelerator based on the observed bottleneck. Keep a dated quote and total operating cost with each proposed purchase.",
      ],
      [
        "Advanced laboratory",
        "Distribute independent jobs",
        "Networked nodes can run independent parameter sweeps. Their combined RAM does not act as one large local address space.",
      ],
      [
        "Long-term infrastructure",
        "Plan around data movement",
        "Tightly coupled workloads can require high-bandwidth interconnects or memory on a single accelerator. Benchmark before scaling.",
      ],
    ]),
]);
catalog.set("/index/", [
  "Portfolio index",
  () =>
    heading(
      "Directory",
      "Find work",
      "Search by title or browse every section.",
    ) +
    '<label hidden id="search-label">Search titles <input type="search" id="index-search"></label><p role="status" id="result-count"></p><ul id="directory">' +
    [...catalog]
      .filter(([url]) => url !== "/index/")
      .map(([url, [name]]) => "<li>" + link(url, name) + "</li>")
      .join("") +
    "</ul>",
]);
catalog.set("/activity/", [
  "Development activity",
  (_portrait, _halfLife, activity) =>
    heading(
      "Public development",
      "Development activity",
      "Recent default-branch commits attributed to my GitHub account in Merit and DevonAkins.com. GitHub responses may be cached for 15 minutes.",
    ) +
    (activity.length
      ? rows(
          activity.map(({ date, repo, sha }) => [
            date.slice(0, 10),
            repo,
            "Commit " + sha.slice(0, 7),
            "https://github.com/devonalanakins/" + repo + "/commit/" + sha,
            "Inspect commit",
          ]),
        )
      : "<p>No recent commits available here.</p>") +
    link("https://github.com/devonalanakins", "Explore public GitHub history"),
]);
catalog.set("/writing/the-genius-idiot/", [
  "The Genius Idiot",
  () =>
    heading(
      "Nonfiction manuscript",
      "The Genius Idiot",
      "A book about the distance between understanding something and knowing how to live with it.",
    ) +
    "<h2>From the author</h2><p>I’m working through the manuscript’s final proofreading and publication review for Kindle Direct Publishing. Its questions concern intelligence, responsibility and judgment in ordinary life.</p>" +
    link("/writing/", "Return to the library"),
]);
catalog.set("/writing/trans-cosmic/", [
  "Trans Cosmic",
  () =>
    heading(
      "Fiction in development",
      "Trans Cosmic",
      "My developing fictional universe and book project.",
    ) +
    "<p>The story and its world are in development. Chapters and plot details remain in my private writing workspace.</p>" +
    link("/writing/", "Return to the library"),
]);
export const routes = [...catalog.keys()];
export function renderJanuary(path, portrait = false, h = 1, activity = []) {
  const [title, render] = catalog.get(path) ?? [
    "Page not found",
    () =>
      heading(
        "404",
        "Page not found",
        "Use the navigation to return to the portfolio.",
      ),
  ];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(title)} · Devon Alan Akins</title><link rel="stylesheet" href="/portfolio.css"><script defer src="/theme.js"></script></head><body><a class="skip" href="#main">Skip to content</a><header class="mast"><a class="brand" href="/" aria-label="Devon Alan Akins, home"><span class="seal" aria-hidden="true">DA</span> Devon Akins</a><nav aria-label="Primary">${nav.map(([name, url]) => `<a href="${url}"${path === url ? ' aria-current="page"' : path.startsWith(url) ? ' aria-current="location"' : ""}>${esc(name)}</a>`).join("")}</nav><div class="mast-tools"><a href="/index/">Search</a><button type="button" data-theme-toggle hidden>Dark mode</button></div></header><main id="main" tabindex="-1">${render(portrait, h, activity)}</main><footer>January 2027 · Portfolio design review<nav aria-label="More">${[
    ["About", "/about/"],
    ["Live", "/live/"],
    ["Activity", "/activity/"],
    ["Search", "/index/"],
    ["Contact", "/contact/"],
    ["GitHub", "https://github.com/devonalanakins"],
  ]
    .map(([n, u]) => link(u, n))
    .join("")}</nav></footer></body></html>`;
}
const headers = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy":
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};
export function handleJanuary(
  request,
  portrait = null,
  pdf = null,
  activity = [],
) {
  const url = new URL(request.url);
  const reply = (
    body,
    status = 200,
    type = "text/plain; charset=utf-8",
    extra = {},
  ) =>
    new Response(request.method === "HEAD" ? null : body, {
      status,
      headers: { ...headers, "Content-Type": type, ...extra },
    });
  if (url.hostname !== "jan27.devonakins.com") return reply("Not found.", 404);
  if (!["GET", "HEAD"].includes(request.method))
    return reply("Method not allowed.", 405, "text/plain; charset=utf-8", {
      Allow: "GET, HEAD",
    });
  const path = url.pathname;
  if (path === "/resume.pdf" && pdf)
    return reply(pdf, 200, "application/pdf", {
      "Content-Disposition": "attachment; filename=Devon-Alan-Akins-Resume.pdf",
    });
  if (path === "/robots.txt") return reply("User-agent: *\nDisallow: /\n");
  if (path === "/portfolio.css")
    return reply(css, 200, "text/css; charset=utf-8");
  if (path === "/theme.js")
    return reply(script, 200, "application/javascript; charset=utf-8");
  if (path === "/portrait.webp" && portrait)
    return reply(portrait, 200, "image/webp");
  if (!path.endsWith("/") && routes.includes(path + "/"))
    return reply(null, 308, "text/plain; charset=utf-8", {
      Location: path + "/" + url.search,
    });
  return reply(
    renderJanuary(
      path,
      Boolean(portrait),
      [0.5, 2].includes(Number(url.searchParams.get("h")))
        ? Number(url.searchParams.get("h"))
        : 1,
      activity,
    ),
    routes.includes(path) ? 200 : 404,
    "text/html; charset=utf-8",
  );
}
