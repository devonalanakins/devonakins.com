import { editorialRedirects, editorialRuntimePaths } from "../src/editorial/routes.mjs";
import { editorialPaths, renderEditorialPage } from "../src/editorial/pages.mjs";
import {FIELDNOTES} from "../src/professional/fieldnotes.mjs";
// Recreate the checked-in identity assets with the current site palette for every build.
import "./assets.mjs";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import {renderProfessionalPage, renderProfessionalProjectPage, PROFESSIONAL_ROUTES} from "../src/professional/site.mjs";
import {renderOneScreenHome} from "../src/professional/one-screen.mjs";
import {LABORATORY_ROUTES,LABORATORY_REDIRECTS,laboratoryViewForPath} from "../src/professional/laboratory-routes.mjs";
import {renderResearchFacilityHome} from "../src/professional/research-facility.mjs";
import {creatorPaths,creatorMediaFiles,renderCreatorPage} from "../src/professional/creator-pages.mjs";
import { pages } from "../src/content.mjs";
import { approvedPublicProjects, approvedLaboratoryProjects } from "../src/publication-manifest.mjs";
import { promotePortraitHome } from "../src/portrait-home.mjs";
import { renderV5PublicHomepage, renderV5PublicPage, renderV5ProjectPage } from "../src/v5/shell.mjs";
import { V5_PUBLIC_ROUTES } from "../src/v5/public-routes.mjs";
import { publicNotes } from "../src/v5/public-notes.mjs";
import { renderImmersiveRoute } from "../src/immersive-routes.mjs";
import { validatePublicGptSnapshot } from "../src/gpt-profile.mjs";
import { validateDatedGptCapture } from "../src/professional/gpt-capture.mjs";

// All public routes use one independently audited cinematic shell. No legacy
// homepage, navbar or old global CSS is generated for deep-linked pages.
const home = promotePortraitHome(await readFile("v2/index.html", "utf8"));
const gptSnapshot = validatePublicGptSnapshot(JSON.parse(await readFile("public/v2/usage-snapshot.json", "utf8")));
const datedGptFiles=(await readdir("public/gpt/snapshots")).filter(name=>/^\d{4}-\d{2}-\d{2}\.json$/.test(name)).sort();
const datedGptCaptures=await Promise.all(datedGptFiles.map(async name=>{
  const capture=validateDatedGptCapture(JSON.parse(await readFile("public/gpt/snapshots/"+name,"utf8")));
  if (name!==capture.captureDate+".json") throw new Error("Dated GPT capture filename mismatch: "+name);
  return capture;
}));
if (!datedGptCaptures.length) throw new Error("Dated GPT capture history missing");
const datedGptCapture=datedGptCaptures.at(-1);
const publicGptContext={datedCapture:datedGptCapture,historicalSnapshot:gptSnapshot,previousCaptures:datedGptCaptures.slice(0,-1)};
// Explicit build-time candidate only. Ordinary builds keep the verified V4
// document, including on production's existing deploy workflow. No URL/env
// runtime parameter can switch a deployed site without a reviewed rebuild.
const fullV5Candidate = process.env.V5_PUBLIC_SITE_CANDIDATE === "1";
const v5Candidate = process.env.V5_PUBLIC_HOME_CANDIDATE === "1";
const professionalCandidate = process.env.PROFESSIONAL_SITE_CANDIDATE === "1";
// Explicit preview-only homepage design. Protected production defaults remain unchanged.
const oneScreenCandidate = process.env.ONE_SCREEN_SITE_CANDIDATE === "1";
// Review-only scientific identity. No change to the protected default V4.
const laboratoryCandidate = process.env.LABORATORY_SITE_CANDIDATE === "1";
const computational = laboratoryCandidate && process.env.COMPUTATIONAL_PORTFOLIO === "1";
const editorial = computational && process.env.EDITORIAL_PORTFOLIO === "1";
const editorialReview = process.env.EDITORIAL_REVIEW === "1";
if (process.env.EDITORIAL_PORTFOLIO === "1" && !computational)
  throw new Error("The editorial portfolio requires the computational release base");
