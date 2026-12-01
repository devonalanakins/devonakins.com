import test from "node:test";
import assert from "node:assert/strict";
import { RESUME_ROUTE, renderResume } from "../src/professional/resume-page.mjs";
import { creatorPaths, renderCreatorPage } from "../src/professional/creator-pages.mjs";
import { renderPersonalAbout } from "../src/professional/about-page.mjs";
test("résumé is registered and linked from About",()=>{
 assert.ok(creatorPaths.includes(RESUME_ROUTE));
 assert.match(renderPersonalAbout(), /href="\/resume\/">/);
 const page=renderCreatorPage(RESUME_ROUTE);
 assert.match(page, /https:\/\/devonakins\.com\/resume\//);
 assert.match(page, /<main id="pc-main"/);
 assert.match(page, /Devon Alan Akins/);
});
test("public record distinguishes credentials and development status",()=>{
 const html=renderResume();
 assert.match(html,/mathematics coursework 3\.9; overall 2\.8/);
 assert.match(html,/Former credential expired in 2022/);
 assert.match(html,/no completed bachelor&#39;s degree claimed/);
 assert.match(html,/Licensed professionals retain all clinical responsibility/);
 assert.match(html,/No investment-performance claim/);
 assert.match(html,/Save as PDF/);
 for (const id of ["experience","education","work","skills","creative"]){
  assert.ok(html.includes('href="#resume-'+id+'"'));
  assert.ok(html.includes('id="resume-'+id+'"'));
 }
 assert.doesNotMatch(html,/family\/adventure|<script|<img|Access JWT|password/i);
});
