"""Exercise the actual editorial Worker pages and preserve reproducible browser evidence."""
import argparse
from itertools import product
import json
from hashlib import sha256
import os
from pathlib import Path
import signal
import subprocess
from urllib.parse import urlsplit
from xml.etree import ElementTree

from playwright.sync_api import expect, sync_playwright
from editorial_localization_browser import run_localization
from editorial_spatial_browser import run_spatial

ROOT = Path(__file__).resolve().parents[1]
AXE = ROOT / "node_modules/axe-core/axe.min.js"
NOTE = "/research/cryptographic-migration/"
READER_OPTIONS = (
    ("Paper", "paper", ("system", "light", "sepia", "dark")),
    ("Text size", "size", ("regular", "large", "largest")),
    ("Reading width", "width", ("regular", "narrow", "wide")),
)
PAGES = {"home": "/", "engineering": "/engineering/", "resume": "/resume/", "about": "/about/", "research": "/research/"}
WIDTHS = {320: 680, 360: 800, 375: 812, 390: 844, 430: 932, 640: 850, 768: 1024,
          820: 1180, 844: 390, 1024: 768, 1280: 900, 1440: 970, 1920: 1080, 2560: 1440}


def inspect_page(page, origin, path, width, *, status=200):
    response = page.goto(origin + path, wait_until="load")
    assert response and response.status == status, (path, width, response.status)
    expect(page.locator("main h1")).to_be_visible()
    expect(page.locator("main h1")).to_have_count(1)
    page.evaluate("document.fonts.ready")
    measured = page.evaluate("""() => ({
      actual: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
      font: [...document.fonts].some(face => face.family.includes("Source Serif 4") && face.status === "loaded"),
      anchors: [...document.querySelectorAll('a[href^="#"]')].every(a =>
        document.getElementById(a.hash.slice(1))),
      footerBrandLines: (() => {
        const range = document.createRange();
        range.selectNodeContents(document.querySelector(".footer-inner > .brand"));
        return new Set([...range.getClientRects()].map(rect => rect.top)).size;
      })()
    })""")
    assert measured["actual"] <= measured["viewport"] + 1, (path, width, measured)
    assert measured["font"] and measured["anchors"], (path, measured)
    assert measured["footerBrandLines"] == 1, (path, width, measured)
    if path == "/":
        # The redesigned shared shell must render native-style headings and
        # actual rounded, distinct surfaces, not merely declare design tokens.
        cards = page.locator(".directions article")
        expect(cards).to_have_count(4)
        for card in cards.all():
            assert card.evaluate("el => parseFloat(getComputedStyle(el).borderTopLeftRadius) >= 20")
            assert card.evaluate("el => getComputedStyle(el).borderTopWidth === '1px'")
        assert page.locator(".hero h1").evaluate("el => getComputedStyle(el).fontFamily.includes('Source Serif 4')")
        portrait = page.locator(".hero-portrait img")
        expect(portrait).to_have_count(1)
        expect(portrait).to_be_visible()
        portrait.evaluate("image => image.decode()")
        assert portrait.evaluate("image => image.naturalWidth > 0 && image.naturalHeight > 0")
        image_box = portrait.bounding_box()
        intro_box = page.locator(".hero-intro").bounding_box()
        assert image_box and intro_box, (path, width)
        assert image_box["x"] >= 0 and image_box["x"] + image_box["width"] <= width + 1, (width, image_box)
        separate_rows = (image_box["y"] >= intro_box["y"] + intro_box["height"] - 1 or
                         image_box["y"] + image_box["height"] <= intro_box["y"] + 1)
        separate_columns = (image_box["x"] >= intro_box["x"] + intro_box["width"] - 1 or
                            image_box["x"] + image_box["width"] <= intro_box["x"] + 1)
        assert separate_rows or separate_columns, (width, image_box, intro_box)
    return response


def inspect_media(page):
    images = page.locator("main img:visible")
    for image in images.all():
        image.scroll_into_view_if_needed()
        image.evaluate("image => image.decode()")
    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")


