"""Exercise real WebGL on deterministic software Chromium."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from christmas_preview_browser import ROOT, SITE

OUT = Path(".artifacts/christmas-93/screenshots")
GPU = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]


class ReviewHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check_diorama(browser, origin, width, height):
    page = browser.new_page(viewport={"width": width, "height": height}, has_touch=width < 600)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(origin)
    scene = page.locator(".gift-scene")
    stage = page.locator("[data-diorama-stage] canvas")
    pause = page.get_by_role("button", name="Pause effects")
    mode = page.get_by_role("button", name="3D scene")
    expect(scene).to_have_attribute("data-diorama", "ready", timeout=15000)
    if origin.endswith("/christmas/"):
        page.get_by_text("Scene effects", exact=True).click()
    expect(mode).to_have_attribute("aria-pressed", "true")
    assert stage.evaluate("(canvas) => !!canvas.getContext('webgl2') && canvas.width * canvas.height <= 755000")
    assert page.evaluate("document.documentElement.scrollWidth === window.innerWidth")
    pause.click()
    page.screenshot(path=OUT / f"diorama-{width}-room.png", full_page=True)
    pause.click()
    page.get_by_role("button", name="Unwrap the gift").click()
    page.evaluate("setTimeout(() => document.querySelector('[data-motion]').click(), 4100)")
    expect(pause).to_have_attribute("aria-pressed", "true", timeout=7000)
    expect(scene).to_have_attribute("data-opening", "")
    page.screenshot(path=OUT / f"diorama-{width}-reveal.png", full_page=True)
    if width > 1000:
        # Simulate driver eviction after a real rendered frame, with the fallback still usable.
        assert stage.evaluate("""(canvas) => {
          const extension = canvas.getContext("webgl2").getExtension("WEBGL_lose_context");
          if (!extension) return false;
          extension.loseContext();
          return true;
        }""")
        expect(stage).to_have_count(0)
        expect(mode).to_have_attribute("aria-pressed", "false")
        mode.click()
        expect(scene).to_have_attribute("data-diorama", "ready", timeout=15000)
        expect(stage).to_have_count(1)
        mode.click()
        expect(stage).to_have_count(0)
    page.get_by_role("link", name="Open the book").click()
    expect(page.get_by_role("heading", name="The Woman Behind the Adventure")).to_be_visible()
    leaf = page.locator(".turn-effect")
    page.get_by_role("link", name="Next page").click()
    expect(leaf).to_have_attribute("data-direction", "forward")
    expect(page.get_by_role("heading", name="How Our Story Began")).to_be_focused()
    page.get_by_role("link", name="Previous").click()
    expect(leaf).to_have_attribute("data-direction", "back")
    expect(page.get_by_role("heading", name="The Woman Behind the Adventure")).to_be_focused()
    if origin.endswith("/christmas/"):
        page.get_by_role("link", name="M87 dedication").click()
        galaxy = page.locator('[data-scene="galaxy"]')
        expect(galaxy.locator("canvas")).to_be_visible()
        assert galaxy.locator("canvas").evaluate("(canvas) => !!canvas.getContext('webgl2')")
        galaxy.get_by_role("button", name="Rotate the galaxy").click()
        page.wait_for_timeout(830)
        page.screenshot(path=OUT / f"diorama-{width}-m87.png", full_page=True)
    assert not errors, errors
    page.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--executable")
    parser.add_argument("--public-build", action="store_true")
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    directory = ROOT / "dist" if args.public_build else SITE
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(ReviewHandler, directory=directory)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        origin = f"http://127.0.0.1:{server.server_port}/" + ("christmas/" if args.public_build else "")
        try:
            with sync_playwright() as playwright:
                launch = {"executable_path": args.executable} if args.executable else {}
                browser = playwright.chromium.launch(args=GPU, **launch)
                check_diorama(browser, origin, 1440, 1000)
                check_diorama(browser, origin, 390, 844)
                reduced = browser.new_page(reduced_motion="reduce")
                requests = []
                reduced.on("request", lambda request: requests.append(request.url))
                reduced.goto(origin)
                expect(reduced.get_by_role("button", name="Unwrap the gift")).to_be_visible()
                expect(reduced.locator("[data-diorama-stage] canvas")).to_have_count(0)
                reduced.get_by_role("button", name="Unwrap the gift").click()
                expect(reduced.get_by_role("heading", name="The Woman Behind the Adventure")).to_be_visible()
                assert not any("/assets/diorama-" in url for url in requests)
                reduced.close()
                browser.close()
            print("WebGL room, paused reveal, context loss, page curls and reduced-motion loading passed.")
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
