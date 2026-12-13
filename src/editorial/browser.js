import { reducedMotion as reduced } from "./motion.js";

const root = document.documentElement;
const header = document.querySelector(".site-header");
const appearance = document.querySelector(".appearance");
const select = appearance.querySelector("select");
const picker = header.querySelector(".header-appearance");
const quickSelect = picker.querySelector("select");
const pickerToggle = picker.querySelector("summary");
const menu = header.querySelector(".mobile-menu");
const toggle = menu.querySelector("summary");
const mobile = matchMedia("(max-width: 1100px)");
const appearanceKey = "devonakins-editorial-appearance";
const choices = ["system", "light", "dark"];

function setAppearance(value, persist = false) {
  const choice = choices.includes(value) ? value : "system";
  if (choice === "system") delete root.dataset.appearance;
  else root.dataset.appearance = choice;
  select.value = quickSelect.value = choice;
  if (persist) {
    try { localStorage.setItem(appearanceKey, choice); } catch {
      // The choice still applies when storage is unavailable.
    }
  }
}
setAppearance(root.dataset.appearance);
for (const field of [select, quickSelect])
  field.addEventListener("change", () => setAppearance(field.value, true));
// Reconcile changes from another tab, and restored documents after history navigation.
addEventListener("storage", event => {
  if (event.key === appearanceKey || event.key === null) {
    try { setAppearance(localStorage.getItem(appearanceKey)); } catch {}
  }
});
addEventListener("pageshow", event => {
  if (event.persisted) {
    try { setAppearance(localStorage.getItem(appearanceKey)); } catch {}
  }
});
appearance.hidden = false;
picker.hidden = false;
new ResizeObserver(() => root.style.setProperty("--nav-height", `${header.offsetHeight}px`)).observe(header);

const disclosures = [[picker, pickerToggle], [menu, toggle]];
function close(panel, summary, returnFocus = false) {
  if (!panel.open) return;
  panel.open = false;
  if (returnFocus) summary.focus({preventScroll: true});
}
for (const [panel, summary] of disclosures) {
  panel.addEventListener("toggle", () => {
    if (!panel.open) return;
    for (const [other, otherSummary] of disclosures)
      if (other !== panel) close(other, otherSummary);
  });
}
mobile.addEventListener("change", () => close(menu, toggle));
document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || event.defaultPrevented) return;
  const active = disclosures.find(([panel]) => panel.open && panel.contains(document.activeElement));
  const open = active ?? disclosures.find(([panel]) => panel.open);
  if (open) {
    event.preventDefault();
    close(...open, true);
  }
});
document.addEventListener("pointerdown", event => {
  for (const [panel, summary] of disclosures)
    if (panel.open && !panel.contains(event.target)) close(panel, summary, panel.contains(document.activeElement));
});
document.addEventListener("focusin", event => {
  for (const [panel, summary] of disclosures)
    if (panel.open && !panel.contains(event.target)) close(panel, summary);
});
menu.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (!link) return;
  close(menu, toggle);
  const target = link.hash && link.pathname === location.pathname && document.getElementById(link.hash.slice(1));
  if (target) {
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
});

