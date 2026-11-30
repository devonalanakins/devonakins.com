"""Run the built synthetic scrapbook through a real browser, without an external server."""
import argparse
from datetime import datetime
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / ".artifacts/christmas-93/site"
AXE = ROOT / "node_modules/axe-core/axe.min.js"
FIRST = "#the-woman-behind-the-adventure"
WISHLIST = "#adventures-yet-to-come"
LAST = "#under-the-mistletoe"


class PreviewHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def no_overflow(page):
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), page.url


def axe(page):
    page.add_script_tag(path=AXE)
    violations = page.evaluate("""
        async () => (await axe.run({runOnly: {type: 'tag',
          values: ['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations
          .map(({id, nodes}) => [id, nodes.map(node => node.target)])
    """)
    assert not violations, violations


def screenshots_and_layout(browser, origin, out, engine):
    for width, height in [(320, 740), (390, 844), (768, 900), (844, 390), (1440, 1000)]:
        options = {"viewport": {"width": width, "height": height}}
        if width <= 390:
            options["has_touch"] = True
            if engine == "webkit":
                options["is_mobile"] = True
        context = browser.new_context(**options)
        page = context.new_page()
        errors, external = [], []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("request", lambda request: external.append(request.url) if not request.url.startswith(origin + "/") else None)
        page.goto(origin + "/")
        expect(page.get_by_role("button", name="Unwrap the gift")).to_be_visible()
        no_overflow(page)
        if width in (390, 1440):
            axe(page)
            page.screenshot(path=out / f"{engine}-{width}-gift.png", full_page=True, animations="disabled")
        page.get_by_role("link", name="Open the book").click()
        expect(page.get_by_role("heading", name="The Woman Behind the Adventure")).to_be_visible()
        no_overflow(page)
        if width in (390, 1440):
            axe(page)
            page.screenshot(path=out / f"{engine}-{width}-chapter.png", full_page=True, animations="disabled")
        for link in page.get_by_role("navigation", name="Chapters").get_by_role("link").all():
            link.click()
            expect(page.locator("article.spread:visible")).to_have_count(1)
            no_overflow(page)
        expect(page.get_by_text("Christmas dedication" if origin.endswith("/christmas") else "Sample letter", exact=True)).to_be_visible()
        if width in (390, 1440):
            page.evaluate("window.scrollTo(0, 0)")
            axe(page)
            page.screenshot(path=out / f"{engine}-{width}-letter.png", full_page=True, animations="disabled")
        assert not errors and not external, {"page_errors": errors, "network": external}
        context.close()


