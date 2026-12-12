"""Real-browser localization gate using visibly synthetic, loopback-only fixtures."""
import json
from pathlib import Path
import selectors
import subprocess
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect

ROOT = Path(__file__).resolve().parents[1]
AXE = ROOT / "node_modules/axe-core/axe.min.js"
NOTE = "/research/cryptographic-migration/"
PAIRS = ["retention-horizon", "quantum-assumptions", "primitive-roles", "reproduction-scope"]
PREFIX = {"ar": "اختبار اصطناعي", "ja": "合成検証"}


def _number(value, locale):
    return str(value).translate(str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")) if locale == "ar" else str(value)


def _load(page, origin, route, locale):
    response = page.goto(origin + route, wait_until="load")
    assert response and response.status == 200, (route, response.status if response else None)
    assert response.headers["cache-control"] == "no-store"
    assert "noindex" in response.headers["x-robots-tag"]
    expect(page.locator("html")).to_have_attribute("lang", locale)
    if locale != "en":
        expect(page.locator("html")).to_have_attribute("dir", "rtl" if locale == "ar" else "ltr")
    expect(page.locator("body")).to_have_attribute("data-localization-fixture", "true")
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"), route


def _pairs(page):
    expect(page.locator("[data-reader-paragraph]")).to_have_count(4)
    for paragraph_id in PAIRS:
        paragraph = page.locator(f'[data-paragraph-id="{paragraph_id}"]')
        expect(paragraph).to_have_count(1)
        expect(paragraph.locator(".edition-copy")).to_be_visible()
        original = paragraph.locator(".edition-original")
        expect(original).to_be_visible()
        expect(original).to_have_attribute("lang", "en")
        expect(original).to_have_attribute("dir", "ltr")


def _interactions(page, origin, locale):
    base = "/editions/" + locale
    # Resolve the accessible name from reviewed, localized visible text.
    label = page.locator("#article-progress-label")
    expect(label).to_be_visible()
    label_text = label.inner_text().strip()
    assert label_text and label_text != "Article scroll progress"
    meter = page.get_by_role("progressbar", name=label_text, exact=True)
    expect(meter).to_be_visible()
    expect(meter).to_have_attribute("aria-labelledby", "article-progress-label")
    toggle = page.locator("[data-parallel-toggle]")
    expect(toggle).to_be_checked()
    toggle.uncheck()
    for original in page.locator(".edition-original").all():
        expect(original).to_be_hidden()
    toggle.check()
    _pairs(page)
    page.emulate_media(media="print")
    _pairs(page)
    expect(page.locator("[data-parallel-control]")).to_be_hidden()
    for paragraph in page.locator("[data-reader-paragraph]").all():
        expect(paragraph).to_have_css("display", "block")
    page.emulate_media(media="screen")
    if locale == "ar":
        fallback = page.locator('.site-footer a[href="/books/"][data-edition-fallback]')
        expect(fallback).to_have_attribute("hreflang", "en")
        expect(fallback.locator(".edition-fallback")).to_have_text("EN")
        fallback.click()
        expect(page.locator("html")).to_have_attribute("lang", "en")
        expect(page).to_have_url(origin + "/books/")
    else:
        page.locator('.reader-contents a[href="#primitives"]').click()
        expect(page).to_have_url(origin + base + NOTE + "#primitives")
        page.locator("[data-language-switch]").click()
        destination = urlsplit(page.url)
        assert destination.path == "/editions/ja/languages/"
        assert parse_qs(destination.query) == {"from": [NOTE], "anchor": ["primitives"]}
        expect(page.locator("[data-language-original]")).to_have_attribute("href", origin + NOTE + "#primitives")
        page.locator("[data-language-original]").click()
        expect(page).to_have_url(origin + NOTE + "#primitives")
        expect(page.locator("html")).to_have_attribute("lang", "en")

    _load(page, origin, base + "/search/", locale)
    original_cards = page.locator('[data-search-entry][lang="en"]')
    assert original_cards.count() > 0
    for card in original_cards.all():
        assert not card.locator("a").first.get_attribute("href").startswith("/editions/")
        assert PREFIX[locale] not in card.inner_text()
    query = page.locator("[data-search-query]")
    query.fill(PREFIX[locale])
    expected = 4 if locale == "ar" else 15
    expect(page.locator("[data-search-entry]:visible")).to_have_count(expected)
    expect(page.locator("[data-search-total]")).to_have_text(_number(expected, locale))
    expect(page.locator("[data-search-label]")).to_have_text("نتائج الاختبار" if locale == "ar" else "検証結果")
    first = page.locator("[data-search-entry]:visible h3 a").first
    query.press("Enter")
    expect(first).to_be_focused()
    query.fill("fixture-no-matches-987654")
    expect(page.locator("[data-search-total]")).to_have_text(_number(0, locale))
    expect(page.locator("[data-search-empty]")).to_be_visible()
    page.locator("[data-search-clear]").click()
    expect(query).to_be_focused()
    expect(page.locator("[data-search-total]")).to_have_text(_number(page.locator("[data-search-entry]").count(), locale))

    _load(page, origin, base + "/languages/", locale)
    for language, autonym, direction in [("ar", "العربية", "rtl"), ("ja", "日本語", "ltr"), ("en", "English", "ltr")]:
        heading = page.locator(f'.locale-entry h3[lang="{language}"]')
        expect(heading).to_have_text(autonym)
        expect(heading).to_have_attribute("dir", direction)
        expect(heading).to_have_attribute("translate", "no")
    page.locator("[data-search-query]").fill("العربية")
    expect(page.locator("[data-search-entry]:visible")).to_have_count(1)
    expect(page.locator("[data-search-total]")).to_have_text(_number(1, locale))

    _load(page, origin, base + "/research/", locale)
    slider = page.locator("[data-lattice-controls] input")
    expect(slider).to_be_visible()
    slider.focus()
    slider.press("Home")
    # The slider follows the plotted positive x-axis in every edition.
    expect(slider).to_have_attribute("dir", "ltr")
    for basis, area in [(2, 10), (3, 9), (4, 8), (5, 7)]:
        expect(slider).to_have_value(str(basis))
        outcome = page.locator(f'[data-lattice-outcome="{basis}"]').text_content().strip()
        assert str(area) in outcome and "Basis vectors" not in outcome
        expect(page.locator("[data-lattice-reading]")).to_have_text(outcome)
        expect(slider).to_have_attribute("aria-valuetext", outcome)
        if basis != 5:
            slider.press("ArrowRight")


def run_localization(browser, engine, output):
    """Called by editorial_browser.py with its already-launched pinned engine."""
    output = Path(output)
    output.mkdir(parents=True, exist_ok=True)
    with (output / f"fixture-{engine}-server.log").open("w") as log:
        server = subprocess.Popen(["node", "tests/editorial-localization-fixture-server.mjs"], cwd=ROOT,
                                  stdout=subprocess.PIPE, stderr=log, text=True)
        try:
            with selectors.DefaultSelector() as ready:
                ready.register(server.stdout, selectors.EVENT_READ)
                assert ready.select(timeout=20), "Synthetic fixture server did not become ready"
                startup = json.loads(server.stdout.readline())
            origin = startup["origin"]
            assert startup["synthetic"] is True and urlsplit(origin).hostname == "127.0.0.1"
            for locale in ("ar", "ja"):
                for width, height in ((320, 680), (390, 844), (1440, 970)):
                    context = browser.new_context(viewport={"width": width, "height": height}, reduced_motion="reduce")
                    try:
                        page = context.new_page()
                        errors = []
                        page.on("pageerror", lambda error: errors.append(str(error)))
                        page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
                        page.on("requestfailed", lambda request: errors.append(f"Request failed: {request.url}: {request.failure}"))
                        page.on("response", lambda response: errors.append(f"{response.status} {response.url}") if response.status >= 400 else None)
                        _load(page, origin, "/editions/" + locale + NOTE, locale)
                        _pairs(page)
                        if width == 390:
                            _interactions(page, origin, locale)
                        assert not errors, errors
                    finally:
                        context.close()
                    # WebKit screenshot preparation injects styles. Isolate that
                    # harness behavior from the real CSP/interaction checks above.
                    capture = browser.new_context(viewport={"width": width, "height": height},
                                                  reduced_motion="reduce", bypass_csp=True)
                    try:
                        page = capture.new_page()
                        _load(page, origin, "/editions/" + locale + NOTE, locale)
                        _pairs(page)
                        page.screenshot(path=output / f"fixture-{engine}-{locale}-{width}.png", full_page=True)
                    finally:
                        capture.close()
                nojs = browser.new_context(java_script_enabled=False, viewport={"width": 390, "height": 844})
                try:
                    page = nojs.new_page()
                    _load(page, origin, "/editions/" + locale + NOTE, locale)
                    _pairs(page)
                    expect(page.locator("[data-parallel-control]")).to_be_hidden()
                finally:
                    nojs.close()
                audit = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce", bypass_csp=True)
                try:
                    audit.add_init_script(path=AXE)
                    page = audit.new_page()
                    for path in (NOTE, "/search/", "/languages/", "/research/"):
                        _load(page, origin, "/editions/" + locale + path, locale)
                        violations = page.evaluate("""async () => (await axe.run({runOnly:{type:'tag',
                          values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations
                          .map(v => ({id:v.id, nodes:v.nodes.map(n=>n.target)}))""")
                        assert not violations, (locale, path, violations)
                finally:
                    audit.close()
            for theme in ("light", "dark"):
                with browser.new_context(viewport={"width": 320, "height": 740}, color_scheme=theme,
                                         reduced_motion="reduce", bypass_csp=True) as context:
                    context.add_init_script(path=AXE)
                    page = context.new_page()
                    response = page.goto(origin + "/research/fixture-paper/")
                    assert response.status == 200 and "noindex" in response.headers["x-robots-tag"]
                    expect(page.get_by_role("progressbar", name="Article scroll progress")).to_be_visible()
                    expect(page.locator("math")).to_have_attribute("aria-label", "One plus one equals two")
                    expect(page.locator("pre code")).to_contain_text("<fictional-markup>")
                    expect(page.get_by_role("heading", name="Version history")).to_be_visible()
                    expect(page.get_by_role("table", name="Example layout table")).to_be_visible()
                    expect(page.get_by_role("link", name="Synthetic PDF download (PDF)")).to_be_visible()
                    figure = page.get_by_role("img", name="A single test pixel")
                    figure.scroll_into_view_if_needed()
                    figure.evaluate("image => image.decode()")
                    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
                    violations = page.evaluate("""async () => (await axe.run({runOnly:{type:'tag',
                      values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v => v.id)""")
                    assert not violations, violations
                    page.screenshot(path=output / f"fixture-{engine}-publication-{theme}.png", full_page=True)
                    page.emulate_media(media="print")
                    expect(page.locator("math")).to_be_visible()
                    expect(page.locator(".reader-settings")).to_be_hidden()
                    expect(page.locator(".article-download")).to_be_hidden()
            (output / f"fixture-{engine}-result.json").write_text(json.dumps({
                "synthetic": True, "engine": engine, "status": "passed", "viewports": [320, 390, 1440],
                "coverage": ["RTL/CJK", "four paragraph pairs", "no JavaScript", "toggle and print",
                             "partial English fallback", "complete edition chooser and anchor", "protected catalog language",
                             "localized search counts", "four lattice outcomes", "WCAG axe"]}, indent=2) + "\n")
        finally:
            if server.poll() is None:
                server.terminate()
                try:
                    server.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    server.kill()
                    server.wait(timeout=5)
    print(f"{engine}: synthetic RTL/CJK localization browser checks passed")