const wide = matchMedia("(min-width: 971px) and (pointer: fine)");
const depth = document.querySelector(".hero-depth");
const progress = header.querySelector(".progress");
const nativeProgress = CSS.supports("animation-timeline: scroll()");
const orbitToggle = document.querySelector("[data-hero-motion]");
const orbit = depth?.querySelector(".hero-lattice");
const orbitPreference = "devonakins-editorial-motion";
let visible = false;
let orbitEnabled = true;
function restoreOrbitPreference() {
  try { orbitEnabled = localStorage.getItem(orbitPreference) !== "off"; } catch {}
}
function setOrbit(playing) {
  if (!orbitToggle) return;
  depth.classList.toggle("orbit-playing", playing);
  orbitToggle.setAttribute("aria-pressed", String(playing));
  // Both labels are reviewed source units. Keep their translated DOM text
  // instead of replacing it with an English string after an interaction.
  const playLabel = orbitToggle.querySelector("[data-hero-play]");
  const stopLabel = orbitToggle.querySelector("[data-hero-stop]");
  if (playLabel && stopLabel) {
    playLabel.hidden = playing;
    stopLabel.hidden = !playing;
  }
}
function syncOrbit() {
  if (!orbitToggle || !orbit) return;
  setOrbit(orbitEnabled && !reduced.matches);
  depth.classList.toggle("orbit-suspended", !visible || Boolean(document.hidden));
}
if (orbitToggle && orbit) {
  restoreOrbitPreference();
  function updateMotionPreference() {
    orbitToggle.hidden = reduced.matches;
    syncOrbit();
  }
  orbitToggle.addEventListener("click", () => {
    orbitEnabled = !orbitEnabled;
    try { localStorage.setItem(orbitPreference, orbitEnabled ? "on" : "off"); } catch {}
    syncOrbit();
    schedule();
  });
  function restoreOrbit() {
    restoreOrbitPreference();
    syncOrbit();
    schedule();
  }
  addEventListener("storage", event => {
    if (event.key === orbitPreference || event.key === null) restoreOrbit();
  });
  addEventListener("pageshow", event => {
    if (event.persisted) restoreOrbit();
  });
  reduced.addEventListener("change", updateMotionPreference);
  document.addEventListener("visibilitychange", syncOrbit);
  updateMotionPreference();
}
let frame = 0;
let updateArticleProgress;
function draw() {
  frame = 0;
  if (updateArticleProgress) updateArticleProgress();
  else if (!nativeProgress || reduced.matches) {
    const height = root.scrollHeight - innerHeight;
    progress.style.scale = `${height ? Math.min(1, Math.max(0, scrollY / height)) : 0} 1`;
  } else {
    progress.style.removeProperty("scale");
  }
  if (!depth) return;
  if (visible && !document.hidden && orbitEnabled && wide.matches && !reduced.matches) depth.style.translate = `0 ${Math.min(28, scrollY * .055)}px`;
  else depth.style.removeProperty("translate");
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(draw);
}
if (depth) {
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncOrbit();
    schedule();
  }).observe(depth.parentElement);
}
for (const query of [wide, reduced]) query.addEventListener("change", schedule);
addEventListener("scroll", schedule, { passive: true });
addEventListener("resize", schedule, { passive: true });
schedule();

