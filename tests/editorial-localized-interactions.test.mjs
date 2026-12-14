import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { latticeModel, latticeStudy } from "../src/editorial/studies.mjs";
import { editionSource } from "../src/editorial/editions.mjs";

const withoutImports = code => code.replace(/^import[^\n]*\n/gm, "");
const browser = withoutImports(await readFile(new URL("../src/editorial/browser.js", import.meta.url), "utf8"));
const interactive = withoutImports(await readFile(new URL("../src/editorial/interactive.js", import.meta.url), "utf8"));

// Minimal DOM/event boundary; the production enhancement scripts run unchanged.
// These tests exercise state transitions, not the spelling of implementation code.
class Element {
  constructor(text = "") {
    this.textContent = text;
    this.hidden = false;
    this.dataset = {};
    this.style = { setProperty() {}, removeProperty() {} };
    this.attributes = new Map();
    this.queries = new Map();
    this.lists = new Map();
    this.listeners = new Map();
    const classes = new Set();
    this.classList = {
      contains: name => classes.has(name),
      toggle: (name, enabled) => enabled ? classes.add(name) : classes.delete(name),
    };
  }
  querySelector(selector) { return this.queries.get(selector) ?? null; }
  querySelectorAll(selector) { return this.lists.get(selector) ?? []; }
  addEventListener(type, listener) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
  }
  fire(type, detail = {}) {
    const event = {target:this, defaultPrevented:false, preventDefault() { this.defaultPrevented = true; }, ...detail};
    for (const listener of this.listeners.get(type) ?? []) listener(event);
    return event;
  }
  dispatchEvent(event) { this.fire(event.type, {detail: event.detail}); }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  hasAttribute(name) { return this.attributes.has(name); }
  toggleAttribute(name, enabled) { if (enabled) this.setAttribute(name, ""); else this.attributes.delete(name); }
  closest(selector) { return this.querySelector(selector); }
  contains(element) { return this === element || [...this.queries.values()].some(child => child.contains(element)); }
  focus() { this.focused = true; }
  replaceChildren(...children) { this.children = children; }
  animate() { this.animations = (this.animations ?? 0) + 1; return {cancel() {}}; }
}

