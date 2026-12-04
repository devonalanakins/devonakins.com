"""Review the exact public Worker artifact across both production browser engines."""
import argparse
import json
import os
from pathlib import Path
import signal
import shutil
import subprocess
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[2]
out=root/"browser-qa"/"computational"
out.mkdir(exist_ok=True,parents=True)
parser=argparse.ArgumentParser()
parser.add_argument("--engines",nargs="+",default=["chromium","webkit"])
args=parser.parse_args()
live=os.getenv("COMPUTATIONAL_LIVE_ORIGIN")
if live and live!="https://devonakins.com":raise ValueError("Unexpected production hostname")
server=None if live else subprocess.Popen(["node","scripts/january/production-server.mjs"],cwd=root,stdout=subprocess.PIPE,text=True,start_new_session=True)
origin=live or ("https://127.0.0.1:"+server.stdout.readline().strip())
metrics=[]
try:
    with sync_playwright() as driver:
        for engine in args.engines:
            opts={}
            if engine=="chromium" and os.getenv("GITHUB_ACTIONS")!="true":
                opts["executable_path"]=shutil.which("chromium")
            if engine=="webkit" and os.getenv("WEBKIT_EXECUTABLE"):
                opts["executable_path"]=os.environ["WEBKIT_EXECUTABLE"]
            browser=getattr(driver,engine).launch(**opts)
            cold=browser.new_page(ignore_https_errors=not live)
            cold.goto(origin,wait_until="networkidle")
            cold_sample=cold.evaluate("""()=>{const n=performance.getEntriesByType('navigation')[0];return {domMs:n.domContentLoadedEventEnd,loadMs:n.loadEventEnd,transferBytes:performance.getEntriesByType('resource').reduce((s,r)=>s+r.transferSize,n.transferSize)}}""")
            metrics.append(dict(engine=engine,sample="cold",**cold_sample))
            cold.close()
            page=browser.new_page(reduced_motion="reduce",ignore_https_errors=not live)
            errors=[]
            page.on("pageerror",lambda e: errors.append(str(e)))
            for width in [320,390,430,768,1024,1440,1920]:
                page.set_viewport_size({"width":width,"height":900})
                for theme in ["light","dark"]:
                    page.emulate_media(color_scheme=theme)
                    for path in ["/","/work/","/developer/","/research/psychopharmacology/?h=2","/studio/","/index/","/contact/","/resume/","/podcast/","/watch/","/courses/","/setup/","/about/"]:
                        assert page.goto(origin+path).ok,path
                        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(engine,width,path)
                    page.goto(origin)
                    if width in (390,1440):
                        page.screenshot(path=out/f"{engine}-{width}-{theme}.png",full_page=True)
                        page.goto(origin+"/developer/")
                        page.screenshot(path=out/f"{engine}-developer-{width}-{theme}.png",full_page=True)
                        page.goto(origin+"/resume/")
                        page.screenshot(path=out/f"{engine}-resume-{width}-{theme}.png",full_page=True)
                        page.goto(origin+"/podcast/")
                        page.screenshot(path=out/f"{engine}-podcast-{width}-{theme}.png",full_page=True)
                        page.goto(origin)
                    values=page.evaluate("""() => {const n=performance.getEntriesByType('navigation')[0];return {domMs:n.domContentLoadedEventEnd,loadMs:n.loadEventEnd,transferBytes:performance.getEntriesByType('resource').reduce((s,r)=>s+r.transferSize,n.transferSize)}}""")
                    metrics.append(dict(engine=engine,width=width,theme=theme,**values))
            # Shared appearance is retained across the new and legacy page renderers.
            page.goto(origin)
            page.locator("[data-portfolio-appearance]").select_option("dark")
            assert page.locator("html").get_attribute("data-theme")=="dark"
            page.goto(origin+"/resume/")
            assert page.locator("html").get_attribute("data-theme")=="dark"
            assert page.locator("[data-lab-theme-select]").first.input_value()=="dark"
            page.locator("[data-lab-theme-select]").first.select_option("light")
            page.goto(origin+"/developer/")
            assert page.locator("html").get_attribute("data-theme")=="light"
            assert page.locator("[data-portfolio-appearance]").input_value()=="light"
            page.locator("[data-portfolio-appearance]").select_option("system")
            # Native disclosure must work on phone widths without a JavaScript menu.
            page.set_viewport_size({"width":390,"height":844})
            page.goto(origin)
            menu=page.locator(".mobile-menu summary")
            assert menu.is_visible()
            assert not page.locator(".mobile-menu nav").is_visible()
            menu.focus();page.keyboard.press("Enter")
            assert page.locator(".mobile-menu nav").is_visible()
            page.locator(".mobile-menu nav").get_by_role("link",name="Engineering").click()
            assert page.url.endswith("/work/")
            assert page.locator("#apple-development").is_visible()
            page.get_by_role("link",name="Developer & product lab",exact=True).click()
            assert page.url.endswith("/developer/")
            assert page.get_by_role("heading",name="Developer ecosystem.").is_visible()
            assert page.locator('a[href="https://developer.apple.com/programs/"]').count()==1
            page.goto(origin);page.keyboard.press("Tab");assert page.locator(":focus").inner_text()=="Skip to content"
            page.keyboard.press("Enter");assert page.locator(":focus").get_attribute("id")=="main"
            assert page.get_by_role("heading",name="Open Lab Live.").is_visible()
            for name,route in [("Podcast","/podcast/"),("Live channel","/live/"),("Watch","/watch/")]:
                assert page.locator(".showcase-links").get_by_role("link",name=name,exact=True).get_attribute("href")==route
            preview_slider=page.get_by_role("slider")
            preview_slider.focus();preview_slider.press("End")
            assert "6.25%" in preview_slider.get_attribute("aria-valuetext")
            page.get_by_role("button",name="Reset time").click()
            assert "50.00%" in preview_slider.get_attribute("aria-valuetext")
            page.get_by_role("link",name="Explore Merit",exact=False).click()
            assert page.url.endswith("/work/merit/")
            page.goto(origin)
            page.get_by_role("link",name="Open the model").click()
            page.get_by_role("link",name="Half-life 2",exact=True).click()
            slider=page.get_by_role("slider");slider.focus();slider.press("End")
            assert "25.00%" in slider.get_attribute("aria-valuetext")
            page.get_by_role("button",name="Reset time").click()
            assert "70.71%" in slider.get_attribute("aria-valuetext")
            page.goto(origin+"/index/");page.get_by_label("Search titles").fill("merit")
            assert page.locator("#directory li:visible").count()==1
            page.goto(origin+"/studio/");page.get_by_role("link",name="Observatory",exact=True).click()
            assert page.url.endswith("/research/grainit/")
            page.goto(origin+"/contact/");assert page.locator('a[href="mailto:hello@devonakins.com"]').count()
            page.goto(origin+"/resume/")
            with page.expect_download() as transfer:page.locator("a[download]").first.click()
            assert transfer.value.path().read_bytes().startswith(b"%PDF-")
            axe=(root/"node_modules/axe-core/axe.min.js").read_text()
            for path in ["/","/studio/","/research/psychopharmacology/","/index/","/contact/","/work/","/developer/"]:
                page.goto(origin+path);page.evaluate(axe)
                violations=page.evaluate("""async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(v=>v.id)""")
                assert not violations,(path,violations)
            offline=browser.new_page(java_script_enabled=False,ignore_https_errors=not live)
            offline.route("**/portrait.webp",lambda route:route.abort())
            offline.set_viewport_size({"width":390,"height":844})
            offline.goto(origin)
            offline.locator(".mobile-menu summary").click()
            assert offline.locator(".mobile-menu nav").is_visible()
            offline.locator(".mobile-menu summary").click()
            assert not offline.get_by_role("slider").is_visible()
            assert offline.get_by_role("heading",name="Open Lab Live.").is_visible()
            offline.get_by_role("link",name="Open the model").click()
            offline.get_by_role("link",name="Half-life 2",exact=True).click()
            assert "25.00%" in offline.locator("main").inner_text()
            assert not errors,errors
            browser.close()
    (out/"performance.json").write_text(json.dumps(metrics,indent=2))
    print(f"Passed seven widths, light and dark, interactions and offline-resource fallback for {args.engines}.")
finally:
    if server:
        os.killpg(server.pid,signal.SIGTERM);server.wait()
