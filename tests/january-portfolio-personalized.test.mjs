import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderPersonalized,personalizedCss,routes} from '../preview/january-2027/personalized.mjs';
import {handlePublicReview} from '../preview/january-2027/public-review.mjs';
test('navy public workshop presents real interests and usable links',()=>{
 const html=renderPersonalized('/',true);
 assert.match(html,/workshop ’93/i);assert.match(html,/desk-scene/);assert.match(html,/Bonsai/i);
 assert.match(html,/Formula 1/);assert.match(html,/Donkey Kong/);assert.match(html,/Apple platforms/);assert.match(html,/The writing desk/);assert.match(html,/Live first/);
 assert.match(html,/id="rooms"/);assert.equal((html.match(/<h1>/g)||[]).length,1);
 for(const m of html.matchAll(/href="(\/[^"]*)"/g)){let p=m[1].split('#')[0];assert.ok(routes.includes(p)||['/portfolio.css','/cdn-cgi/access/logout'].includes(p),m[1]);}
 assert.match(personalizedCss,/#08172e/);assert.match(personalizedCss,/prefers-reduced-motion/);
 for(const path of ['/studio/','/about/'])assert.match(renderPersonalized(path,false),/id="interests"/);
});
test('public copy labels itself accurately and retains isolation',async()=>{
 const host='review.example.test';
 const res=handlePublicReview(new Request('https://'+host+'/'),null,host);
 assert.equal(res.status,200);assert.match(res.headers.get('X-Robots-Tag'),/noindex/);const h=await res.text();assert.match(h,/Public design preview/);assert.doesNotMatch(h,/Sign out|Private design preview/);
 assert.equal(handlePublicReview(new Request('https://'+host+'/owner/'),null,host).status,404);
});