function browserFixture({locale = "en", directory = false, ranked = false, paired = false,
  languageSwitch = false, languageDirectory = false, storageDenied = true, savedAppearance = null, href = "https://devonakins.com/"} = {}) {
  const document = new Element();
  const window = new Element();
  const location = new URL(href);
  const root = new Element();
  root.lang = locale;
  document.documentElement = root;
  document.getElementById = id => ["primitive-roles", "security-lifetime"].includes(id) ? new Element() : null;
  const add = (parent, selector, value = new Element()) => (parent.queries.set(selector, value), value);
  const appearance = add(document, ".appearance");
  const appearanceSelect = add(appearance, "select");
  if (savedAppearance === "light" || savedAppearance === "dark") root.dataset.appearance = savedAppearance;
  const header = add(document, ".site-header");
  let languageLink, originalLink;
  if (languageSwitch) {
    languageLink = add(header, "[data-language-switch]");
    languageLink.href = "https://devonakins.com/editions/ja/languages/?from=%2Fresearch%2Fcryptographic-migration%2F";
  }
  if (languageDirectory) {
    originalLink = add(document, "[data-language-original]");
    originalLink.href = "https://devonakins.com/";
    document.lists.set("[data-language-path]", ["/", "/research/cryptographic-migration/"].map(path => {
      const link = new Element();
      link.setAttribute("href", path);
      link.href = "https://devonakins.com" + path;
      return link;
    }));
  }
  const picker = add(header, ".header-appearance");
  const quickSelect = add(picker, "select");
  const pickerToggle = add(picker, "summary");
  const menu = add(header, ".mobile-menu");
  const menuToggle = add(menu, "summary");
  const storage = new Map(savedAppearance === null ? [] : [["devonakins-editorial-appearance", savedAppearance]]);
  add(header, ".progress");
  const depth = add(document, ".hero-depth");
  const orbit = add(depth, ".hero-lattice");
  const motion = add(document, "[data-hero-motion]");
  const play = add(motion, "[data-hero-play]", new Element("轨道动画：播放"));
  const stop = add(motion, "[data-hero-stop]", new Element("轨道动画：停止"));
  stop.hidden = true;
  const reduced = new Element();
  reduced.matches = false;
  let search;
  if (directory) {
    const panel = new Element();
    document.lists.set("[data-search-directory]", [panel]);
    add(panel, "[data-search-controls]");
    const input = add(panel, "[data-search-query]");
    input.value = "";
    const count = add(panel, "[data-search-count]", new Element("النتائج:"));
    const total = add(count, "[data-search-total]");
    const empty = add(panel, "[data-search-empty]");
    const clear = add(panel, "[data-search-clear]");
    const entries = ranked ? [
      ["Portfolio", "engineering and writing", "site"],
      ["Engineering evidence", "public software", "work"],
      ["Engineering", "public software", "work"],
      ["Résumé", "career and engineering", "work"],
      ["日本語", "Japanese reading", "writing"],
    ].map(([title, description, category]) => {
      const element = new Element(title + " " + description);
      element.dataset.category = category;
      add(element, "h3", new Element(title));
      add(element, "a", new Element(title));
      return element;
    }) : [new Element("بحث التشفير"), new Element("كتب وكتابة")];
    const resultList = ranked ? add(panel, "[data-search-results]") : null;
    if (resultList) resultList.children = [...entries];
    const category = ranked ? add(panel, "[data-search-category]") : null;
    if (category) category.value = "";
    const emptyReset = ranked ? add(panel, "[data-search-empty-reset]") : null;
    panel.lists.set("[data-search-entry]", entries);
    search = {input, count, total, empty, clear, entries, resultList, category, emptyReset};
  }
  let reader, parallel;
  if (paired) {
    reader = add(document, "[data-reader]");
    reader.setAttribute("data-parallel", "");
    add(reader, "[data-reader-controls]");
    add(reader, "[data-reader-nojs]");
    for (const key of ["paper", "size", "width"]) add(reader, "[data-reader-" + key + "]");
    parallel = add(reader, "[data-parallel-toggle]");
    parallel.checked = false;
    add(parallel, "[data-parallel-control]");
  }
  let observeHero;
  runInNewContext(browser, {
    document, Intl, URL,
    reduced, matchMedia: query => query.includes("prefers-reduced-motion") ? reduced : Object.assign(new Element(), {matches:false}),
    ResizeObserver: class { observe() {} }, IntersectionObserver: class { constructor(callback) { observeHero = callback; } observe() {} },
    CSS: {supports:() => false}, requestAnimationFrame: () => 1,
    addEventListener: (type, listener) => window.addEventListener(type, listener),
    localStorage: {getItem(key) { if (storageDenied) throw new Error("Storage denied"); return storage.get(key) ?? null; },
      setItem(key, value) { if (storageDenied) throw new Error("Storage denied"); storage.set(key, value); }},
    location,
  });
  return {document, window, location, motion, play, stop, orbit, reduced, depth, setHeroVisibility: isIntersecting => observeHero([{isIntersecting}]), search, reader, parallel, languageLink, originalLink, root, appearanceSelect, picker, quickSelect, pickerToggle, menu, menuToggle, storage};
}

test("header and footer appearance controls share validated preferences, including restored pages and other tabs", () => {
  const {root, appearanceSelect, quickSelect, window, storage} = browserFixture({storageDenied:false, savedAppearance:"dark"});
  const key = "devonakins-editorial-appearance";
  assert.equal(quickSelect.value, "dark");
  assert.equal(appearanceSelect.value, "dark");
  quickSelect.value = "light";
  quickSelect.fire("change");
  assert.equal(root.dataset.appearance, "light");
  assert.equal(appearanceSelect.value, "light");
  assert.equal(storage.get(key), "light");
  appearanceSelect.value = "system";
  appearanceSelect.fire("change");
  assert.equal(root.dataset.appearance, undefined);
  assert.equal(quickSelect.value, "system");
  storage.set(key, "dark");
  window.fire("storage", {key:"unrelated"});
  assert.equal(quickSelect.value, "system");
  window.fire("storage", {key});
  assert.equal(quickSelect.value, "dark");
  storage.set(key, "invalid");
  window.fire("pageshow", {persisted:true});
  assert.equal(root.dataset.appearance, undefined);
  assert.equal(appearanceSelect.value, "system");
  assert.equal(quickSelect.value, "system");
  storage.set(key, "light");
  window.fire("storage", {key:null});
  assert.equal(quickSelect.value, "light");
});

