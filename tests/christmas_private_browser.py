"""Open the local workerd private fixture on phone and desktop viewports."""
import os
from pathlib import Path
import sys
from urllib.parse import urljoin

from playwright.sync_api import expect, sync_playwright

OUT = Path(".artifacts/christmas-93/screenshots")
ROOT = "family/adventure/"
PHOTO = "a" * 64 + ".webp"


def verify(origin):
    OUT.mkdir(parents=True, exist_ok=True)
    entry = urljoin(origin, ROOT)
    with sync_playwright() as playwright:
        executable = os.getenv("CHRISTMAS_BROWSER_EXECUTABLE")
        options = {"executable_path": executable} if executable else {}
        chromium = playwright.chromium.launch(**options)
        anon = chromium.new_context()
        for target in ["", "book/", "assets/entry.js", "media/" + PHOTO]:
            response = anon.request.get(entry + target)
            assert response.status == 404, target
            assert response.headers["cache-control"] == "private, no-store, max-age=0"
        anon.close()
        for width, height in [(390, 844), (1440, 1000)]:
            context = chromium.new_context(
                viewport={"width": width, "height": height},
                extra_http_headers={"X-Synthetic-Reader": "allowed"},
            )
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(entry)
            expect(page.get_by_text("Synthetic family edition")).to_be_visible()
            expect(page.get_by_role("button", name="Unwrap the gift")).to_be_visible()
            page.get_by_role("link", name="Open the book").click()
            expect(page.get_by_role("heading", name="The Woman Behind the Adventure")).to_be_visible()
            photo = page.get_by_role("img", name='A <test> photo "frame"')
            photo.scroll_into_view_if_needed()
            expect(photo).to_be_visible()
            assert photo.evaluate("(image) => image.complete && image.naturalWidth > 0")
            assert page.locator("audio").evaluate("(player) => player.paused && player.preload === 'none'")
            assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
            page.evaluate("window.scrollTo(0, 0)")
            page.screenshot(path=OUT / f"private-chromium-{width}-chapter.png", full_page=True, animations="disabled")
            page.get_by_role("link", name="Read the letter").click()
            expect(page.get_by_text("Private fixture line")).to_be_visible()
            expect(page.get_by_role("heading", name="Under the Mistletoe")).to_be_focused()
            assert not errors, errors
            context.close()
        chromium.close()


if __name__ == "__main__":
    verify(sys.argv[1])