if (editorialReview && !editorial)
  throw new Error("Editorial review requires the editorial portfolio build");
const editorialPage = path => renderEditorialPage(path, { review: editorialReview });

const projects = laboratoryCandidate ? approvedLaboratoryProjects : approvedPublicProjects;
// A real, locally packaged owner photo is required; absent assets render no
// portrait block and make no broken or third-party image requests.
const laboratoryPortraitAvailable = laboratoryCandidate && existsSync('public/professional/devon-portrait.avif');
if(laboratoryPortraitAvailable){
  const bytes=await readFile('public/professional/devon-portrait.avif');
  // AVIF box signature and size check prevent a stray placeholder, misnamed
  // file or giant original upload from silently shipping on a public build.
  if(bytes.length<2_000 || bytes.length>220_000 ||
     bytes.toString('ascii',4,8)!=='ftyp' ||
     !['avif','avis'].includes(bytes.toString('ascii',8,12)))
    throw new Error('Invalid first-party portrait asset: expected optimized AVIF');
}
if (laboratoryCandidate && (oneScreenCandidate || professionalCandidate || fullV5Candidate || v5Candidate)) {
  throw new Error("Select only one public website design candidate per build");
}
// The cinematic film is a deterministic first-party build asset only for the
// selected one-screen candidate. Baseline V4 and other variants are unchanged.
if(oneScreenCandidate && process.env.SKIP_LIVING_ATMOSPHERE !== "1") {
  execFileSync(process.execPath,["scripts/generate-living-atmosphere.mjs"],{stdio:"inherit",timeout:120_000});
}
const motionAssetAvailable = oneScreenCandidate && process.env.SKIP_LIVING_ATMOSPHERE !== "1" &&
  existsSync("public/professional/living-atmosphere.mp4");
const professionalPaths = new Map(Object.entries(PROFESSIONAL_ROUTES).map(([key,path]) => [path,key]));
const professionalLegacyDestinations = Object.freeze({
  home: "/", work: "/work/", research: "/work/", contact: "/contact/",
  listening: "/listening/", writing: "/writing/", gpt: "/gpt/",
  about: "/about/", source: "/source/",
});
// Legacy deep links retain their URLs, but must never send a visitor to V4
// homepage fragments that are absent from the opt-in professional homepage.
function repairProfessionalLegacyNavigation(html) {
  return html.replace(/href="\/#([a-z-]+)"/g, (whole, fragment) => {
    const destination = professionalLegacyDestinations[fragment];
    if (!Object.hasOwn(professionalLegacyDestinations, fragment))
      throw Error("Unmapped professional legacy anchor: " + fragment);
    return 'href="' + destination + '"';
  });
}

