"""Review the exact public Worker artifact across both production browser engines."""
import argparse
import json
import os
from pathlib import Path
from urllib.parse import urlsplit
import signal
import shutil
import subprocess
from playwright.sync_api import expect, sync_playwright

root=Path(__file__).resolve().parents[2]
out=Path(os.getenv("COMPUTATIONAL_QA_OUT",root/"browser-qa"/"computational"))
out.mkdir(exist_ok=True,parents=True)
parser=argparse.ArgumentParser()
parser.add_argument("--engines",nargs="+",default=["chromium","webkit"])
parser.add_argument("--skip-screenshots",action="store_true",help="Run the full behavior checks without generating review captures.")
args=parser.parse_args()
live=os.getenv("COMPUTATIONAL_LIVE_ORIGIN")
if live and live!="https://devonakins.com":raise ValueError("Unexpected production hostname")
server=None if live else subprocess.Popen(["node","scripts/january/production-server.mjs"],cwd=root,stdout=subprocess.PIPE,text=True,start_new_session=True)
origin=live or ("https://127.0.0.1:"+server.stdout.readline().strip())
metrics=[]
screens={
    "/":"home", "/work/merit/":"merit", "/developer/":"developer", "/research/":"open-lab",
    "/research/psychopharmacology/?h=2":"learning-model", "/studio/":"studio", "/resume/":"resume",
    "/podcast/":"podcast", "/about/":"about", "/learn/":"learn", "/work/rhen-language/":"project",
    "/fieldnotes/public-evidence/":"fieldnote", "/systems/":"systems", "/live/":"live",
    "/watch/":"watch", "/courses/":"courses", "/setup/":"setup", "/index/":"index",
}
screens.update({"/writing/":"library","/work/":"work","/research/criticality/":"criticality","/research/mathematics/":"proof"})
sizes={390:844,768:1024,1440:900}
required=[*screens,"/work/","/contact/"]
published=subprocess.check_output(["node","--input-type=module","-e", """
import {publicPages} from './src/public-portfolio.mjs';
import {creatorPaths} from './src/professional/creator-pages.mjs';
import {FIELDNOTES} from './src/professional/fieldnotes.mjs';
import {approvedLaboratoryProjects} from './src/publication-manifest.mjs';
console.log(JSON.stringify([...new Set([...publicPages,...creatorPaths,...Object.keys(FIELDNOTES),
  ...approvedLaboratoryProjects.map(({slug})=>'/work/'+slug+'/'),'/portfolio/','/listening/','/systems/'])]));
"""],cwd=root,text=True)
remaining = [path for path in json.loads(published) if path not in required and path != "/research/psychopharmacology/"]
release=json.loads((root/".release/release.json").read_text())
if os.getenv("EXPECTED_COMMIT"):
    assert release["commit"]==os.environ["EXPECTED_COMMIT"], release

def timings(page):
    return page.evaluate("""() => {
      const n=performance.getEntriesByType('navigation')[0];
      return {domMs:n.domContentLoadedEventEnd,loadMs:n.loadEventEnd,
        transferBytes:n.transferSize ?? null, resourceCount:performance.getEntriesByType('resource').length,
        resourceTransferBytes:performance.getEntriesByType('resource').map(r=>r.transferSize).filter(Number.isFinite).reduce((a,b)=>a+b,0)}
    }""")

