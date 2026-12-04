"""Run after npm ci, with Python Playwright and Chromium. Use --pdf after résumé edits."""
import argparse
import shutil
import subprocess
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "evidence/computational-researcher"
parser = argparse.ArgumentParser()
parser.add_argument("--pdf", action="store_true")
args = parser.parse_args()
server = subprocess.Popen(["node", "scripts/january/local-review.mjs"], cwd=ROOT,
                          stdout=subprocess.PIPE, text=True)
try:
    origin = "http://127.0.0.1:" + server.stdout.readline().strip()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        if args.pdf:
            page.goto(origin + "/resume/")
            page.pdf(path=ROOT / "preview/january-2027/resume.pdf", prefer_css_page_size=True)
        page.goto(origin + "/index/")
        urls = page.locator("#directory a").evaluate_all("(links) => links.map(a=>a.href)")
        for url in urls:
            assert page.goto(url).ok, url
            assert page.locator("h1").count() == 1, url
        OUT.mkdir(parents=True, exist_ok=True)
        for width, height, name in [(1440,960,"desktop"),(820,1180,"tablet"),(390,844,"mobile")]:
            page.set_viewport_size({"width":width,"height":height})
            page.goto(origin)
            page.screenshot(path=OUT / f"{name}.png",full_page=True)
            page.keyboard.press("Tab")
            assert page.locator(":focus").inner_text() == "Skip to content"
            page.keyboard.press("Enter")
            assert page.locator(":focus").get_attribute("id") == "main"
            page.get_by_role("link",name="Open the model").click()
            page.get_by_role("link",name="Half-life 2",exact=True).click()
            assert "25.00%" in page.locator("main").inner_text()
            slider = page.get_by_role("slider")
            slider.focus()
            slider.press("End")
            assert "4.00 units · 25.00% remaining" == slider.get_attribute("aria-valuetext")
            slider.press("Home")
            assert "100.00%" in page.locator("#probe-output").inner_text()
            page.screenshot(path=OUT / f"model-{name}.png",full_page=True)
            page.get_by_role("button",name="Dark mode").click()
            page.get_by_role("button",name="Light mode").click()
            page.goto(origin + "/resume/")
            page.screenshot(path=OUT / f"resume-{name}.png",full_page=True)
            with page.expect_download() as download:
                page.get_by_text("Download résumé PDF").click()
            assert Path(download.value.path()).read_bytes().startswith(b"%PDF")
            page.goto(origin + "/index/")
            page.get_by_label("Search titles").fill("merit")
            assert page.locator("#directory li:visible").count() == 1
            page.goto(origin + "/studio/")
            page.get_by_text("Engineering garage",exact=True).click()
            page.get_by_role("link",name="Visit the garage").click()
            for url in urls:
                page.goto(url)
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),url
        # Evaluate axe in the test context while leaving page scripts subject to CSP.
        axe = (ROOT / "node_modules/axe-core/axe.min.js").read_text()
        for url in [*urls, origin + "/index/"]:
            page.goto(url)
            page.evaluate(axe)
            violations = page.evaluate("""async()=> (await axe.run(document,{runOnly:{type:'tag',
                values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(v=>v.id)""")
            assert not violations,(url,violations)
        assert not errors,errors
        print(f"Verified {len(urls)+1} routes, three viewports, PDF and workshop interactions.")
finally:
    server.terminate()
    server.wait()