def axe(page):
    issues = page.evaluate("""async () => (await axe.run({
      runOnly: {type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}
    })).violations.map(v => ({id:v.id, nodes:v.nodes.map(n=>n.target)}))""")
    assert not issues, (page.url, page.viewport_size, issues)


def reader_combinations(context, origin, *, storage_denied=False):
    page = context.new_page()
    if storage_denied:
        page.add_init_script("""Object.defineProperty(window, "localStorage", {
          get() { throw new DOMException("Unavailable", "SecurityError"); }
        });""")
    page.goto(origin + NOTE)
    summary = page.get_by_text("Reading preferences", exact=True)
    summary.focus()
    page.keyboard.press("Enter")
    reader = page.locator("[data-reader]")
    fields = [page.get_by_label(label, exact=True) for label, _, _ in READER_OPTIONS]
    for field in fields:
        page.keyboard.press("Tab")
        expect(field).to_be_focused()
    for combination in product(*(choices for _, _, choices in READER_OPTIONS)):
        for field, value in zip(fields, combination):
            field.select_option(value)
        for (_, key, _), value in zip(READER_OPTIONS, combination):
            expect(reader).to_have_attribute(f"data-reader-{key}", value)
    appearance = page.get_by_role("combobox", name="Appearance", exact=True)
    appearance.select_option("light")
    expect(reader).to_have_attribute("data-reader-paper", "dark")
    page.reload()
    for _, key, options in READER_OPTIONS:
        expected = options[0] if storage_denied else options[-1]
        expect(reader).to_have_attribute(f"data-reader-{key}", expected)
    page.close()