test("appearance stays usable when browser storage is denied", () => {
  const {root, quickSelect, appearanceSelect, window} = browserFixture();
  quickSelect.value = "dark";
  quickSelect.fire("change");
  window.fire("pageshow", {persisted:true});
  assert.equal(root.dataset.appearance, "dark");
  assert.equal(appearanceSelect.value, "dark");
});

test("header disclosures close each other and restore focus on Escape", () => {
  const {document, picker, pickerToggle, quickSelect, menu, menuToggle} = browserFixture();
  menu.open = true;
  menu.fire("toggle");
  picker.open = true;
  picker.fire("toggle");
  assert.equal(menu.open, false);
  document.activeElement = quickSelect;
  assert.equal(document.fire("keydown", {key:"Escape"}).defaultPrevented, true);
  assert.equal(picker.open, false);
  assert.equal(pickerToggle.focused, true);
  menu.open = true;
  document.activeElement = menuToggle;
  document.fire("pointerdown", {target:new Element()});
  assert.equal(menu.open, false);
  assert.equal(menuToggle.focused, true);
  picker.open = true;
  document.fire("focusin", {target:new Element()});
  assert.equal(picker.open, false);
});

test("motion autoplays, suspends offscreen, honors manual stop and retains reviewed CJK labels", () => {
  const {document, motion, play, stop, depth, reduced, setHeroVisibility} = browserFixture({locale:"zh-Hans"});
  assert.equal(motion.getAttribute("aria-pressed"), "true");
  assert.equal(play.hidden, true);
  assert.equal(stop.hidden, false);
  assert.equal(depth.classList.contains("orbit-suspended"), true);
  setHeroVisibility(true);
  assert.equal(depth.classList.contains("orbit-suspended"), false);
  setHeroVisibility(false);
  assert.equal(depth.classList.contains("orbit-suspended"), true);
  setHeroVisibility(true);
  document.hidden = true;
  document.fire("visibilitychange");
  assert.equal(depth.classList.contains("orbit-suspended"), true);
  document.hidden = false;
  document.fire("visibilitychange");
  assert.equal(depth.classList.contains("orbit-suspended"), false);
  motion.fire("click");
  assert.equal(motion.getAttribute("aria-pressed"), "false");
  assert.equal(play.hidden, false);
  assert.equal(stop.hidden, true);
  setHeroVisibility(false);
  setHeroVisibility(true);
  assert.equal(depth.classList.contains("orbit-playing"), false);
  reduced.matches = true;
  reduced.fire("change");
  assert.equal(motion.getAttribute("aria-pressed"), "false");
  reduced.matches = false;
  reduced.fire("change");
  assert.equal(motion.getAttribute("aria-pressed"), "false");
  motion.fire("click");
  assert.equal(motion.getAttribute("aria-pressed"), "true");
  reduced.matches = true;
  reduced.fire("change");
  assert.equal(depth.classList.contains("orbit-playing"), true);
  assert.equal(motion.getAttribute("aria-pressed"), "true");
  assert.equal(play.textContent, "轨道动画：播放");
  assert.equal(stop.textContent, "轨道动画：停止");
});