def verify_document(page, url, etags):
    response=page.goto(url)
    assert response is not None, url
    status=response.status
    etag=response.header_value("etag")
    if status==200:
        etags[url]=etag
    else:
        # WebKit exposes the wire status for a conditional navigation. A 304
        # is valid only after this context has received the same representation.
        assert status==304 and etag and etags.get(url)==etag, (url,status,etag)
    assert page.url==url, (url,page.url)
    assert page.locator("main").count()==1 and page.locator("main h1:visible").count()==1, (url,status)
    expected="https://devonakins.com"+urlsplit(url).path
    assert page.locator("link[rel=canonical]").get_attribute("href")==expected, (url,status)
    if urlsplit(url).path=="/systems/":
        assert page.locator("main h1").evaluate("(h)=>h.scrollWidth <= h.clientWidth + 1"), (url,status)
        assert page.locator("main [data-public-github-feed]").count()==0
    if urlsplit(url).path=="/resume/":
        assert page.get_by_role("heading",name="Devon Alan Akins",exact=True).is_visible()
        assert page.locator("a[download]").first.get_attribute("href")=="/professional/devon-akins-resume.pdf"
        expect(page.locator(".pc-resume-portrait")).to_be_visible()
    return status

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
            assert cold.goto(origin+"/",wait_until="networkidle").status==200
            assert cold.request.get(origin+"/_health").json()["commit"]==release["commit"]
            cold_sample=timings(cold)
            cold.reload(wait_until="networkidle")
            metrics.extend([dict(engine=engine,sample="cold",**cold_sample),dict(engine=engine,sample="warm",**timings(cold))])
            cold.close()
            page=browser.new_context(reduced_motion="reduce",ignore_https_errors=not live).new_page()
            errors=[]
            page.on("pageerror",lambda e: errors.append(str(e)))
            # Shared appearance is retained across the new and legacy page renderers.
            page.goto(origin)
            page.locator(".pf-header [data-portfolio-appearance]").select_option("dark")
            assert page.locator("html").get_attribute("data-theme")=="dark"
            page.goto(origin+"/resume/")
            assert page.locator("html").get_attribute("data-theme")=="dark"
            assert page.locator(".pf-header [data-lab-theme-select]").input_value()=="dark"
            page.locator(".pf-header [data-lab-theme-select]").select_option("light")
            page.goto(origin+"/developer/")
            assert page.locator("html").get_attribute("data-theme")=="light"
            assert page.locator(".pf-header [data-portfolio-appearance]").input_value()=="light"
            another=page.context.new_page()
            another.goto(origin+"/work/merit/")
            assert another.locator("html").get_attribute("data-theme")=="light"
            page.locator(".pf-header [data-portfolio-appearance]").select_option("system")
            expect(another.locator("html")).to_have_attribute("data-theme-preference","system")
            page.emulate_media(color_scheme="dark")
            expect(page.locator("html")).to_have_attribute("data-theme","dark")
            page.emulate_media(color_scheme="light")
            expect(page.locator("html")).to_have_attribute("data-theme","light")
            another.close()
            unavailable=browser.new_page(color_scheme="dark",ignore_https_errors=not live)
            unavailable.add_init_script("Object.defineProperty(window, 'localStorage', {get(){throw new Error('Storage unavailable')}})")
            unavailable.goto(origin+"/")
            assert unavailable.locator("html").get_attribute("data-theme")=="dark"
            unavailable.locator(".pf-header select").select_option("light")
            assert unavailable.locator("html").get_attribute("data-theme")=="light"
            unavailable.close()
            # Native disclosure must work on phone widths without a JavaScript menu.
            page.set_viewport_size({"width":390,"height":844})
            page.goto(origin)
            # Compact tab navigation keeps four readable destinations; all others remain in Browse.
            assert page.locator(".pf-primary a:visible").count()==4
            assert page.locator(".pf-primary a:visible").all_text_contents()==["Work","Research","Writing","Résumé"]
            assert page.locator(".pf-portrait").evaluate("(el)=>getComputedStyle(el).clipPath===\"none\"")
            # Validate actual image decoding and density-selected first-party sources.
            for density in (1, 3):
                photo=browser.new_page(viewport={"width":390,"height":844},device_scale_factor=density,ignore_https_errors=not live)
                try:
                    assert photo.goto(origin+"/").status==200
                    portrait=photo.locator(".pf-portrait")
                    expect(portrait).to_be_visible()
                    assert portrait.evaluate("async e => { await e.decode(); return e.complete && e.naturalWidth > 0 && e.naturalHeight > 0 }"), (engine,density)
                    selected=portrait.evaluate("(e)=>new URL(e.currentSrc).pathname")
                    assert selected in ("/professional/devon-portrait.avif","/professional/devon-portrait-hd.avif"), (engine,density,selected)
                    # HTML leaves srcset candidate selection to the browser.
                    # Verify the declared sources, then decode both original assets
                    # without srcset's density-corrected natural dimensions.
                    assert portrait.get_attribute("srcset")=="/professional/devon-portrait.avif 540w, /professional/devon-portrait-hd.avif 1080w"
                    if density==1:
                        for asset,width,height in [
                            ("/professional/devon-portrait.avif",540,720),
                            ("/professional/devon-portrait-hd.avif",1080,1440),
                        ]:
                            response=photo.request.get(origin+asset)
                            assert response.status==200 and response.headers.get("content-type","").split(";")[0]=="image/avif", (engine,asset,response.status)
                            dimensions=photo.evaluate("""async url => {
                                const img=new Image();
                                img.src=url;
                                await img.decode();
                                return [img.naturalWidth,img.naturalHeight];
                            }""",origin+asset)
                            assert dimensions==[width,height], (engine,asset,dimensions)
                    print(f"{engine}: portrait decoded at requested DPR {density}; actual DPR {photo.evaluate('devicePixelRatio')}; source {selected}",flush=True)
                    assert photo.goto(origin+"/resume/").status==200
                    headshot=photo.locator(".pc-resume-portrait")
                    expect(headshot).to_be_visible()
                    assert headshot.get_attribute("src")=="/professional/devon-resume-headshot.webp"
                    assert headshot.evaluate("async e => { await e.decode(); return e.naturalWidth === 660 && e.naturalHeight === 660 }"), (engine,density)
                finally:
                    photo.close()
            # Large text must reflow without pushing controls beyond the viewport.
            for enlarged_width in (320,390,768,1440):
                page.set_viewport_size({"width":enlarged_width,"height":900})
                page.evaluate('document.documentElement.style.fontSize="200%"')
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (engine,enlarged_width)
            page.evaluate('document.documentElement.style.removeProperty("font-size")')
            page.set_viewport_size({"width":390,"height":844})
            menu=page.locator(".mobile-menu summary")
            assert menu.is_visible()
            assert not page.locator(".mobile-menu nav").is_visible()
            menu.focus();page.keyboard.press("Enter")
            assert page.locator(".mobile-menu nav").is_visible()
            assert page.locator(".mobile-menu nav").get_by_role("link",name="Developer",exact=True).is_visible()
            assert page.locator(".mobile-menu nav").get_by_role("link",name="About",exact=True).is_visible()
            page.keyboard.press("Escape")
            assert menu.evaluate("(el)=>el===document.activeElement")
            assert not page.locator(".mobile-menu nav").is_visible()
            page.keyboard.press("Enter")
            assert page.locator(".mobile-menu nav").is_visible()
            page.locator(".mobile-menu nav").get_by_role("link",name="Work",exact=True).click()
            expect(page).to_have_url(origin+"/work/")
            expect(page.locator("#apple-development")).to_be_visible()
            expect(page.locator("#apple-development").get_by_role("link",name="Developer & product lab",exact=True)).to_be_visible()
            page.go_back()
            assert page.url==origin+"/"
            page.go_forward()
            assert page.url==origin+"/work/"
            page.get_by_role("link",name="Developer & product lab",exact=True).click()
            expect(page).to_have_url(origin+"/developer/")
            expect(page.get_by_role("heading",name="Developer ecosystem.")).to_be_visible()
            assert page.locator('a[href="https://developer.apple.com/programs/"]').count()==1
            page.goto(origin);page.keyboard.press("Tab");assert page.locator(":focus").inner_text()=="Skip to content"
            page.keyboard.press("Enter");assert page.locator(":focus").get_attribute("id")=="main"
            assert page.get_by_text("Software Developer & Independent Researcher",exact=True).is_visible()
            page.get_by_role("link",name="Merit",exact=True).click()
            assert page.url.endswith("/work/merit/")
            page.goto(origin+"/research/psychopharmacology/")
            page.get_by_role("link",name="Half-life 2",exact=True).click()
            current_preset=page.locator('.presets [aria-current="true"]')
            expect(current_preset).to_have_text("Half-life 2")
            assert current_preset.evaluate("(e)=>getComputedStyle(e).backgroundColor") != page.get_by_role("link",name="Half-life 0.5",exact=True).evaluate("(e)=>getComputedStyle(e).backgroundColor")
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
            assert page.get_by_role("heading",name="Devon Alan Akins").is_visible()
            assert page.locator("link[rel=canonical]").get_attribute("href")=="https://devonakins.com/resume/"
            page.get_by_role("link",name="View online").click()
            assert page.url.endswith("#resume-details")
            page.emulate_media(media="print")
            assert not page.locator(".pf-header").is_visible()
            assert page.get_by_role("heading",name="Professional experience").is_visible()
            page.emulate_media(media="screen")
            with page.expect_download() as transfer:page.locator("a[download]").first.click()
            assert transfer.value.path().read_bytes().startswith(b"%PDF-")
            axe=(root/"node_modules/axe-core/axe.min.js").read_text()
            for theme in ["light","dark"]:
                page.emulate_media(color_scheme=theme)
                for path in screens:
                    page.goto(origin+path)
                    page.evaluate(axe)
                    violations=page.evaluate("""async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])""")
                    assert not violations,(engine,theme,path,violations)
            offline=browser.new_page(java_script_enabled=False,ignore_https_errors=not live)
            offline.route("**/devon-portrait*.avif",lambda route:route.abort())
            offline.route("**/portfolio/*.webp",lambda route:route.abort())
            offline.set_viewport_size({"width":390,"height":844})
            offline.goto(origin)
            assert offline.get_by_role("link",name="View résumé",exact=True).is_visible()
            assert not offline.locator(".pf-appearance").is_visible()
            offline.locator(".mobile-menu summary").click()
            assert offline.locator(".mobile-menu nav").is_visible()
            offline.locator(".mobile-menu summary").click()
            assert not offline.get_by_role("slider").is_visible()
            assert offline.get_by_role("heading",name="Selected work").is_visible()
            offline.goto(origin+"/research/psychopharmacology/")
            offline.get_by_role("link",name="Half-life 2",exact=True).click()
            assert "25.00%" in offline.locator("main").inner_text()
            for alias,canonical in [("/resume","/resume/"),("/work/aiei/","/work/merit/"),("/work/isl/","/work/rhen-language/")]:
                response=page.request.get(origin+alias,max_redirects=0)
                assert response.status==308 and response.headers["location"].endswith(canonical), alias
            assert not errors,errors
            page.context.close()
            # The revalidation matrix starts with an empty HTTP cache. Its first
            # request to each path supplies the ETag for later conditional reads.
            page=browser.new_context(reduced_motion="reduce",ignore_https_errors=not live).new_page()
            page.on("pageerror",lambda e: errors.append(str(e)))
            etags={}
            for width in [320,390,430,768,1024,1440,1920]:
                height=sizes.get(width,900)
                page.set_viewport_size({"width":width,"height":height})
                for theme in ["light","dark"]:
                    page.emulate_media(color_scheme=theme)
                    paths=required+remaining if width in (320,1440) else required
                    for path in paths:
                        status=verify_document(page,origin+path,etags)
                        dimensions=page.evaluate("""() => ({
                          width:innerWidth,scrollWidth:document.documentElement.scrollWidth,
                          scrollHeight:document.documentElement.scrollHeight,appearance:document.documentElement.dataset.theme,
                          selected: Array.from(document.querySelectorAll('.pf-primary [aria-current]')).map(a=>a.getAttribute('href'))
                        })""")
                        assert dimensions["scrollWidth"]<=width, (engine,width,theme,path,dimensions)
                        assert dimensions["appearance"]==theme, (engine,width,theme,path,dimensions)
                        assert page.locator(".pf-primary a:visible").count()==(4 if width<=760 else 5), (engine,width,theme,path)
                        if path=="/":
                            assert page.locator(".pf-portrait").evaluate("(e)=>getComputedStyle(e).clipPath===\"none\" && getComputedStyle(e).position!==\"absolute\"")
                            assert page.locator(".study-projects a:visible").count()==3
                            assert page.locator(".study-intro").evaluate("(e)=>e.scrollWidth <= e.clientWidth + 1")
                        record=dict(engine=engine,width=width,height=height,theme=theme,path=path,status=status,commit=release["commit"],**{k:v for k,v in dimensions.items() if k!="width"})
                        if not args.skip_screenshots and width in sizes and path in screens:
                            # Async image decoding can outlast navigation even when bytes are cached.
                            page.locator('img[src^="/portfolio/"]:visible').evaluate_all(
                                "(artwork) => Promise.all(artwork.map(image => image.decode()))"
                            )
                            filename=f"{engine}-{screens[path]}-{width}-{theme}"
                            page.screenshot(path=out/f"{filename}-viewport.png")
                            page.screenshot(path=out/f"{filename}-full.png",full_page=True)
                            record["viewport"]=filename+"-viewport.png"
                            record["fullPage"]=filename+"-full.png"
                        metrics.append(record)
                print(f"{engine} {width}px: light and dark route checks passed.",flush=True)
            assert not errors,errors
            browser.close()
    (out/"performance.json").write_text(json.dumps(metrics,indent=2))
    print(f"Passed seven widths, light and dark, interactions and offline-resource fallback for {args.engines}.")
finally:
    if server:
        os.killpg(server.pid,signal.SIGTERM);server.wait()