// Local search indexes only the explicitly rendered public directory.
const locale = root.lang || "en";
// Arabic editions use Arabic-Indic digits even where an engine's generic
// Arabic locale defaults to Latin digits.
const resultNumbers = new Intl.NumberFormat(locale, locale === "ar" ? {numberingSystem: "arab"} : {});
for (const directory of document.querySelectorAll("[data-search-directory]")) {
  const controls = directory.querySelector("[data-search-controls]");
  const input = directory.querySelector("[data-search-query]");
  const category = directory.querySelector("[data-search-category]");
  const count = directory.querySelector("[data-search-count]");
  const total = count.querySelector("[data-search-total]");
  const empty = directory.querySelector("[data-search-empty]");
  const resultList = directory.querySelector("[data-search-results]");
  const normalize = value => value.normalize("NFKD").replace(/(\p{Script=Latin})\p{M}+/gu, "$1").toLowerCase().trim().replace(/\s+/g, " ");
  const entries = [...directory.querySelectorAll("[data-search-entry]")].map((element, index) => ({
    element, index, title: normalize(element.querySelector("h3")?.textContent ?? ""),
    searchable: normalize(element.textContent + " " + (element.dataset.searchTopics || "")),
  }));
  let composing = false;
  let firstMatch = null;
  function filter() {
    const phrase = normalize(input.value.slice(0, 120));
    const terms = [...new Set(phrase.split(" ").filter(Boolean))];
    let matches = 0;
    for (const entry of entries) {
      const {element, searchable} = entry;
      const match = (!category?.value || category.value === element.dataset.category) &&
        terms.every(term => searchable.includes(term));
      element.hidden = !match;
      if (match) matches++;
    }
    // Only the site-wide directory is ranked. Journal dates, publication
    // order, and language listings keep their curated source order.
    if (resultList) {
      const scores = entries.map(entry => ({entry,
        tier: !phrase ? 0 : entry.title === phrase ? 3 : entry.title.startsWith(phrase) ? 2 : entry.title.includes(phrase) ? 1 : 0,
        titleHits: terms.filter(term => entry.title.includes(term)).length,
      }));
      if (phrase) scores.sort((a, b) => Number(a.entry.element.hidden) - Number(b.entry.element.hidden) ||
        b.tier - a.tier || b.titleHits - a.titleHits || a.entry.index - b.entry.index);
      const ordered = scores.map(({entry}) => entry.element);
      // Move the existing cards, not clones: DOM, visual and tab order agree.
      if (ordered.some((element, index) => resultList.children[index] !== element)) resultList.replaceChildren(...ordered);
      firstMatch = ordered.find(element => !element.hidden)?.querySelector("a") ?? null;
    }
    empty.hidden = matches !== 0;
    // A fixed, translated "Results" label avoids assuming English plural rules.
    const formatted = resultNumbers.format(matches);
    if (total.textContent !== formatted) total.textContent = formatted;
  }
  input.addEventListener("compositionstart", () => { composing = true; });
  input.addEventListener("compositionend", () => { composing = false; filter(); });
  input.addEventListener("input", event => { if (!composing && !event.isComposing) filter(); });
  input.addEventListener("search", () => { if (!composing) filter(); });
  if (resultList) input.addEventListener("keydown", event => {
    // An IME's Enter confirms composition, not navigation (including WebKit).
    if (event.key !== "Enter" || composing || event.isComposing || event.keyCode === 229 || !firstMatch) return;
    event.preventDefault();
    firstMatch.focus();
  });
  category?.addEventListener("change", filter);
  function reset() {
    input.value = "";
    if (category) category.value = "";
    filter();
    input.focus();
  }
  directory.querySelector("[data-search-clear]").addEventListener("click", reset);
  directory.querySelector("[data-search-empty-reset]")?.addEventListener("click", reset);
  // Reconcile browser-restored field values after back/forward navigation.
  addEventListener("pageshow", filter);
  controls.hidden = false;
  filter();
}

const languageLink = header.querySelector("[data-language-switch]");
if (languageLink) {
  function updateLanguageAnchor() {
    const target = new URL(languageLink.href);
    // The directory's own header link has no source page to carry back.
    if (!target.searchParams.has("from")) return;
    const anchor = location.hash.slice(1);
    if (/^[a-z0-9-]{1,80}$/.test(anchor) && document.getElementById(anchor))
      target.searchParams.set("anchor", anchor);
    else target.searchParams.delete("anchor");
    languageLink.href = target.href;
  }
  updateLanguageAnchor();
  addEventListener("hashchange", updateLanguageAnchor);
}
const originalLink = document.querySelector("[data-language-original]");
if (originalLink) {
  const params = new URL(location.href).searchParams;
  const origin = params.get("from");
  const route = [...document.querySelectorAll("[data-language-path]")].find(link => link.getAttribute("href") === origin);
  const anchor = params.get("anchor");
  if (route) originalLink.href = route.href + (/^[a-z0-9-]{1,80}$/.test(anchor ?? "") ? "#" + anchor : "");
}

