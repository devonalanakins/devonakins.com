const root = document.documentElement;
const appearance = document.querySelector(".appearance");
const select = appearance.querySelector("select");
const appearanceKey = "devonakins-editorial-appearance";

appearance.hidden = false;
select.value = root.dataset.appearance || "system";
select.addEventListener("change", () => {
  if (select.value === "system") delete root.dataset.appearance;
  else root.dataset.appearance = select.value;
  try {
    localStorage.setItem(appearanceKey, select.value);
  } catch {
    // Apply the visitor's choice even when persistence is unavailable.
  }
});

const header = document.querySelector(".site-header");
const menu = header.querySelector(".mobile-menu");
const toggle = menu.querySelector("summary");
const mobile = matchMedia("(max-width: 970px)");
const headerSize = new ResizeObserver(() => {
  root.style.setProperty("--nav-height", `${header.offsetHeight}px`);
});
headerSize.observe(header);

function closeMenu(returnFocus = false) {
  menu.open = false;
  if (returnFocus) toggle.focus();
}
mobile.addEventListener("change", () => closeMenu());
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.open) closeMenu(true);
});
document.addEventListener("pointerdown", (event) => {
  if (menu.open && !menu.contains(event.target))
    closeMenu(menu.contains(document.activeElement));
});
menu.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;
  closeMenu();
  const target =
    link.hash &&
    link.pathname === location.pathname &&
    document.getElementById(link.hash.slice(1));
  if (target) {
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
});

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const wideMotion = matchMedia("(min-width: 971px) and (pointer: fine)");
const scenes = [...document.querySelectorAll("[data-depth]")];
const activeScenes = new Set();
const journal = [...document.querySelectorAll(".journal-section")];
const journalLinks = [...header.querySelectorAll('.main-nav a[href^="#"]')];
const progress = document.querySelector(".progress");
const nativeProgress = CSS.supports("animation-timeline: scroll()");
let currentSection;
let frame = 0;

function drawScroll() {
  frame = 0;
  if (!nativeProgress || reducedMotion.matches) {
    const range = root.scrollHeight - innerHeight;
    progress.style.scale = `${range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0} 1`;
  } else if (progress.style.scale) {
    progress.style.removeProperty("scale");
  }
  if (journal.length) {
    const current = journal.findLast(
      (section) => section.getBoundingClientRect().top < innerHeight * 0.4,
    );
    if (current !== currentSection) {
      for (const link of journalLinks) {
        if (link.hash.slice(1) === current?.id)
          link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
      currentSection = current;
    }
  }
  if (reducedMotion.matches || !wideMotion.matches) return;
  for (const layer of activeScenes) {
    const bounds = layer.parentElement.getBoundingClientRect();
    const offset =
      (innerHeight / 2 - bounds.top - bounds.height / 2) *
      Number(layer.dataset.depth);
    layer.style.translate = `0 ${Math.max(-27, Math.min(27, offset))}px`;
  }
}

function requestDraw() {
  if (!frame) frame = requestAnimationFrame(drawScroll);
}
addEventListener("scroll", requestDraw, { passive: true });
addEventListener("resize", requestDraw, { passive: true });

const inView = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) activeScenes.add(target);
    else activeScenes.delete(target);
  }
  requestDraw();
});

function configureDepth() {
  inView.disconnect();
  activeScenes.clear();
  for (const scene of scenes) {
    scene.style.removeProperty("translate");
    if (!reducedMotion.matches && wideMotion.matches) inView.observe(scene);
  }
  requestDraw();
}
reducedMotion.addEventListener("change", configureDepth);
wideMotion.addEventListener("change", configureDepth);
configureDepth();

const reveal = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      if (!reducedMotion.matches && !target.contains(document.activeElement))
        target.classList.add("reveal-in");
    }
  },
  { threshold: 0.08 },
);

for (const target of document.querySelectorAll("[data-reveal]"))
  reveal.observe(target);