test("local Arabic search changes only the localized number and preserves reviewed labels", () => {
  const {search} = browserFixture({locale:"ar", directory:true});
  assert.equal(search.total.textContent, "٢");
  search.input.value = "التشفير";
  search.input.fire("input");
  assert.equal(search.total.textContent, "١");
  assert.deepEqual(search.entries.map(entry => entry.hidden), [false, true]);
  search.input.value = "不存在";
  search.input.fire("input");
  assert.equal(search.total.textContent, "٠");
  assert.equal(search.empty.hidden, false);
  search.clear.fire("click");
  assert.equal(search.total.textContent, "٢");
  assert.equal(search.input.focused, true);
  assert.equal(search.count.textContent, "النتائج:");
});

test("site search ranks title matches in DOM order, supports keyboard focus and restores curated order", () => {
  const {search, window} = browserFixture({directory:true, ranked:true});
  const {input, entries, resultList, category, total, empty, emptyReset} = search;
  const visible = () => Array.from(resultList.children).filter(entry => !entry.hidden).map(entry => entry.querySelector("h3").textContent);
  assert.deepEqual(Array.from(resultList.children), entries);
  input.value = "  ENGINEERING  ";
  input.fire("input");
  assert.deepEqual(visible(), ["Engineering", "Engineering evidence", "Portfolio", "Résumé"]);
  assert.equal(total.textContent, "4");
  assert.equal(input.fire("keydown", {key:"Enter"}).defaultPrevented, true);
  assert.equal(entries[2].querySelector("a").focused, true);
  category.value = "site";
  category.fire("change");
  assert.deepEqual(visible(), ["Portfolio"]);
  input.value = "resume";
  input.fire("input");
  assert.equal(empty.hidden, false);
  assert.equal(input.fire("keydown", {key:"Enter"}).defaultPrevented, false);
  emptyReset.fire("click");
  assert.equal(input.focused, true);
  assert.equal(category.value, "");
  assert.deepEqual(Array.from(resultList.children), entries);
  input.value = "resume";
  window.fire("pageshow");
  assert.deepEqual(visible(), ["Résumé"]);
  assert.equal(total.textContent, "1");
});

test("site search waits for IME composition and never treats confirmation as navigation", () => {
  const {search} = browserFixture({directory:true, ranked:true});
  const {input, total, entries} = search;
  input.value = "engineering";
  input.fire("input");
  input.fire("compositionstart");
  input.value = "日";
  input.fire("input", {isComposing:true});
  input.fire("search");
  assert.equal(total.textContent, "4");
  assert.equal(input.fire("keydown", {key:"Enter"}).defaultPrevented, false);
  input.value = "日本語";
  input.fire("compositionend");
  assert.equal(total.textContent, "1");
  assert.equal(input.fire("keydown", {key:"Enter", keyCode:229}).defaultPrevented, false);
  assert.equal(input.fire("keydown", {key:"Enter", isComposing:true}).defaultPrevented, false);
  assert.equal(input.fire("keydown", {key:"Enter"}).defaultPrevented, true);
  assert.equal(entries[4].querySelector("a").focused, true);
});

test("the bilingual checkbox preserves the initial no-script paired reading mode", () => {
  const {reader, parallel} = browserFixture({paired:true});
  assert.equal(parallel.checked, true);
  parallel.checked = false;
  parallel.fire("change");
  assert.equal(reader.hasAttribute("data-parallel"), false);
  parallel.checked = true;
  parallel.fire("change");
  assert.equal(reader.hasAttribute("data-parallel"), true);
});

