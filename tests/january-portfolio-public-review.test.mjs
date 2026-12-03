import {test} from 'node:test';
import assert from 'node:assert/strict';
import {routes} from '../preview/january-2027/portfolio.mjs';
import {handlePublicReview} from '../preview/january-2027/public-review.mjs';
const host='review.example.test',portrait=new Uint8Array([1,2,3]);
const get=(path,method='GET',hostname=host)=>handlePublicReview(new Request('https://'+hostname+path,{method}),portrait,host);
test('public review serves all 14 pages without credentials, uses correct labels and noindex',async()=>{
 for(const path of routes){const r=get(path);assert.equal(r.status,200,path);assert.match(r.headers.get('X-Robots-Tag'),/noindex/);assert.equal(r.headers.get('Cache-Control'),'no-store');const h=await r.text();assert.match(h,/Public design preview/);assert.doesNotMatch(h,/cdn-cgi\/access\/logout|Private launch candidate/);}
});
test('public review only serves explicitly allowed assets and pages',async()=>{
 for(const p of ['/portfolio.css','/theme.js','/portrait.avif','/robots.txt'])assert.equal(get(p).status,200,p);
 for(const p of ['/owner/','/api/private/','/family/','/christmas/book/'])assert.equal(get(p).status,404,p);
 assert.equal(get('/','POST').status,405);assert.equal(get('/','GET','other.example.test').status,404);assert.equal(await get('/','HEAD').text(),'');assert.equal(get('/writing?q=1').headers.get('Location'),'/writing/?q=1');
});