// Reading settings are separate from the website's global appearance.
// Only enumerated preferences persist; private content and queries do not.
const reader = document.querySelector("[data-reader]");
if (reader) {
  const controls = reader.querySelector("[data-reader-controls]");
  const nojs = reader.querySelector("[data-reader-nojs]");
  const resetPreferences = [];
  for (const [key, attribute, choices, fallback] of [
    ["paper", "readerPaper", ["system", "light", "sepia", "dark"], "system"],
    ["size", "readerSize", ["regular", "large", "largest"], "regular"],
    ["width", "readerWidth", ["regular", "narrow", "wide"], "regular"],
  ]) {
    const field = reader.querySelector("[data-reader-" + key + "]");
    const storageKey = "devonakins-editorial-reader-" + key;
    let value = fallback;
    try {
      const saved = localStorage.getItem(storageKey);
      if (choices.includes(saved)) value = saved;
    } catch {}
    field.value = value;
    reader.dataset[attribute] = value;
    function apply(value) {
      const next = choices.includes(value) ? value : fallback;
      field.value = next;
      reader.dataset[attribute] = next;
      try { localStorage.setItem(storageKey, next); } catch {}
    }
    field.addEventListener("change", () => apply(field.value));
    resetPreferences.push(() => apply(fallback));
  }
  reader.querySelector("[data-reader-reset]")?.addEventListener("click", () => {
    for (const reset of resetPreferences) reset();
  });
  nojs.hidden = true;
  controls.hidden = false;
  const parallel = reader.querySelector("[data-parallel-toggle]");
  if (parallel) {
    parallel.checked = reader.hasAttribute("data-parallel");
    parallel.closest("[data-parallel-control]").hidden = false;
    parallel.addEventListener("change", () => reader.toggleAttribute("data-parallel", parallel.checked));
  }

  // Measure scroll through the article body, not the footer or related links.
  // This is position only, never evidence that a visitor read the content.
  const outline = reader.querySelector(".reader-contents");
  const meterRegion = reader.querySelector("[data-reader-progress]");
  const meter = meterRegion?.querySelector("progress");
  if (outline && meter) {
    const sections = [...outline.querySelectorAll('a[href^="#"]')]
      .map(link => ({link, section: document.getElementById(link.getAttribute("href").slice(1))}))
      .filter(({section}) => section && reader.contains(section));
    if (sections.length) {
      header.dataset.articleProgress = "";
      meterRegion.hidden = false;
      updateArticleProgress = () => {
        const line = header.getBoundingClientRect().bottom + 17;
        const boxes = sections.map(({section}) => section.getBoundingClientRect());
        const first = boxes[0], last = boxes.at(-1);
        const span = last.bottom - first.top - Math.max(0, innerHeight - line);
        const fraction = first.top > line ? 0 : last.bottom <= innerHeight + 1 ? 1 : span > 0
          ? Math.min(1, Math.max(0, (line - first.top) / span)) : 1;
        progress.style.scale = `${fraction} 1`;
        const percent = Math.round(fraction * 100);
        if (meter.value !== percent) meter.value = percent;
        let current = boxes.findLastIndex(box => box.top <= line);
        // In the gap between two sections, prefer the next visible heading.
        if (current >= 0 && current + 1 < boxes.length && boxes[current].bottom <= line &&
            boxes[current + 1].top < innerHeight) current++;
        for (const [index, {link}] of sections.entries()) {
          if (index === current) {
            if (link.getAttribute("aria-current") !== "location") link.setAttribute("aria-current", "location");
          } else if (link.hasAttribute("aria-current")) link.removeAttribute("aria-current");
        }
      };
      new ResizeObserver(schedule).observe(reader);
      addEventListener("hashchange", schedule);
      addEventListener("pageshow", schedule);
      schedule();
    }
  }
}


const book = document.querySelector("[data-book]");
if (book) {
  const controls = book.querySelector("[data-book-controls]");
  controls.addEventListener("click", event => {
    const button = event.target.closest("[data-book-angle]");
    if (button) book.style.setProperty("--book-angle", button.dataset.bookAngle + "deg");
  });
  controls.hidden = false;
}
