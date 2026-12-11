import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { renderEditorialPage } from "../src/editorial/pages.mjs";

const source = readFileSync(new URL("../src/editorial/browser.js", import.meta.url), "utf8");
const readerCode = source.slice(source.indexOf("// Reading settings are separate"), source.indexOf("const book ="));
function fixture(denied = false) {
  const data = new Map([["devonakins-editorial-reader-paper", "sepia"]]);
  const fields = Object.fromEntries(["paper", "size", "width"].map(key => [key, {value: "", addEventListener(_, fn) { this.change = fn; }}]));
  const reset = {addEventListener(_, fn) { this.click = fn; }};
  const meter = {value: 0};
  const region = {hidden: true, querySelector: () => meter};
  const links = ["first", "last"].map(id => ({id, current: null,
    getAttribute(key) { return key === "href" ? "#" + id : this.current; },
    setAttribute(_, value) { this.current = value; },
    hasAttribute() { return this.current !== null; }, removeAttribute() { this.current = null; }}));
  const sections = [{top: 300, bottom: 800}, {top: 840, bottom: 1500}];
  const elements = sections.map(box => ({getBoundingClientRect: () => box}));
  const reader = {dataset: {}, contains: el => elements.includes(el), querySelector(selector) {
    return ({"[data-reader-controls]": {}, "[data-reader-nojs]": {},
      "[data-reader-reset]": reset, "[data-reader-progress]": region,
      ".reader-contents": {querySelectorAll: () => links},
      ...Object.fromEntries(Object.entries(fields).map(([key, field]) => [`[data-reader-${key}]`, field]))})[selector] ?? null;
  }};
  const header = {dataset: {}, getBoundingClientRect: () => ({bottom: 70})};
  const progress = {style: {}};
  const context = {document: {querySelector: () => reader, getElementById: id => elements[links.findIndex(link => link.id === id)]},
    header, progress, innerHeight: 700, schedule() {}, addEventListener() {}, ResizeObserver: class {observe() {}},
    localStorage: {getItem(key) { if (denied) throw Error("denied"); return data.get(key); },
      setItem(key, value) { if (denied) throw Error("denied"); data.set(key, value); }}, updateArticleProgress: null};
  runInNewContext(readerCode, context);
  return {data, fields, reset, meter, region, sections, links, reader, header, progress, update: context.updateArticleProgress};
}

test("article progress is bounded by the actual sections and tracks the active location through gaps", () => {
  const {meter, region, sections, links, header, progress, update} = fixture();
  assert.equal(region.hidden, false);
  assert.equal(header.dataset.articleProgress, "");
  update(); assert.equal(meter.value, 0); assert.deepEqual(links.map(link => link.current), [null, null]);
  sections[0].top = 40; sections[0].bottom = 500; sections[1].top = 540; sections[1].bottom = 1200;
  update(); assert.ok(meter.value > 0 && meter.value < 100); assert.equal(links[0].current, "location");
  sections[0].top = -500; sections[0].bottom = 65; sections[1].top = 100; sections[1].bottom = 700.1;
  update(); assert.equal(meter.value, 100); assert.equal(progress.style.scale, "1 1");
  assert.deepEqual(links.map(link => link.current), [null, "location"]);
  sections[0].top = 300; sections[0].bottom = 800; sections[1].top = 840; sections[1].bottom = 1500;
  update(); assert.equal(meter.value, 0); assert.deepEqual(links.map(link => link.current), [null, null]);
});

test("reader reset restores all preferences even when storage is unavailable", () => {
  for (const denied of [false, true]) {
    const {data, fields, reset, reader} = fixture(denied);
    assert.equal(fields.paper.value, denied ? "system" : "sepia");
    for (const [key, value] of [["paper", "dark"], ["size", "largest"], ["width", "wide"]]) {
      fields[key].value = value; fields[key].change();
    }
    reset.click();
    assert.equal(fields.paper.value, "system"); assert.equal(fields.size.value, "regular"); assert.equal(fields.width.value, "regular");
    assert.deepEqual(reader.dataset, {readerPaper: "system", readerSize: "regular", readerWidth: "regular"});
    if (!denied) assert.deepEqual([...data.values()], ["system", "regular", "regular"]);
  }
});

test("native article anchors and hidden enhancement controls remain in server-rendered markup", () => {
  const html = renderEditorialPage("/research/cryptographic-migration/");
  assert.match(html, /data-reader-progress hidden/);
  assert.match(html, /<label id="article-progress-label" for="article-progress">Article scroll progress<\/label>/);
  assert.match(html, /<progress id="article-progress" aria-labelledby="article-progress-label" max="100" value="0">/);
  assert.match(html, /id="reader-contents" tabindex="-1"/);
  assert.match(html, /href="#reader-contents">Back to contents/);
  for (const id of ["security-lifetime", "primitives", "reproduce", "references"]) {
    assert.ok(html.includes(`href="#${id}"`)); assert.ok(html.includes(`id="${id}" tabindex="-1"`));
  }
  assert.doesNotMatch(renderEditorialPage("/research/"), /data-reader-progress/);
});