// Treat podcast media as an explicit publication set. A draft dropped in
// public/ must fail the build instead of becoming a directly accessible asset.
if (existsSync("public/podcast-media")) {
  const files = await readdir("public/podcast-media", {withFileTypes:true});
  const approved = laboratoryCandidate ? new Set(creatorMediaFiles) : new Set();
  for (const file of files) {
    const path = "/podcast-media/" + file.name;
    // The standard build excludes the approved media directory in Vite.
    if (!file.isFile() || !creatorMediaFiles.includes(path)) throw new Error("Unapproved podcast asset: " + path);
    if (/\.(?:mp3|mp4)$/.test(path) && (await stat("public" + path)).size > 2_500_000) {
      throw new Error("Use verified external playback for full-length podcast media: " + path);
    }
    approved.delete(path);
  }
  if (approved.size) throw new Error("Approved podcast assets are missing: " + [...approved].join(", "));
} else if (laboratoryCandidate && creatorMediaFiles.length) {
  throw new Error("Approved podcast assets directory is missing");
}
await writeFile("index.html", editorial ? editorialPage("/") : laboratoryCandidate ? renderResearchFacilityHome({portraitAvailable:laboratoryPortraitAvailable,christmasArcade:true}) : oneScreenCandidate ? renderOneScreenHome({datedCapture:datedGptCapture,motionAssetAvailable}) : professionalCandidate ? renderProfessionalPage("home",publicGptContext) : fullV5Candidate ? renderV5PublicPage("home") : v5Candidate ? renderV5PublicHomepage() : home);
const all = [...new Set([
  ...pages.map(({ path }) => path),
  ...(editorial ? editorialPaths : []),
  ...(laboratoryCandidate?[...Object.values(LABORATORY_ROUTES),...creatorPaths,...Object.keys(FIELDNOTES),...Object.keys(LABORATORY_REDIRECTS),"/listening/"]:[]),
  ...(professionalCandidate ? [...professionalPaths.keys()] : []),
  ...projects.map((project) => "/work/" + project.slug + "/"),
  "/404/",
  ...(fullV5Candidate ? [...Object.values(V5_PUBLIC_ROUTES),...publicNotes.map(n=>"/knowledge/"+n.slug+"/")] : []),
])];
for (const path of all) {
  if (path === "/") continue;
  const dir = "." + path;
  await mkdir(dir, { recursive: true });
  const routeKey=Object.keys(V5_PUBLIC_ROUTES).find(key=>V5_PUBLIC_ROUTES[key]===path);
  const topic=publicNotes.find(n=>path==="/knowledge/"+n.slug+"/");
  const project=projects.find(p=>path==="/work/"+p.slug+"/");
  const laboratoryPath=LABORATORY_REDIRECTS[path]||path;
  const laboratoryView=Object.hasOwn(FIELDNOTES,path)?'writing':laboratoryViewForPath(laboratoryPath)||'portfolio';
  const html = editorial && editorialPaths.has(path) ? editorialPage(path) : laboratoryCandidate && creatorPaths.includes(path) ? renderCreatorPage(path, undefined, undefined, computational) : laboratoryCandidate?renderResearchFacilityHome({initialView:project?'portfolio':path==='/listening/'?'activity':path==='/404/'?'home':laboratoryView,canonicalPath:project?path:laboratoryPath,project,unified:computational,listening:path==='/listening/',notFound:path==='/404/',portraitAvailable:laboratoryPortraitAvailable,christmasArcade:true}):professionalCandidate && professionalPaths.has(path) ? renderProfessionalPage(professionalPaths.get(path),publicGptContext) :
    fullV5Candidate && routeKey ? renderV5PublicPage(routeKey) :
    fullV5Candidate && topic ? renderV5PublicPage("knowledge",{topic:topic.slug,publicPath:path}) :
    professionalCandidate && project ? renderProfessionalProjectPage(project.slug) :
    fullV5Candidate && project ? renderV5ProjectPage(project.slug) :
    renderImmersiveRoute(home,path,projects,gptSnapshot);
  const published = professionalCandidate && !professionalPaths.has(path) && !project
    ? repairProfessionalLegacyNavigation(html) : html;
  await writeFile(dir+"index.html",published);
}
await writeFile(
  "public/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    (editorial
      ? [...new Set([...editorialPaths, ...editorialRuntimePaths, "/christmas/"])]
      : [...all, ...(laboratoryCandidate ? ["/christmas/"] : [])])
      .filter((path) => path !== "/404/" && (editorial
        ? !Object.hasOwn(editorialRedirects, path)
        : !laboratoryCandidate || !Object.hasOwn(LABORATORY_REDIRECTS, path)))
      .map((path) => '<url><loc>https://devonakins.com' + path + "</loc></url>")
      .join("") +
    "</urlset>",
);
console.log("Generated " + all.length + " public HTML routes (" +
  (laboratoryCandidate ? "cinematic laboratory site, legacy destinations mapped reversibly" : v5Candidate ? "V5 homepage release candidate, V4 deep links preserved" :
    "verified V4 homepage and deep links") + ").");
