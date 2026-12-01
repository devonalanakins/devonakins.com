import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {RESUME_PDF, RESUME_ROUTE, renderResume} from "../src/professional/resume-page.mjs";
import {creatorPaths, renderCreatorPage} from "../src/professional/creator-pages.mjs";
import {renderPersonalAbout} from "../src/professional/about-page.mjs";
test("December résumé is accessible from the current winter shell and About",()=>{
 assert.ok(creatorPaths.includes(RESUME_ROUTE));
 assert.match(renderPersonalAbout(), /href="\/resume\/">View résumé/);
 const page=renderCreatorPage(RESUME_ROUTE);
 assert.match(page, /https:\/\/devonakins\.com\/resume\//);
 assert.match(page, /<main id="pc-main"/);
 assert.match(page, /florida-winter-bar/);
 assert.match(page, /href="\/christmas\/">Christmas ’93 Arcade/);
 const lab=readFileSync(new URL("../src/professional/research-facility.mjs",import.meta.url),"utf8");
 assert.ok(lab.includes('href="/resume/"'));
 assert.ok(lab.includes('href="/resume/#resume-work"'));
 assert.ok(lab.includes('href="/christmas/">Christmas ’93 Arcade'));
});
test("résumé presents outcomes, preserves credential boundaries and omits private contact data",()=>{
 const html=renderResume();
 for(const term of ["Full-Stack Software Developer","formerly AIEI","successful scheduled encrypted backup","Migration in progress","Credential expired 2022","The Bat Signal","Download résumé (PDF)","hello@devonakins.com"])assert.ok(html.includes(term),term);
 for(const id of ["skills","experience","work","background","education"]){
   assert.ok(html.includes('href="#resume-'+id+'"'));
   assert.ok(html.includes('id="resume-'+id+'"'));
 }
 assert.doesNotMatch(html,/tel:|devon@anevum\.com|family\/adventure|<script|password|overall GPA|CEO|cover.letter/i);
 assert.match(html, /<img[^>]+alt="Devon Alan Akins outdoors"/);
 assert.ok(html.includes('href="' + RESUME_PDF + '" download="Devon_Akins_Resume.pdf"'));
 for (const slug of ["merit", "knowledge", "cristybreathe", "devonakins", "rhen"]) {
   assert.ok(html.includes('href="/work/' + slug + '/"'), slug);
 }
});
