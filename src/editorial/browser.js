const root = document.documentElement;
const appearance = document.querySelector(".appearance");
const select = appearance.querySelector("select");
appearance.hidden = false;
select.value = root.dataset.appearance || "system";
select.addEventListener("change", () => {
  if (select.value === "system") delete root.dataset.appearance;
  else root.dataset.appearance = select.value;
  try {
    localStorage.setItem("devonakins-editorial-appearance", select.value);
  } catch {
    // The choice still applies when storage is unavailable.
  }
});

const header = document.querySelector(".site-header");
const menu = header.querySelector(".mobile-menu");
const toggle = menu.querySelector("summary");
const mobile = matchMedia("(max-width: 970px)");
new ResizeObserver(() => root.style.setProperty("--nav-height", `${header.offsetHeight}px`)).observe(header);

function closeMenu(returnFocus = false) {
  menu.open = false;
  if (returnFocus) toggle.focus();
}
mobile.addEventListener("change", () => closeMenu());
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.open) closeMenu(true);
});
document.addEventListener("pointerdown", event => {
  if (menu.open && !menu.contains(event.target)) closeMenu(menu.contains(document.activeElement));
});
menu.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (!link) return;
  closeMenu();
  const target = link.hash && link.pathname === location.pathname && document.getElementById(link.hash.slice(1));
  if (target) {
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
});

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const wide = matchMedia("(min-width: 971px) and (pointer: fine)");
const depth = document.querySelector(".hero-depth");
const progress = header.querySelector(".progress");
const nativeProgress = CSS.supports("animation-timeline: scroll()");
let visible = false;
let frame = 0;
function draw() {
  frame = 0;
  if (!nativeProgress || reduced.matches) {
    const height = root.scrollHeight - innerHeight;
    progress.style.scale = `${height ? Math.min(1, Math.max(0, scrollY / height)) : 0} 1`;
  } else {
    progress.style.removeProperty("scale");
  }
  if (!depth) return;
  if (visible && wide.matches && !reduced.matches) depth.style.translate = `0 ${Math.min(28, scrollY * .055)}px`;
  else depth.style.removeProperty("translate");
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(draw);
}
if (depth) {
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(depth.parentElement);
}
for (const query of [wide, reduced]) query.addEventListener("change", schedule);
addEventListener("scroll", schedule, { passive: true });
addEventListener("resize", schedule, { passive: true });
schedule();

// Local search indexes only the explicitly rendered public directory.
const directory = document.querySelector("[data-search-directory]");
if (directory) {
  const controls = directory.querySelector("[data-search-controls]");
  const input = directory.querySelector("#site-query");
  const count = directory.querySelector("[data-search-count]");
  const empty = directory.querySelector("[data-search-empty]");
  const normalize = value => value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
  const entries = [...directory.querySelectorAll("[data-search-entry]")].map(element => ({
    element, searchable: normalize(element.textContent),
  }));
  function filter() {
    const terms = normalize(input.value.slice(0, 120)).trim().split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const {element, searchable} of entries) {
      const match = terms.every(term => searchable.includes(term));
      element.hidden = !match;
      if (match) matches++;
    }
    empty.hidden = matches !== 0;
    count.textContent = matches + (matches === 1 ? " matching page" : " matching pages");
  }
  input.addEventListener("input", filter);
  input.addEventListener("search", filter);
  controls.hidden = false;
  filter();
}

// Reading settings are separate from the website's global appearance.
// Only enumerated preferences persist; private content and queries do not.
const reader = document.querySelector("[data-reader]");
if (reader) {
  const controls = reader.querySelector("[data-reader-controls]");
  const nojs = reader.querySelector("[data-reader-nojs]");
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
    field.addEventListener("change", () => {
      const next = choices.includes(field.value) ? field.value : fallback;
      reader.dataset[attribute] = next;
      try { localStorage.setItem(storageKey, next); } catch {}
    });
  }
  nojs.hidden = true;
  controls.hidden = false;
}
