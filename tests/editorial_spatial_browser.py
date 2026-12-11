"""Exercise real WebGL, visibility, teardown and fallback in the packaged site."""
import json
from pathlib import Path
from statistics import median
from time import perf_counter

from playwright.sync_api import expect


def run_spatial(browser, origin, out: Path, engine):
    """Use a real software GPU where available. WebGL-denied is a separate contract."""
    samples = {}
    capability = browser.new_page(ignore_https_errors=True)
    capability.goto(origin + "/about/")
    supported = capability.evaluate("""() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      return Boolean(gl);
    }""")
    capability.close()
    if engine == "chromium":
        assert supported, "Chromium software WebGL2 is required for the spatial gate"
    scenarios = (
        ("hero", "/", {"width": 1440, "height": 970}, "Explore the lattice in 3D", "Close 3D"),
        ("research", "/research/", {"width": 390, "height": 844}, "Spatial view", "Return to 2D"),
    )
    for kind, path, viewport, title, close_label in scenarios if supported else ():
        context = browser.new_context(ignore_https_errors=True, viewport=viewport, color_scheme="dark",
                                      has_touch=kind == "research", record_video_dir=out / "spatial-clips")
        context.add_init_script("""
          window.spatialTest = {draws: 0, created: 0, losses: 0, frames: []};
          const getContext = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function(type, ...args) {
            const context = getContext.call(this, type, ...args);
            if (context && type === 'webgl2') {
              window.spatialTest.created++;
              this.addEventListener('webglcontextlost', () => window.spatialTest.losses++, {once:true});
              const clear = context.clear;
              context.clear = function(...args) {
                window.spatialTest.frames.push(performance.now());
                return clear.apply(this, args);
              };
              for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
                const draw = context[name];
                context[name] = function(...args) {
                  window.spatialTest.draws++;
                  return draw.apply(this, args);
                };
              }
            }
            return context;
          };
        """)
        page = context.new_page()
        downloads = []
        page.on("request", lambda request: downloads.append(request.url) if "spatial-renderer-" in request.url else None)
        page.goto(origin + path)
        stage = page.locator("[data-spatial]")
        activate = stage.get_by_role("button", name=title)
        expect(activate).to_be_visible()
        assert not downloads, downloads
        started = perf_counter()
        activate.focus()
        page.keyboard.press("Enter")
        expect(stage).to_have_attribute("data-spatial-state", "active", timeout=15000)
        activation_ms = round((perf_counter() - started) * 1000, 1)
        canvas = stage.locator("canvas")
        expect(canvas).to_be_visible()
        assert len(downloads) == 1, downloads
        assert page.evaluate("window.spatialTest.created") == 1
        camera = stage.get_by_role("button", name="Rotate right")
        camera.scroll_into_view_if_needed()
        page.wait_for_timeout(350)
        before = canvas.screenshot()
        assert page.evaluate("window.spatialTest.draws") > 0
        page.evaluate("window.spatialTest.frames = []")
        camera.focus()
        page.keyboard.press("Enter")
        page.wait_for_timeout(320)
        timestamps = page.evaluate("window.spatialTest.frames")
        gaps = [round(b - a, 1) for a, b in zip(timestamps, timestamps[1:])]
        assert canvas.screenshot() != before
        idle = page.evaluate("window.spatialTest.draws")
        page.wait_for_timeout(350)
        assert page.evaluate("window.spatialTest.draws") == idle
        if kind == "hero":
            box = canvas.bounding_box()
            x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
            page.mouse.move(x, y)
            previous = canvas.screenshot()
            page.mouse.down()
            page.mouse.move(x + 55, y + 20, steps=6)
            page.mouse.up()
            assert canvas.screenshot() != previous
        if kind == "research":
            slider = page.locator("#lattice-basis")
            top = stage.get_by_role("button", name="Top view")
            top.tap()
            slider.focus()
            for b in range(2, 6):
                expect(page.locator("[data-lattice-reading]")).to_have_text(
                    f"Basis vectors (4, 1) and ({b}, 3). Cell area {12-b} square units."
                )
                if b < 5:
                    page.keyboard.press("ArrowRight")
            page.get_by_role("button", name="Reset basis").tap()
            expect(slider).to_have_value("2")
            page.wait_for_timeout(120)
            assert canvas.screenshot() == before, "Reset did not restore the exact original geometry and camera"
        page.emulate_media(reduced_motion="reduce")
        camera.click()
        page.wait_for_timeout(100)
        stage.locator(".spatial-viewport").screenshot(path=out / f"{engine}-spatial-{kind}.png")
        page.evaluate("window.scrollTo({top:document.documentElement.scrollHeight, behavior:'instant'})")
        page.wait_for_timeout(250)
        offscreen = page.evaluate("window.spatialTest.draws")
        page.wait_for_timeout(350)
        assert page.evaluate("window.spatialTest.draws") == offscreen
        loss_supported = canvas.evaluate("""el => {
          const extension = el.getContext('webgl2').getExtension('WEBGL_lose_context');
          if (extension) extension.loseContext();
          return Boolean(extension);
        }""")
        if loss_supported:
            expect(stage).to_have_attribute("data-spatial-state", "fallback")
            expect(canvas).to_have_count(0)
        else:
            stage.get_by_role("button", name=close_label).click()
        cycles = 20 if engine == "chromium" and kind == "hero" else 2
        for _ in range(cycles):
            activate.click()
            expect(canvas).to_have_count(1)
            expect(stage).to_have_attribute("data-spatial-state", "active")
            stage.get_by_role("button", name=close_label).click()
            expect(canvas).to_have_count(0)
            expect(activate).to_be_focused()
        samples[kind] = {"activation_ms_including_keyboard_and_assertion": activation_ms,
                         "teardown_cycles": cycles, "forced_context_loss": loss_supported,
                         "software_or_hosted_frame_intervals_ms": gaps,
                         "median_frame_interval_ms": median(gaps) if gaps else None,
                         "draw_counters": page.evaluate("""() => {
                           const {frames, ...counters} = window.spatialTest;
                           return counters;
                         }""")}
        activate.click()
        expect(canvas).to_have_count(1)
        page.goto(origin + "/about/")
        page.go_back()
        expect(page.locator("[data-spatial] canvas")).to_have_count(0)
        video = page.video
        context.close()
        video.save_as(out / f"{engine}-spatial-{kind}.webm")
        video.delete()

    fallback = browser.new_context(ignore_https_errors=True, reduced_motion="reduce")
    fallback.add_init_script("""
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        return type === 'webgl2' ? null : original.call(this, type, ...args);
      };
    """)
    page = fallback.new_page()
    page.goto(origin + "/research/#lattice")
    page.get_by_role("button", name="Spatial view").click()
    expect(page.locator("[data-spatial]")).to_have_attribute("data-spatial-state", "fallback")
    expect(page.locator("[data-spatial] svg")).to_be_visible()
    expect(page.locator("#lattice-basis")).to_be_visible()
    fallback.close()

    failed_import = browser.new_context(ignore_https_errors=True)
    page = failed_import.new_page()
    page.route("**/assets/spatial-renderer-*.js", lambda request: request.abort())
    page.goto(origin + "/")
    page.get_by_role("button", name="Explore the lattice in 3D").click()
    expect(page.locator("[data-spatial]")).to_have_attribute("data-spatial-state", "fallback")
    expect(page.locator(".spatial-poster svg")).to_be_visible()
    failed_import.close()
    samples["webgl_available_in_runner"] = supported
    (out / f"{engine}-spatial.json").write_text(json.dumps(samples, indent=2) + "\n")
