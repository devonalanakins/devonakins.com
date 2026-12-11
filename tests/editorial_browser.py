"""Exercise the actual editorial Worker pages and preserve reproducible browser evidence."""
import argparse
import json
import os
from pathlib import Path
import signal
import subprocess
from urllib.parse import urlsplit
from xml.etree import ElementTree

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
AXE = ROOT / "node_modules/axe-core/axe.min.js"
PAGES = {"home": "/", "engineering": "/engineering/", "resume": "/resume/", "about": "/about/", "research": "/research/"}
WIDTHS = {320: 680, 375: 812, 390: 844, 430: 932, 768: 1024, 844: 390, 1024: 768,
          1440: 970, 1920: 1080, 2560: 1440}


def inspect_page(page, origin, path, width):
    response = page.goto(origin + path, wait_until="load")
    assert response and response.ok, (path, width, response.status)
    expect(page.locator("main h1")).to_be_visible()
    expect(page.locator("main h1")).to_have_count(1)
    page.evaluate("document.fonts.ready")
    measured = page.evaluate("""() => ({
      actual: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
      font: [...document.fonts].some(face => face.family.includes("Source Serif 4") && face.status === "loaded"),
      anchors: [...document.querySelectorAll('a[href^="#"]')].every(a =>
        document.getElementById(a.hash.slice(1)))
    })""")
    assert measured["actual"] <= measured["viewport"] + 1, (path, width, measured)
    assert measured["font"] and measured["anchors"], (path, measured)
    if path == "/":
        # The redesigned shared shell must render native-style headings and
        # actual rounded, distinct surfaces, not merely declare design tokens.
        cards = page.locator(".directions article")
        expect(cards).to_have_count(3)
        for card in cards.all():
            assert card.evaluate("el => parseFloat(getComputedStyle(el).borderTopLeftRadius) >= 20")
            assert card.evaluate("el => getComputedStyle(el).borderTopWidth === '1px'")
        assert page.locator(".hero h1").evaluate("el => getComputedStyle(el).fontFamily.includes('system-ui')")
        portrait = page.locator(".hero-portrait img")
        expect(portrait).to_have_count(1)
        expect(portrait).to_be_visible()
        portrait.evaluate("image => image.decode()")
        assert portrait.evaluate("image => image.naturalWidth > 0 && image.naturalHeight > 0")
        image_box = portrait.bounding_box()
        intro_box = page.locator(".hero-intro").bounding_box()
        assert image_box and intro_box, (path, width)
        assert image_box["x"] >= 0 and image_box["x"] + image_box["width"] <= width + 1, (width, image_box)
        assert (image_box["x"] >= intro_box["x"] + intro_box["width"] - 1 or
                image_box["y"] + image_box["height"] <= intro_box["y"] + 1), (width, image_box, intro_box)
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
    assert not issues, issues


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
    select = page.get_by_role("combobox", name="Appearance")
    select.select_option("dark")
    expect(page.locator("html")).to_have_attribute("data-appearance", "dark")
    page.goto(origin + "/")
    expect(page.locator("html")).to_have_attribute("data-appearance", "dark")
    select.select_option("system")
    assert page.locator("html").get_attribute("data-appearance") is None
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
    slider.press("Home")
    expect(slider).to_have_value("2")
    expect(page.locator("[data-lattice-reading]")).to_contain_text("Cell area 10 square units")
    page.goto(origin + "/journal/")
    expect(page.get_by_role("heading", name="Journal", exact=True)).to_be_visible()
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
    page.get_by_role("link", name="Publication index", exact=True).first.click()
    expect(page).to_have_url(origin + "/publications/")
    expect(page.get_by_text("No public entries in this collection yet.")).to_be_visible()
    page.goto(origin + "/search/")
    query = page.locator("#site-query")
    query.fill("cryptographic migration")
    expect(page.locator("[data-search-entry]:visible")).to_have_count(1)
    expect(page.locator("[data-search-entry]:visible")).to_contain_text("Why long-lived data needs cryptographic migration")
    query.fill("zzzz-no-match")
    expect(page.locator("[data-search-empty]")).to_be_visible()
    query.fill("")
    assert page.locator("[data-search-entry]:visible").count() > 1
    page.goto(origin + "/books/")
    expect(page.locator(".book-feature")).to_be_visible()
    page.get_by_role("link", name="About the manuscript").click()
    expect(page).to_have_url(origin + "/books/the-genius-idiot/")
    page.goto(origin + "/library/")
    expect(page.get_by_text("No reviewed public reading entries have been released yet.")).to_be_visible()
    page.goto(origin + "/work/merit/")
    expect(page).to_have_url(origin + "/engineering/#merit")
    expect(page.get_by_role("heading", name="Merit", exact=True)).to_be_visible()
    page.goto(origin + "/resume/")
    with page.expect_download() as pdf:
        page.get_by_role("link", name="Download application résumé (PDF)").click()
    assert pdf.value.path().read_bytes().startswith(b"%PDF-")
    with page.expect_download() as print_pdf:
        page.get_by_role("link", name="Download print edition (PDF)").click()
    assert print_pdf.value.path().read_bytes().startswith(b"%PDF-")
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
        assert metrics[name]["transferBytes"] < 1_200_000, metrics
        assert metrics[name]["scriptBytes"] < 120_000, metrics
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
            browser = getattr(playwright, engine).launch(**options)
            discovery = browser.new_context(ignore_https_errors=True)
            sitemap = discovery.request.get(origin + "/sitemap.xml")
            assert sitemap.ok, sitemap.status
            root = ElementTree.fromstring(sitemap.text())
            routes = {urlsplit(element.text).path for element in root.findall(".//{*}loc")}
            assert not any(path.startswith("/christmas/") for path in routes)
            detail_routes = sorted(routes.difference(PAGES.values()))
            for feed in ("/feed.xml", "/feeds/research.xml"):
                response = discovery.request.get(origin + feed)
                assert response.ok, (feed, response.status)
                assert response.headers["content-type"].startswith("application/rss+xml")
                rss = ElementTree.fromstring(response.text())
                assert rss.tag == "rss" and rss.attrib["version"] == "2.0"
                items = rss.findall("./channel/item")
                assert len(items) == 1, feed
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

                    if width in (390, 1440):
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
                        if width in (390, 1440):
                            for path in detail_routes:
                                inspect_page(audit_page, origin, path, width)
                                inspect_media(audit_page)
                                name = path.strip("/").replace("/", "-")
                                audit_page.screenshot(path=output / f"{engine}-{name}-{width}-{theme}.jpg", quality=78)
                                if theme == "light":
                                    axe(audit_page)
                        audit.close()
            context = browser.new_context(viewport={"width":390, "height":844}, reduced_motion="reduce", ignore_https_errors=True)
            visitor_journey(context, origin)
            context.close()

            context = browser.new_context(java_script_enabled=False, viewport={"width":320, "height":680}, ignore_https_errors=True)
            page = context.new_page()
            for path in [*PAGES.values(), "/writing/", "/research/cryptographic-migration/", "/journal/", "/publications/", "/search/", "/books/", "/library/"]:
                inspect_page(page, origin, path, 320)
                page.locator(".mobile-menu summary").click()
                expect(page.get_by_role("navigation", name="Main navigation")).to_be_visible()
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
            browser.close()
            print(f"{engine}: editorial routes, ten viewports, light/dark axe, media, menu, keyboard, zoom, themes and 404 passed")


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