def interactions(browser, origin, out, engine):
    page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True)
    # The dedicated diorama suite exercises the actual GPU. Keep the pause and
    # history assertions here independent of software-WebGL render speed.
    page.add_init_script("window.WebGL2RenderingContext = undefined")
    page.goto(origin + "/")
    unwrap = page.get_by_role("button", name="Unwrap the gift")
    sound = page.get_by_role("button", name="Sound", exact=True)
    pause = page.get_by_role("button", name="Pause effects")
    public = origin.endswith("/christmas")
    if public:
        page.route("https://embed.music.apple.com/**", lambda route: route.fulfill(
            content_type="text/html", body="<html lang='en'><title>Provider fixture</title><body>Provider fixture</body></html>"
        ))
        expect(sound).to_have_count(0)
        expect(page.get_by_role("button", name="Unwrap with music")).to_have_count(0)
        expect(page.locator("iframe")).to_have_count(0)
    else:
        expect(sound).to_have_attribute("aria-pressed", "false")
        sound.click()
        expect(sound).to_have_attribute("aria-pressed", "true")
    if public:
        page.get_by_text("Scene effects", exact=True).click()
        page.evaluate("window.revealDocument = document")
    unwrap.click()
    expect(unwrap).to_have_attribute("aria-disabled", "true")
    pause.click()
    expect(pause).to_have_attribute("aria-pressed", "true")
    assert page.locator(".ribbon").evaluate("(node) => getComputedStyle(node).animationPlayState") == "paused"
    page.wait_for_timeout(2400)
    expect(unwrap).to_be_visible()
    if not public:
        sound.click()
        expect(sound).to_have_attribute("aria-pressed", "false")
    pause.click()
    page.wait_for_url("**/book/" + FIRST)
    title = page.get_by_role("heading", name="The Woman Behind the Adventure")
    expect(title).to_be_visible()
    if public:
        assert page.evaluate("window.revealDocument === document")
        track = page.locator("[data-gift-track]")
        frame = track.locator("iframe")
        expect(track).to_have_attribute("open", "")
        expect(frame).to_have_count(1)
        expect(frame).to_have_attribute("src", "https://embed.music.apple.com/us/album/if-you-cant-hang/1675488719?i=1675488723")
        expect(page.locator(".cosmic-inscription blockquote")).to_contain_text("You are the most beautiful girl in the world and I love you through m87 and back")
    page.get_by_role("link", name="Next page").click()
    expect(page.get_by_role("heading", name="How Our Story Began")).to_be_focused()
    if public:
        expect(frame).to_have_count(1)
        track.locator("summary").click()
        expect(frame).to_have_count(0)
    page.go_back()
    expect(title).to_be_visible()
    if public:
        title.evaluate("""el => {
          for (const [type, x] of [['pointerdown', 300], ['pointerup', 140]]) {
            el.dispatchEvent(new PointerEvent(type, {
              bubbles: true, pointerType: 'touch', isPrimary: true,
              pointerId: 25, clientX: x, clientY: 250
            }));
          }
        }""")
        expect(page.get_by_role("heading", name="How Our Story Began")).to_be_focused()
        page.keyboard.press("ArrowLeft")
        expect(title).to_be_focused()

    page.locator("article.spread:visible summary").click()
    keep = page.get_by_role("button", name="Keep the gold star")
    keep.click()
    expect(keep).to_have_attribute("aria-pressed", "true")
    collection_button = page.get_by_role("button", name="Keepsakes 1")
    collection_button.focus()
    page.keyboard.press("Enter")
    dialog = page.get_by_role("dialog", name="Keepsakes")
    expect(dialog).to_be_visible()
    expect(dialog.get_by_text("The gold star", exact=True)).to_be_visible()
    expect(dialog.get_by_role("button", name="Close")).to_be_focused()
    page.keyboard.press("Tab")
    assert page.evaluate("!document.activeElement || document.activeElement === document.body || document.activeElement.closest('dialog') !== null")
    axe(page)
    page.keyboard.press("Escape")
    expect(dialog).not_to_be_visible()
    expect(collection_button).to_be_focused()
    collection_button.click()
    dialog.get_by_role("button", name="Close").click()
    expect(collection_button).to_be_focused()

    page.get_by_role("navigation", name="Chapters").get_by_role("link", name="Adventures Yet to Come").click()
    idea = page.get_by_role("button", name="Play a game together")
    idea.click()
    bookmark = page.get_by_role("button", name="Bookmark page")
    bookmark.click()
    expect(bookmark).to_have_attribute("aria-pressed", "true")
    page.reload()
    expect(idea).to_have_attribute("aria-pressed", "true")
    expect(bookmark).to_have_attribute("aria-pressed", "true")
    expect(collection_button).to_be_visible()
    page.get_by_role("link", name="M87 dedication" if public else "Read the letter").click()
    expect(page.get_by_role("heading", name="Through M87 and Back" if public else "Under the Mistletoe")).to_be_focused()
    page.get_by_role("link", name="Close book").click()
    expect(unwrap).to_be_visible()
    page.get_by_role("link", name="Resume bookmarked page").click()
    assert page.url.endswith(WISHLIST)
    expect(idea).to_be_visible()
    idea.click()
    bookmark.click()
    expect(idea).to_have_attribute("aria-pressed", "false")
    expect(bookmark).to_have_attribute("aria-pressed", "false")
    page.get_by_role("link", name="Close book").click()
    page.get_by_role("link", name="Go straight to the letter").click()
    assert page.url.endswith(LAST)
    expect(page.get_by_text("Christmas dedication" if origin.endswith("/christmas") else "Sample letter", exact=True)).to_be_visible()

    page.get_by_role("link", name="Close book").click()
    unwrap.click()
    page.get_by_role("link", name="Open the book").click()
    expect(title).to_be_visible()
    page.go_back()
    expect(unwrap).not_to_have_attribute("aria-disabled", "true")
    page.close()

    page = browser.new_page(viewport={"width": 1440, "height": 1000})
    # This capture deliberately tests the CSS fallback. The WebGL suite covers
    # the 3D reveal without competing for the same software-renderer timing.
    page.add_init_script("window.WebGL2RenderingContext = undefined")
    page.goto(origin + "/")
    if public:
        page.get_by_text("Scene effects", exact=True).click()
    page.evaluate("""() => {
      document.querySelector('[data-unwrap]').click();
      setTimeout(() => document.querySelector('[data-motion]').click(), 4200);
    }""")
    expect(page.get_by_role("button", name="Pause effects")).to_have_attribute("aria-pressed", "true", timeout=9000)
    assert page.locator(".gift-cover").evaluate("(node) => parseFloat(getComputedStyle(node).opacity) > .95")
    page.screenshot(path=out / f"{engine}-1440-reveal.png")
    page.close()


