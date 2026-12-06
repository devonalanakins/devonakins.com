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