def visitor_journey(context, origin):
    page = context.new_page()
    page.goto(origin + "/")
    page.keyboard.press("Tab")
    expect(page.get_by_role("link", name="Skip to content")).to_be_focused()
    page.keyboard.press("Enter")
    expect(page.locator("main")).to_be_focused()
    menu = page.locator(".mobile-menu summary")
    disclosure = page.locator(".mobile-menu")
    menu.focus()
    page.keyboard.press("Enter")
    expect(disclosure).to_have_js_property("open", True)
    page.keyboard.press("Tab")
    expect(page.get_by_role("navigation", name="Main navigation").get_by_text("Research")).to_be_focused()
    page.keyboard.press("Escape")
    expect(menu).to_be_focused()
    expect(disclosure).to_have_js_property("open", False)
    menu.click()
    page.get_by_role("navigation", name="Main navigation").get_by_role("link", name="Research", exact=True).click()
    expect(page).to_have_url(origin + "/research/")
    expect(page.locator("#lattice")).to_be_visible()
    menu.click()
    page.get_by_role("link", name="About", exact=True).click()
    expect(page).to_have_url(origin + "/about/")
    page.go_back()
    expect(page).to_have_url(origin + "/research/")
    select = page.get_by_role("combobox", name="Appearance", exact=True)
    picker = page.locator(".header-appearance")
    picker_toggle = picker.locator("summary")
    quick = page.get_by_label("Site appearance", exact=True)
    picker_toggle.focus()
    page.keyboard.press("Enter")
    expect(picker).to_have_js_property("open", True)
    expect(quick).to_be_visible()
    page.keyboard.press("Tab")
    expect(quick).to_be_focused()
    quick.select_option("dark")
    expect(select).to_have_value("dark")
    expect(page.locator("html")).to_have_attribute("data-appearance", "dark")
    picker_toggle.focus()
    page.keyboard.press("Escape")
    expect(picker).to_have_js_property("open", False)
    expect(picker_toggle).to_be_focused()
    picker_toggle.click()
    menu.click()
    expect(picker).to_have_js_property("open", False)
    expect(disclosure).to_have_js_property("open", True)
    expect(page.locator(".mobile-nav").get_by_role("link", name="Publications", exact=True)).to_be_visible()
    page.keyboard.press("Escape")
    select.select_option("dark")
    expect(page.locator("html")).to_have_attribute("data-appearance", "dark")
    page.goto(origin + "/")
    expect(page.locator("html")).to_have_attribute("data-appearance", "dark")
    picker_toggle.click()
    expect(quick).to_have_value("dark")
    quick.select_option("system")
    expect(select).to_have_value("system")
    picker_toggle.focus()
    page.keyboard.press("Escape")
    assert page.locator("html").get_attribute("data-appearance") is None
    page.emulate_media(color_scheme="dark")
    expect(page.locator("body")).to_have_css("background-color", "rgb(11, 24, 33)")
    page.emulate_media(color_scheme="light")
    expect(page.locator("body")).to_have_css("background-color", "rgb(247, 243, 235)")
    expect(page.locator(".hero-copy")).to_have_css("animation-name", "none")
    page.goto(origin + "/research/#lattice")
    slider = page.get_by_role("slider", name="Horizontal component of the second vector")
    cell = page.locator("[data-lattice-cell]")
    previous = cell.get_attribute("points")
    slider.press("ArrowRight")
    assert cell.get_attribute("points") != previous
    expect(page.locator("[data-lattice-reading]")).to_contain_text("Cell area 9 square units")
    for component, area in [(4, 8), (5, 7)]:
        previous = cell.get_attribute("points")
        slider.press("ArrowRight")
        assert cell.get_attribute("points") != previous
        expect(slider).to_have_value(str(component))
        expect(page.locator("[data-lattice-reading]")).to_contain_text(f"Cell area {area} square units")
    slider.press("ArrowRight")
    expect(slider).to_have_value("5")
    expect(page.locator("[data-lattice-reading]")).to_contain_text("Cell area 7 square units")
    page.get_by_role("button", name="Reset basis").click()
    expect(slider).to_have_value("2")
    expect(page.locator("[data-lattice-reading]")).to_contain_text("Cell area 10 square units")
    page.goto(origin + "/journal/")
    expect(page.get_by_role("heading", name="Journal", exact=True)).to_be_visible()
    page.get_by_label("Category", exact=True).select_option("journal")
    expect(page.get_by_text("No journal entries match these filters.")).to_be_visible()
    page.get_by_role("button", name="Clear", exact=True).click()
    expect(page.get_by_label("Search journal entries")).to_be_focused()
    page.get_by_role("link", name="Why long-lived data needs cryptographic migration").click()
    expect(page).to_have_url(origin + "/research/cryptographic-migration/")
    expect(page.get_by_role("heading", name="References")).to_be_visible()
    page.locator(".reader-settings summary").click()
    page.get_by_label("Paper", exact=True).select_option("sepia")
    page.get_by_label("Text size", exact=True).select_option("largest")
    page.get_by_label("Reading width", exact=True).select_option("narrow")
    expect(page.locator("[data-reader]")).to_have_attribute("data-reader-paper", "sepia")
    expect(page.locator("[data-reader]")).to_have_attribute("data-reader-size", "largest")
    expect(page.locator("[data-reader]")).to_have_attribute("data-reader-width", "narrow")
    page.reload()
    expect(page.locator("[data-reader]")).to_have_attribute("data-reader-paper", "sepia")
    expect(page.locator("[data-reader]")).to_have_attribute("data-reader-size", "largest")
    expect(page.locator("[data-reader]")).to_have_attribute("data-reader-width", "narrow")
    page.locator(".reader-settings summary").click()
    page.get_by_role("button", name="Reset reading preferences").click()
    for label, key, options in READER_OPTIONS:
        expect(page.get_by_label(label, exact=True)).to_have_value(options[0])
        expect(page.locator("[data-reader]")).to_have_attribute(f"data-reader-{key}", options[0])
    page.locator(".reader-settings summary").click()
    meter = page.get_by_role("progressbar", name="Article scroll progress")
    page.locator('.reader-contents a[href="#primitives"]').click()
    expect(page).to_have_url(origin + NOTE + "#primitives")
    expect(page.locator('.reader-contents a[href="#primitives"]')).to_have_attribute("aria-current", "location")
    page.locator("#references").evaluate('el => el.scrollIntoView({block:"end",behavior:"instant"})')
    expect(meter).to_have_js_property("value", 100)
    page.get_by_role("link", name="Back to contents").click()
    expect(page).to_have_url(origin + NOTE + "#reader-contents")
    expect(meter).to_have_js_property("value", 0)
    expect(page.locator(".reader-contents [aria-current]")).to_have_count(0)
    page.reload()
    for _, key, options in READER_OPTIONS:
        expect(page.locator("[data-reader]")).to_have_attribute(f"data-reader-{key}", options[0])
    page.get_by_role("link", name="Publication index", exact=True).first.click()
    expect(page).to_have_url(origin + "/publications/")
    expect(page.get_by_text("No public entries in this collection yet.")).to_be_visible()
    page.get_by_label("Publication type").select_option("study-note")
    expect(page.locator("[data-search-entry]:visible")).to_have_count(1)
    page.get_by_label("Search publications").fill("zz-no-publication")
    expect(page.get_by_text("No publications match these filters.")).to_be_visible()
    page.goto(origin + "/search/")
    query = page.locator("#site-query")
    original_order = page.locator("[data-search-entry] h3 a").all_text_contents()
    query.fill("engineering")
    ranked = page.locator("[data-search-entry]:visible h3 a")
    expect(ranked.first).to_have_text("Engineering")
    query.press("Enter")
    expect(ranked.first).to_be_focused()
    query.fill("resume")
    expect(ranked.first).to_have_text("Résumé")
    query.fill("cryptographic migration")
    expect(page.locator("[data-search-entry]:visible")).to_have_count(1)
    expect(page.locator("[data-search-entry]:visible")).to_contain_text("Why long-lived data needs cryptographic migration")
    query.fill("zzzz-no-match")
    expect(page.locator("[data-search-empty]")).to_be_visible()
    page.get_by_role("button", name="Reset search", exact=True).click()
    expect(query).to_be_focused()
    expect(query).to_have_value("")
    assert page.locator("[data-search-entry] h3 a").all_text_contents() == original_order
    assert page.locator("[data-search-entry]:visible").count() > 1
    page.get_by_label("Category", exact=True).select_option("research")
    expect(page.locator("[data-search-entry]:visible")).to_have_count(2)
    page.get_by_role("button", name="Clear", exact=True).click()
    expect(query).to_be_focused()
    page.goto(origin + NOTE + "#references")
    page.locator(".site-header").get_by_role("link", name="Languages", exact=True).click()
    expect(page.get_by_role("link", name="Open the English original")).to_have_attribute("href", origin + NOTE + "#references")
    language_query = page.get_by_label("Search languages by name")
    language_query.fill("العربية")
    expect(page.locator(".locale-entry:visible")).to_have_count(1)
    expect(page.locator(".locale-entry:visible h3")).to_have_attribute("dir", "rtl")
    language_query.fill("日本語")
    expect(page.locator(".locale-entry:visible")).to_have_count(1)
    expect(page.locator(".locale-entry:visible h3")).to_have_attribute("lang", "ja")
    language_query.fill("no-language-matches")
    expect(page.get_by_text("No languages match your search.")).to_be_visible()
    for unapproved in ("/editions/de/", "/editions/zh-hans/research/cryptographic-migration/"):
        response = context.request.get(origin + unapproved)
        assert response.status == 404
        assert "noindex" in response.headers["x-robots-tag"]
    page.get_by_role("link", name="Open the English original").click()
    expect(page).to_have_url(origin + NOTE + "#references")
    page.goto(origin + "/books/")
    expect(page.locator(".book-feature")).to_be_visible()
    page.get_by_role("link", name="About the manuscript").click()
    expect(page).to_have_url(origin + "/books/the-genius-idiot/")
    page.goto(origin + "/library/")
    expect(page.get_by_role("heading", name="Available reading")).to_be_visible()
    expect(page.get_by_role("link", name="Why long-lived data needs cryptographic migration")).to_be_visible()
    page.goto(origin + "/")
    page.get_by_role("link", name="Explore my work").click()
    expect(page).to_have_url(origin + "/#explore")
    page.get_by_role("link", name="Start learning").click()
    expect(page).to_have_url(origin + "/writing/#learn")
    expect(page.get_by_role("heading", name="Start learning")).to_be_visible()
    page.get_by_role("link", name="Open the lattice illustration").click()
    expect(page).to_have_url(origin + "/research/#lattice")
    expect(page.locator("#lattice")).to_be_visible()
    page.goto(origin + "/work/merit/")
    expect(page).to_have_url(origin + "/engineering/#merit")
    expect(page.get_by_role("heading", name="Merit", exact=True)).to_be_visible()
    page.goto(origin + "/professional/")
    for organization in ("Nona Neuropsychology", "University of Arkansas", "Superprof", "The Bat Signal"):
        expect(page.get_by_role("heading", name=organization)).to_be_visible()
    page.get_by_role("link", name="View résumé").click()
    expect(page).to_have_url(origin + "/resume/")
    with page.expect_download() as pdf:
        page.get_by_role("link", name="Download application résumé (PDF)").click()
    assert sha256(pdf.value.path().read_bytes()).hexdigest() == "4d88b79c1be6b6539f3dc34a91d4bfeeadda536151cc3cccbd450072dcbb97fa"
    with page.expect_download() as print_pdf:
        page.get_by_role("link", name="Download print edition (PDF)").click()
    assert sha256(print_pdf.value.path().read_bytes()).hexdigest() == "f601029b6dd8ddb711c06d44e62d7f9c2b3f3e5bf220f80831f16a7e5ed58496"
    page.close()


