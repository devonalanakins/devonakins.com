import test from "node:test";
import assert from "node:assert/strict";
import {weeks,sources,tracks,rubric} from "../open-lab/curriculum.mjs";
import {occupancy,eulerOccupancy,membrane,normalizeProgress,countEvidence} from "../open-lab/models.mjs";
import {createServer} from "../open-lab/server.mjs";
test("16 sequential investigations, eight tracks, source and evidence coverage",()=>{
  assert.equal(weeks.length,16);assert.equal(tracks.length,8);assert.equal(rubric.length,5);
  for(const [i,w] of weeks.entries()){assert.equal(w.id,i+1);assert.ok(w.math&&w.experiment&&w.evidence&&w.defense);assert.ok(w.reading.length);for(const id of w.reading)assert.match(sources[id].url,/^https:\/\//);}
  assert.equal(weeks[0].start,"2026-12-07");assert.equal(weeks[12].start,"2027-03-01");assert.equal(weeks[15].start,"2027-03-22");
});
test("occupancy analytic limits, bounds and Euler convergence",()=>{
  assert.equal(occupancy(1,.6,0),0);assert.equal(occupancy(0,0,10,.4),.4);assert.ok(Math.abs(occupancy(1,.6,100)-.625)<1e-12);
  for(let i=0;i<100;i++){const v=occupancy(1,.6,i/10);assert.ok(v>=0&&v<=1);}
  const exact=occupancy(1,.6,1),coarse=Math.abs(eulerOccupancy(1,.6,1,10)-exact),fine=Math.abs(eulerOccupancy(1,.6,1,100)-exact);assert.ok(fine<coarse);
  assert.throws(()=>occupancy(-1,1,1),RangeError);assert.throws(()=>eulerOccupancy(3,3,10,1),RangeError);
});
test("passive membrane initial condition and monotone limit",()=>{assert.equal(membrane(0,2,-70,-50),-70);assert.ok(membrane(2,2,-70,-50)>-70);assert.ok(Math.abs(membrane(100,2,-70,-50)+50)<1e-10);assert.throws(()=>membrane(1,0,-70,-50),RangeError);});
test("progress record validation and true-only count",()=>{const state=normalizeProgress({version:1,checks:{1:{read:true,derive:"true",extra:true},999:{read:true}},notes:{1:"x".repeat(15000),999:"ignored"}},weeks,rubric);assert.equal(countEvidence(state,weeks,rubric),1);assert.equal(state.notes[1].length,12000);assert.equal(state.notes[999],undefined);assert.equal(countEvidence(normalizeProgress(null,weeks,rubric),weeks,rubric),0);});
test("loopback server serves only allowlisted assets and protective headers",async t=>{
  const server=createServer();await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));t.after(()=>new Promise(resolve=>server.close(resolve)));const origin="http://127.0.0.1:"+server.address().port;
  const r=await fetch(origin+"/");assert.equal(r.status,200);assert.match(await r.text(),/The Open Lab/);assert.match(r.headers.get("content-security-policy"),/frame-ancestors 'none'/);assert.equal(r.headers.get("cache-control"),"no-store");
  for(const route of ["/app.mjs","/models.mjs","/curriculum.mjs","/style.css"])assert.equal((await fetch(origin+route)).status,200);
  for(const route of ["/server.mjs","/README.md","/.env","/%2e%2e%2fpackage.json"])assert.equal((await fetch(origin+route)).status,404);
  assert.equal((await fetch(origin+"/",{method:"POST"})).status,405);
  assert.equal((await fetch(origin+"/",{method:"HEAD"})).status,200);
});
