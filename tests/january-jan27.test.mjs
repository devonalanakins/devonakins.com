import {test} from 'node:test';
import assert from 'node:assert/strict';
import {routes} from '../preview/january-2027/portfolio.mjs';
import {handleJanuary,renderJanuary,css,script} from '../preview/january-2027/jan27.mjs';
const host='jan27.devonakins.com';
const get=(path,method='GET',hostname=host,portrait=new Uint8Array([1,2,3]))=>handleJanuary(new Request('https://'+hostname+path,{method}),portrait);
test('January homepage contains the eight approved sections, portrait, controls and five dock links',()=>{
 const html=renderJanuary('/',true);
 assert.equal((html.match(/class="jan-tile"/g)||[]).length,8);
 assert.equal((html.match(/<h1>/g)||[]).length,1);
 for(const term of ['Writing','Development &amp; Accessibility','Mathematics &amp; Physics','Podcast &amp; Studio','Workshop','Games &amp; Motorsport','Bonsai &amp; Gardening','data-signal-toggle','data-theme-toggle','/portrait.webp','Quick navigation'])assert.ok(html.includes(term),term);
 const dock=html.match(/<nav class="jan-dock"[\s\S]*?<\/nav>/)[0];
 assert.equal((dock.match(/<a href=/g)||[]).length,5);
 assert.match(css,/prefers-reduced-motion/);
 assert.match(script,/aria-pressed/);
 for(const m of html.matchAll(/href="(\/[^"]*)"/g))assert.ok(routes.includes(m[1])||m[1]==='/portfolio.css',m[1]);
});
test('all approved routes render without private navigation, cache or indexing',async()=>{
 for(const path of routes){
  const r=get(path);assert.equal(r.status,200,path);assert.equal(r.headers.get('Cache-Control'),'no-store');assert.match(r.headers.get('X-Robots-Tag'),/noindex/);
  assert.match(r.headers.get('Content-Security-Policy'),/connect-src 'none'/);
  const h=await r.text();assert.match(h,/Public design preview/);assert.doesNotMatch(h,/cdn-cgi\/access\/logout|Private launch candidate/);
 }
});
test('preview is hostname-locked and denies other routes, methods and absent assets',async()=>{
 for(const p of ['/owner/','/api/private/','/family/','/christmas/book/','/portrait.avif'])assert.equal(get(p).status,404,p);
 for(const p of ['/portfolio.css','/theme.js','/portrait.webp','/robots.txt'])assert.equal(get(p).status,200,p);
 assert.equal(get('/portrait.webp','GET',host,null).status,404);
 assert.equal(get('/','GET','devonakins.com').status,404);
 assert.equal(get('/','POST').status,405);
 assert.equal(await get('/','HEAD').text(),'');
 assert.equal(get('/writing?q=1').headers.get('Location'),'/writing/?q=1');
});