test("a localized language chooser preserves the article anchor and returns to the allowlisted English original", () => {
  const {languageLink, window, location} = browserFixture({locale:"ja", languageSwitch:true,
    href:"https://devonakins.com/editions/ja/research/cryptographic-migration/#primitive-roles"});
  const destination = new URL(languageLink.href);
  assert.equal(destination.pathname, "/editions/ja/languages/");
  assert.equal(destination.searchParams.get("from"), "/research/cryptographic-migration/");
  assert.equal(destination.searchParams.get("anchor"), "primitive-roles");
  const {originalLink} = browserFixture({locale:"ja", languageDirectory:true, href:destination.href});
  assert.equal(originalLink.href, "https://devonakins.com/research/cryptographic-migration/#primitive-roles");

  // Native article-contents links change the fragment after enhancement starts.
  location.hash = "#security-lifetime";
  window.fire("hashchange");
  assert.equal(new URL(languageLink.href).searchParams.get("anchor"), "security-lifetime");
  location.hash = "#missing-section";
  window.fire("hashchange");
  assert.equal(new URL(languageLink.href).searchParams.has("anchor"), false);
  location.hash = "#primitive-roles";
  window.fire("hashchange");
  assert.equal(new URL(languageLink.href).searchParams.get("anchor"), "primitive-roles");
  location.hash = "";
  window.fire("hashchange");
  const cleared = new URL(languageLink.href);
  assert.equal(cleared.searchParams.has("anchor"), false);
  assert.equal(cleared.pathname, "/editions/ja/languages/");
  assert.equal(cleared.searchParams.get("from"), "/research/cryptographic-migration/");

  const unknown = browserFixture({locale:"ja", languageSwitch:true,
    href:"https://devonakins.com/editions/ja/research/cryptographic-migration/#missing-section"});
  assert.equal(new URL(unknown.languageLink.href).searchParams.has("anchor"), false);
  const external = browserFixture({locale:"ja", languageDirectory:true,
    href:"https://devonakins.com/editions/ja/languages/?from=https%3A%2F%2Fexample.test%2F&anchor=primitive-roles"});
  assert.equal(external.originalLink.href, "https://devonakins.com/");
});

function latticeFixture(values = new Map([[2,"面积十"], [3,"面积九"], [4,"面积八"], [5,"面积七"]])) {
  const document = new Element();
  const controls = new Element();
  controls.hidden = true;
  const slider = new Element();
  slider.valueAsNumber = 2;
  controls.queries.set("input", slider);
  const reading = new Element(values.get(2));
  const cell = new Element();
  const points = new Element();
  for (const [selector, value] of [["[data-lattice-controls]",controls], ["[data-lattice-reading]",reading], ["[data-lattice-cell]",cell], ["[data-lattice-points]",points]]) document.queries.set(selector, value);
  document.lists.set("[data-lattice-vector]", [new Element(), new Element()]);
  document.lists.set("[data-lattice-outcome]", [...values].map(([b,text]) => Object.assign(new Element(text), {dataset:{latticeOutcome:String(b)}})));
  document.createElementNS = () => new Element();
  runInNewContext(interactive, {document, latticeModel, CustomEvent, animateFeedback() {}, reducedMotion: Object.assign(new Element(), {matches:true})});
  return {controls, slider, reading, cell, points};
}

test("each finite lattice state announces its reviewed translation and leaves invalid input unchanged", () => {
  const {controls, slider, reading, cell, points} = latticeFixture();
  assert.equal(controls.hidden, false);
  for (const [value, text] of [[3,"面积九"], [5,"面积七"], [4,"面积八"], [2,"面积十"]]) {
    slider.valueAsNumber = value;
    slider.fire("input");
    assert.equal(reading.textContent, text);
    assert.equal(slider.getAttribute("aria-valuetext"), text);
  }
  assert.equal(cell.getAttribute("points"), "280,182 364,161 406,98 322,119");
  assert.equal(points.animations ?? 0, 0);
  slider.valueAsNumber = 6;
  slider.fire("input");
  assert.equal(reading.textContent, "面积十");
  assert.equal(latticeFixture(new Map([[2,"面积十"]])).controls.hidden, true);
});

test("lattice translation source covers all announced states while the static initial result remains visible", () => {
  const markup = latticeStudy();
  assert.match(markup, /role="status" data-lattice-reading>Basis vectors \(4, 1\) and \(2, 3\)\. Cell area 10 square units\.<\/p>/);
  assert.match(markup, /<div data-lattice-outcomes hidden>/);
  const source = editionSource(markup);
  for (const [b, area] of [[2,10], [3,9], [4,8], [5,7]]) {
    assert.ok(source.units.some(unit => unit.text === `Basis vectors (4, 1) and (${b}, 3). Cell area ${area} square units.`));
  }
});