def christmas_clock(browser, origin):
    page = browser.new_page(reduced_motion="reduce", timezone_id="America/New_York")
    page.clock.install(time=datetime.fromisoformat("2026-12-24T23:59:56-05:00"))
    page.clock.pause_at(datetime.fromisoformat("2026-12-24T23:59:57-05:00"))
    page.goto(origin + "/")
    timer = page.get_by_role("timer", name="Time until Christmas")
    expect(timer).to_be_visible()
    expect(timer.locator("[data-unit]").last).to_have_text("03")
    page.clock.run_for(1500)
    expect(timer.locator("[data-unit]").last).to_have_text("02")
    page.clock.run_for(1510)
    expect(page.get_by_text("Merry Christmas!")).to_be_visible()
    expect(timer).not_to_be_visible()
    page.clock.set_fixed_time(datetime.fromisoformat("2026-12-26T12:00:00-05:00"))
    page.clock.run_for(1005)
    expect(page.locator("[data-countdown] time")).to_have_attribute("datetime", "2027-12-25")
    expect(timer).to_be_visible()
    public = origin.endswith("/christmas")
    if not public:
        shelf = page.get_by_role("region", name="My game shelf")
        editor = shelf.get_by_text("Hammer Editor", exact=True)
        editor.click()
        expect(shelf.get_by_text("Building in Hammer", exact=False)).to_be_visible()
    page.get_by_role("link", name="Go straight to the letter").click()
    expect(page.get_by_role("heading", name="Through M87 and Back" if public else "Under the Mistletoe")).to_be_visible()
    page.close()


def fallbacks(browser, origin):
    page = browser.new_page(reduced_motion="reduce")
    page.route("https://embed.music.apple.com/**", lambda route: route.abort())
    page.goto(origin + "/")
    page.get_by_role("button", name="Unwrap the gift").click()
    page.wait_for_url("**/book/" + FIRST, timeout=1800)
    assert page.locator(".recto:visible").evaluate("(node) => getComputedStyle(node).animationName") == "none"
    page.close()

    page = browser.new_page()
    page.add_init_script("""
        window.AudioContext = undefined;
        window.webkitAudioContext = undefined;
        if (window.HTMLDialogElement) HTMLDialogElement.prototype.showModal = undefined;
        Storage.prototype.getItem = () => { throw new Error('blocked'); };
        Storage.prototype.setItem = () => { throw new Error('blocked'); };
        HTMLCanvasElement.prototype.getContext = () => null;
    """)
    page.route("**/*.webp", lambda route: route.abort())
    page.goto(origin + "/")
    expect(page.get_by_role("button", name="Sound", exact=True)).not_to_be_visible()
    page.get_by_role("link", name="Open the book").click()
    expect(page.get_by_role("button", name="Keepsakes")).not_to_be_visible()
    page.get_by_role("button", name="Bookmark page").click()
    expect(page.get_by_role("status")).to_contain_text("until you leave")
    page.get_by_role("link", name="M87 dedication" if origin.endswith("/christmas") else "Read the letter").click()
    expect(page.get_by_text("Christmas dedication" if origin.endswith("/christmas") else "Sample letter", exact=True)).to_be_visible()
    page.close()

    page = browser.new_page(java_script_enabled=False, viewport={"width": 320, "height": 740})
    page.goto(origin + "/")
    expect(page.get_by_role("button", name="Unwrap the gift")).not_to_be_visible()
    expect(page.locator("[data-countdown] time")).to_have_text("December 25")
    page.get_by_role("link", name="Go straight to the letter").click()
    expect(page.get_by_text("Christmas dedication" if origin.endswith("/christmas") else "Sample letter", exact=True)).to_be_visible()
    expect(page.locator("article.spread:visible")).to_have_count(6)
    page.get_by_role("navigation", name="Chapters").get_by_role("link", name="The Woman Behind the Adventure").click()
    expect(page.get_by_text("Discover a keepsake", exact=True).first).to_be_visible()
    no_overflow(page)
    page.close()


