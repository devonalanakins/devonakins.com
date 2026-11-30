const storageKey = "devonakins.snowfall.v1";
const snow = document.querySelector<HTMLElement>("[data-florida-snow]");
const button = document.querySelector<HTMLButtonElement>("[data-florida-snow-toggle]");

function readSnowPreference() {
  try {
    return localStorage.getItem(storageKey) !== "off";
  } catch {
    return true;
  }
}

function makeFlakes(layer: HTMLElement) {
  const flakes = document.createDocumentFragment();
  for (let index = 0; index < 28; index++) {
    const flake = document.createElement("i");
    flake.style.setProperty("--x", (3 + (index * 37) % 94) + "%");
    flake.style.setProperty("--size", (2 + index % 4) + "px");
    flake.style.setProperty("--fall", (10 + (index * 7) % 12) + "s");
    flake.style.setProperty("--delay", -(1 + (index * 53) % 170 / 10) + "s");
    flake.style.setProperty("--drift", ((index % 7) - 3) * 14 + "px");
    flakes.append(flake);
  }
  layer.append(flakes);
}

if (snow && button) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let enabled = readSnowPreference();

  const sync = () => {
    const active = enabled && !reducedMotion.matches;
    if (active && !snow.childElementCount) makeFlakes(snow);
    snow.hidden = !active;
    button.setAttribute("aria-pressed", String(active));
    button.disabled = reducedMotion.matches;
    button.title = reducedMotion.matches ? "Snowfall is paused by your reduced-motion setting" : "";
  };
  const syncVisibility = () => snow.toggleAttribute("data-inactive", document.hidden);
  button.hidden = false;
  button.addEventListener("click", () => {
    enabled = !enabled;
    try {
      if (enabled) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, "off");
    } catch {
      // The control still works on this page when storage is blocked.
    }
    sync();
  });
  if (typeof reducedMotion.addEventListener === "function") reducedMotion.addEventListener("change", sync);
  else reducedMotion.addListener(sync);
  document.addEventListener("visibilitychange", syncVisibility);
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) {
      enabled = readSnowPreference();
      sync();
    }
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) enabled = readSnowPreference();
    syncVisibility();
    sync();
  });
  syncVisibility();
  sync();
}