def sample_mobile(context, origin):
    page = context.new_page()
    cdp = context.new_cdp_session(page)
    cdp.send("Network.enable")
    cdp.send("Network.setCacheDisabled", {"cacheDisabled": True})
    cdp.send("Network.emulateNetworkConditions", {
        "offline": False, "latency": 150, "downloadThroughput": 200000,
        "uploadThroughput": 93750,
    })
    cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
    page.add_init_script("""(() => {
      window.editorialMetrics = {lcp:0, cls:0};
      new PerformanceObserver(list => {
        for (const e of list.getEntries()) window.editorialMetrics.lcp = e.startTime;
      }).observe({type:'largest-contentful-paint', buffered:true});
      new PerformanceObserver(list => {
        for (const e of list.getEntries()) if (!e.hadRecentInput) window.editorialMetrics.cls += e.value;
      }).observe({type:'layout-shift', buffered:true});
    })();""")
    metrics = {}
    for name, path in PAGES.items():
        page.goto(origin + path, wait_until="networkidle")
        metrics[name] = page.evaluate(r"""() => ({
          ...window.editorialMetrics,
          transferBytes: [...performance.getEntriesByType('navigation'),
            ...performance.getEntriesByType('resource')].reduce((sum,r)=>sum+r.transferSize,0),
          scriptBytes: performance.getEntriesByType('resource').filter(r =>
            r.initiatorType === 'script' || /\.js$/.test(r.name)).reduce((sum,r)=>sum+r.transferSize,0)
        })""")
        assert metrics[name]["transferBytes"] <= 500 * 1024, metrics
        assert metrics[name]["scriptBytes"] < 120_000, metrics
        assert 0 < metrics[name]["lcp"] <= 2500, metrics
        assert metrics[name]["cls"] <= .1, metrics
    page.close()
    return metrics