def florida_snow(browser, origin, out, engine):
    site = origin.removesuffix("/christmas")
    context = browser.new_context(viewport={"width": 1440, "height": 1000})
    page = context.new_page()
    page.goto(site + "/")
    snow = page.locator("[data-florida-snow]")
    toggle = page.get_by_role("button", name="Snowfall")
    expect(toggle).to_have_attribute("aria-pressed", "true")
    assert snow.get_attribute("aria-hidden") == "true"
    assert snow.evaluate("(node) => getComputedStyle(node).pointerEvents") == "none"
    assert snow.locator("i").first.evaluate("(node) => getComputedStyle(node).animationName") == "florida-flurry"
    postcard = page.get_by_role("region", name="Snow under the palm trees.")
    expect(postcard).to_be_visible()
    card = postcard.bounding_box()
    # Font metrics differ between the pinned Chromium and WebKit runners.
    assert card and card["width"] > 1000 and card["width"] / card["height"] > 1.8, card
    assert postcard.evaluate(r"""async (card) => {
        const url = getComputedStyle(card).backgroundImage.match(/url\("(.+?)"\)/)?.[1];
        return !!url && (await fetch(url)).ok;
    }""")
    postcard.screenshot(path=out / f"{engine}-florida-postcard-desktop.png")
    toggle.click()
    expect(snow).not_to_be_visible()
    for route in ["/work/", "/watch/", "/live/", "/christmas/", "/christmas/book/"]:
        page.goto(site + route)
        expect(toggle).to_have_attribute("aria-pressed", "false")
        expect(snow).not_to_be_visible()
    page.goto(site + "/watch/")
    toggle.focus()
    page.keyboard.press("Space")
    expect(toggle).to_have_attribute("aria-pressed", "true")
    expect(snow.locator("i")).to_have_count(28)
    page.emulate_media(reduced_motion="reduce")
    expect(snow).not_to_be_visible()
    expect(toggle).to_be_disabled()
    page.emulate_media(reduced_motion="no-preference")
    expect(toggle).to_be_enabled()
    expect(toggle).to_have_attribute("aria-pressed", "true")
    context.close()

    phone = browser.new_page(viewport={"width": 320, "height": 740}, has_touch=True)
    phone.goto(site + "/")
    expect(phone.locator("[data-florida-snow] i:visible")).to_have_count(16)
    no_overflow(phone)
    phone.get_by_role("region", name="Snow under the palm trees.").screenshot(
        path=out / f"{engine}-florida-postcard-mobile.png"
    )
    phone.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--engine", choices=["chromium", "webkit"], required=True)
    parser.add_argument("--executable")
    parser.add_argument("--public-build", action="store_true")
    parser.add_argument("--out", type=Path, default=ROOT / ".artifacts/christmas-93/screenshots")
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    directory = ROOT / "dist" if args.public_build else SITE
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(PreviewHandler, directory=directory)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        origin = f"http://127.0.0.1:{server.server_port}" + ("/christmas" if args.public_build else "")
        try:
            with sync_playwright() as playwright:
                engine = getattr(playwright, args.engine)
                launch = {"executable_path": args.executable} if args.executable else {}
                browser = engine.launch(**launch)
                try:
                    screenshots_and_layout(browser, origin, args.out, args.engine)
                    interactions(browser, origin, args.out, args.engine)
                    christmas_clock(browser, origin)
                    fallbacks(browser, origin)
                    if args.public_build:
                        florida_snow(browser, origin, args.out, args.engine)
                    print(f"{args.engine} {browser.version}: layouts at 320/390/768/844/1440 px, axe, interaction, motion, storage and no-JS checks passed")
                finally:
                    browser.close()
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