def run(origin, engines, output):
    output.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as playwright:
        for engine in engines:
            options = {}
            executable = os.getenv(f"{engine.upper()}_EXECUTABLE")
            if executable:
                options["executable_path"] = executable
            if engine == "chromium":
                options["args"] = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
            browser = getattr(playwright, engine).launch(**options)
            discovery = browser.new_context(ignore_https_errors=True)
            sitemap = discovery.request.get(origin + "/sitemap.xml")
            assert sitemap.ok, sitemap.status
            root = ElementTree.fromstring(sitemap.text())
            routes = {urlsplit(element.text).path for element in root.findall(".//{*}loc")}
            assert not any(path.startswith("/christmas/") for path in routes)
            detail_routes = sorted(routes.difference(PAGES.values()))
            catalog = json.loads(subprocess.check_output(
                ["node", "--input-type=module", "-e",
                 'import {publications} from "./src/editorial/publications.mjs"; console.log(JSON.stringify(publications))'],
                cwd=ROOT, text=True))
            for feed in ("/feed.xml", "/feeds/research.xml"):
                response = discovery.request.get(origin + feed)
                assert response.ok, (feed, response.status)
                assert response.headers["content-type"].startswith("application/rss+xml")
                rss = ElementTree.fromstring(response.text())
                assert rss.tag == "rss" and rss.attrib["version"] == "2.0"
                items = rss.findall("./channel/item")
                expected = {record["path"] for record in catalog if feed == "/feed.xml" or record["category"] == "research"}
                assert {urlsplit(item.findtext("link")).path for item in items} == expected, feed
                assert len(items) == len(expected), feed
                for item in items:
                    assert urlsplit(item.findtext("link")).path in routes
                    assert item.findtext("guid") == item.findtext("link")
            discovery.close()
            for width, height in WIDTHS.items():
                themes = ["light", "dark"] if width in (390, 768, 1440) else ["light"]
                for theme in themes:
                    context = browser.new_context(viewport={"width": width, "height": height},
                                                  color_scheme=theme, ignore_https_errors=True,
                                                  reduced_motion="reduce")
                    page = context.new_page()
                    failures = []
                    page.on("pageerror", lambda exc: failures.append(str(exc)))
                    page.on("console", lambda msg: failures.append(msg.text) if msg.type == "error" else None)
                    page.on("response", lambda res: failures.append(f"{res.status} {res.url}") if res.status >= 400 else None)
                    for name, path in PAGES.items():
                        inspect_page(page, origin, path, width)
                        if width in (390, 768, 1440):
                            inspect_media(page)

                    if width in (390, 768, 1440):
                        for path in detail_routes:
                            inspect_page(page, origin, path, width)
                            inspect_media(page)

                    assert not failures, failures
                    context.close()
                    if width in (390, 768, 1440):
                        # Axe and Playwright's screenshot preparation use inline styles in WebKit.
                        # Keep both apart from the real site's CSP check above.
                        audit = browser.new_context(viewport={"width": width, "height": height},
                                                    color_scheme=theme, ignore_https_errors=True,
                                                    reduced_motion="reduce", bypass_csp=True)
                        audit.add_init_script(path=AXE)
                        audit_page = audit.new_page()
                        for name, path in PAGES.items():
                            inspect_page(audit_page, origin, path, width)
                            inspect_media(audit_page)
                            audit_page.screenshot(path=output / f"{engine}-{name}-{width}-{theme}.png", full_page=True)
                            axe(audit_page)
                        if width in (390, 768, 1440):
                            for path in detail_routes:
                                inspect_page(audit_page, origin, path, width)
                                inspect_media(audit_page)
                                name = path.strip("/").replace("/", "-")
                                audit_page.screenshot(path=output / f"{engine}-{name}-{width}-{theme}.jpg", quality=78, full_page=True)
                                axe(audit_page)
                            inspect_page(audit_page, origin, "/404/", width, status=404)
                            audit_page.screenshot(path=output / f"{engine}-404-{width}-{theme}.png", full_page=True)
                            axe(audit_page)
                        audit_page.goto(origin + "/search/", wait_until="load")
                        audit_page.locator(".header-appearance summary").click()
                        panel = audit_page.locator(".appearance-panel")
                        expect(panel).to_be_visible()
                        bounds = panel.bounding_box()
                        assert bounds and bounds["x"] >= 0 and bounds["x"] + bounds["width"] <= width + 1
                        assert bounds["y"] + bounds["height"] <= height + 1
                        axe(audit_page)
                        audit_page.screenshot(path=output / f"{engine}-appearance-{width}-{theme}.png")
                        audit.close()
            context = browser.new_context(viewport={"width":390, "height":844}, reduced_motion="reduce", ignore_https_errors=True)
            visitor_journey(context, origin)
            context.close()
            for storage_denied in (False, True):
                context = browser.new_context(viewport={"width":390, "height":844}, ignore_https_errors=True)
                reader_combinations(context, origin, storage_denied=storage_denied)
                context.close()

            context = browser.new_context(java_script_enabled=False, viewport={"width":320, "height":680}, ignore_https_errors=True)
            page = context.new_page()
            for path in sorted(routes):
                inspect_page(page, origin, path, 320)
                expect(page.locator(".header-appearance")).to_be_hidden()
                page.locator(".mobile-menu summary").click()
                expect(page.get_by_role("navigation", name="Main navigation")).to_be_visible()
            page.goto(origin + NOTE)
            page.get_by_text("Reading preferences", exact=True).click()
            expect(page.get_by_text("The article is readable without scripts", exact=False)).to_be_visible()
            expect(page.get_by_label("Paper", exact=True)).to_be_hidden()
            expect(page.locator("[data-reader-progress]")).to_be_hidden()
            expect(page.get_by_role("link", name="Back to contents")).to_be_visible()
            page.get_by_role("link", name="References", exact=True).click()
            expect(page).to_have_url(origin + NOTE + "#references")
            expect(page.get_by_role("heading", name="References", exact=True)).to_be_visible()
            page.emulate_media(media="print")
            expect(page.locator(".site-header")).to_be_hidden()
            expect(page.locator(".reader-settings")).to_be_hidden()
            expect(page.get_by_role("heading", name="References", exact=True)).to_be_visible()
            page.goto(origin + "/resume/")
            expect(page.locator(".resume-download a[download]:visible")).to_have_count(0)
            expect(page.get_by_role("heading", name="Relevant experience", exact=True)).to_be_visible()
            context.close()

            context = browser.new_context(viewport={"width":390, "height":844}, ignore_https_errors=True,
                                          reduced_motion="no-preference")
            page = context.new_page()
            page.goto(origin + "/")
            play = page.get_by_role("button", name="Play lattice motion")
            stop = page.get_by_role("button", name="Stop lattice motion")
            lattice = page.locator(".hero-depth .hero-lattice")
            expect(stop).to_have_attribute("aria-pressed", "true")
            expect(lattice).to_have_css("animation-iteration-count", "infinite")
            expect(lattice).to_have_css("animation-play-state", "running")

            page.evaluate("window.scrollTo({top: document.body.scrollHeight, behavior: 'instant'})")
            expect(lattice).to_have_css("animation-play-state", "paused")
            page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
            expect(lattice).to_have_css("animation-play-state", "running")

            # Headless engines do not reliably background tabs on demand.
            # Exercise the visibility event while asserting the rendered CSS state.
            page.evaluate("""
                Object.defineProperty(document, 'hidden', {value: true, configurable: true})
                document.dispatchEvent(new Event('visibilitychange'))
            """)
            expect(lattice).to_have_css("animation-play-state", "paused")
            page.evaluate("""
                delete document.hidden
                document.dispatchEvent(new Event('visibilitychange'))
            """)
            expect(lattice).to_have_css("animation-play-state", "running")

            stop.click()
            expect(play).to_have_attribute("aria-pressed", "false")
            expect(lattice).to_have_css("animation-name", "none")
            page.evaluate("window.scrollTo({top: document.body.scrollHeight, behavior: 'instant'})")
            page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
            page.emulate_media(reduced_motion="reduce", forced_colors="active")
            expect(page.locator("[data-hero-motion]")).to_be_hidden()
            expect(lattice).to_have_css("animation-name", "none")
            page.emulate_media(reduced_motion="no-preference", forced_colors="none")
            expect(play).to_have_attribute("aria-pressed", "false")
            expect(lattice).to_have_css("animation-name", "none")
            page.goto(origin + "/about/")
            page.goto(origin + "/")
            expect(play).to_have_attribute("aria-pressed", "false")
            expect(lattice).to_have_css("animation-name", "none")
            play.click()
            expect(lattice).to_have_css("animation-play-state", "running")
            page.emulate_media(reduced_motion="reduce")
            expect(page.locator("[data-hero-motion]")).to_be_hidden()
            expect(lattice).to_have_css("animation-name", "none")
            page.emulate_media(reduced_motion="no-preference")
            expect(lattice).to_have_css("animation-play-state", "running")

            # The media setting must take effect even when the browser's
            # JavaScript media-query notification is delayed.
            page = context.new_page()
            page.add_init_script("""
                const nativeMatchMedia = window.matchMedia.bind(window);
                window.matchMedia = query => {
                    const result = nativeMatchMedia(query);
                    if (query === '(prefers-reduced-motion: reduce)') {
                        const addListener = result.addEventListener.bind(result);
                        result.addEventListener = (type, ...args) => {
                            if (type !== 'change') addListener(type, ...args);
                        };
                    }
                    return result;
                };
            """)
            page.emulate_media(reduced_motion="reduce")
            page.goto(origin + "/")
            lattice = page.locator(".hero-depth .hero-lattice")
            expect(page.locator("[data-hero-motion]")).to_be_hidden()
            expect(lattice).to_have_css("animation-name", "none")
            page.emulate_media(reduced_motion="no-preference")
            expect(page.get_by_role("button", name="Stop lattice motion")).to_be_visible()
            expect(lattice).to_have_css("animation-play-state", "running")
            page.get_by_role("button", name="Stop lattice motion").click()
            page.emulate_media(reduced_motion="reduce")
            expect(page.locator("[data-hero-motion]")).to_be_hidden()
            page.emulate_media(reduced_motion="no-preference")
            expect(page.get_by_role("button", name="Play lattice motion")).to_have_attribute("aria-pressed", "false")
            expect(lattice).to_have_css("animation-name", "none")
            context.close()

            context = browser.new_context(viewport={"width":1440, "height":900}, ignore_https_errors=True)
            page = context.new_page()
            page.goto(origin + "/")
            page.evaluate("document.documentElement.style.fontSize='200%'")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            page.goto(origin + "/engineering/")
            page.evaluate("window.scrollTo({top: 250,behavior:'instant'})")
            expect(page.locator(".progress")).not_to_have_css("scale", "0 1")
            response = page.goto(origin + "/editorial-acceptance-route-missing/")
            assert response and response.status == 404
            expect(page.get_by_role("heading", name="Page not found")).to_be_visible()
            context.close()

            if engine == "chromium":
                context = browser.new_context(viewport={"width":390, "height":844},
                                              device_scale_factor=2, ignore_https_errors=True,
                                              is_mobile=True, has_touch=True)
                metrics = sample_mobile(context, origin)
                (output / "chromium-throttled.json").write_text(json.dumps(metrics, indent=2) + "\n")
                context.close()
            run_localization(browser, engine, output)
            run_spatial(browser, origin, output, engine)
            browser.close()
            print(f"{engine}: editorial routes, {len(WIDTHS)} viewports, light/dark axe, media, menu, keyboard, zoom, themes and 404 passed")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--origin")
    parser.add_argument("--engines", nargs="+", default=["chromium", "webkit"])
    parser.add_argument("--out", type=Path, default=ROOT / "browser-qa/editorial")
    args = parser.parse_args()
    server = None
    try:
        if args.origin:
            origin = args.origin.rstrip("/")
        else:
            server = subprocess.Popen(["node", "scripts/january/production-server.mjs"], cwd=ROOT,
                                      stdout=subprocess.PIPE, text=True, start_new_session=True)
            port = server.stdout.readline().strip()
            if not port.isdecimal():
                raise RuntimeError("Editorial acceptance could not start the isolated local Worker")
            origin = "https://127.0.0.1:" + port
        run(origin, args.engines, args.out)
    finally:
        if server and server.poll() is None:
            os.killpg(server.pid, signal.SIGTERM)
            server.wait(timeout=20)
