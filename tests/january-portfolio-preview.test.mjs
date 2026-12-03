import {test} from 'node:test';
import assert from 'node:assert/strict';
import {routes,renderPage,css,theme} from '../preview/january-2027/portfolio.mjs';
import {handle} from '../preview/january-2027/worker.mjs';
const host='preview.example.test',issuer='https://example.cloudflareaccess.com',aud='test-audience',email='owner@example.test';
const env={PREVIEW_HOST:host,ACCESS_ISSUER:issuer,ACCESS_AUDIENCE:aud,ACCESS_OWNERS:JSON.stringify([email])};
const keypair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const key={...await crypto.subtle.exportKey('jwk',keypair.publicKey),kid:'test-key',alg:'RS256'};
const now=Date.now(),seconds=Math.floor(now/1000);
const deps={now,fetcher:async(url)=>{assert.equal(url,issuer+'/cdn-cgi/access/certs');return Response.json({keys:[key]})}};
const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const claims={iss:issuer,aud:[aud],type:'app',email,iat:seconds-1,exp:seconds+3600};
async function token(overrides={},header={}){const s=encode({alg:'RS256',kid:key.kid,...header})+'.'+encode({...claims,...overrides});const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keypair.privateKey,new TextEncoder().encode(s));return s+'.'+Buffer.from(sig).toString('base64url')}
const req=(path,t,method='GET',hostname=host)=>new Request('https://'+hostname+path,{method,headers:t?{'Cf-Access-Jwt-Assertion':t}:{}});
test('all fourteen server-rendered pages link to valid internal destinations and are not indexed',()=>{
  assert.equal(routes.length,14);assert.equal(new Set(routes).size,routes.length);
  for(const path of routes){const html=renderPage(path,true);assert.match(html,/<html lang="en">/);assert.match(html,/<main id="main"/);assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.match(html,/noindex,nofollow,noarchive/);assert.doesNotMatch(html,/\sstyle="/);for(const m of html.matchAll(/href="(\/[^"]*)"/g)){assert.ok(routes.includes(m[1])||['/portfolio.css','/cdn-cgi/access/logout'].includes(m[1]),path+' -> '+m[1]);}}
  assert.match(renderPage('/',true),/src="\/portrait.avif"/);assert.doesNotMatch(renderPage('/',false),/src="\/portrait.avif"/);assert.match(css,/prefers-reduced-motion/);assert.doesNotThrow(()=>new Function(theme));
});
test('every route and asset denies requests without a signed token',async()=>{
  for(const path of [...routes,'/portrait.avif','/theme.js','/portfolio.css','/robots.txt','/missing/']){const res=await handle(req(path),env,new Uint8Array([1]),deps);assert.equal(res.status,403,path);assert.equal(res.headers.get('Cache-Control'),'private, no-store');assert.equal(await res.text(),'Owner authentication required.');}
});
test('signed owner token serves pages and protected assets, with correct method and missing-route behavior',async()=>{
  const t=await token();for(const path of routes){const res=await handle(req(path,t),env,new Uint8Array([1,2,3]),deps);assert.equal(res.status,200,path);assert.match(res.headers.get('content-type'),/text\/html/);assert.match(res.headers.get('Content-Security-Policy'),/default-src 'none'/);assert.match(await res.text(),/<main id="main"/);}
  for(const [path,type] of [['/portfolio.css','text/css'],['/theme.js','application/javascript'],['/portrait.avif','image/avif']]){const r=await handle(req(path,t),env,new Uint8Array([1,2,3]),deps);assert.equal(r.status,200);assert.ok(r.headers.get('content-type').startsWith(type));}
  assert.equal((await handle(req('/missing/',t),env,null,deps)).status,404);
  const red=await handle(req('/writing?test=1',t),env,null,deps);assert.equal(red.status,308);assert.equal(red.headers.get('Location'),'/writing/?test=1');
  assert.equal((await handle(req('/',t,'POST'),env,null,deps)).status,405);
  const head=await handle(req('/',t,'HEAD'),env,null,deps);assert.equal(head.status,200);assert.equal(await head.text(),'');
});
test('wrong owner, issuer, audience, host, expired and forged JWTs fail closed',async()=>{
  for(const override of [{email:'other@example.test'},{iss:'https://evil.cloudflareaccess.com'},{aud:['wrong']},{exp:seconds-1},{type:'org'},{iat:seconds+100},{nbf:seconds+100}]){const t=await token(override);assert.equal((await handle(req('/',t),env,null,deps)).status,403,JSON.stringify(override));}
  for(const header of [{alg:'none'},{kid:'wrong'}]){const t=await token({},header);assert.equal((await handle(req('/',t),env,null,deps)).status,403);}
  const t=await token();assert.equal((await handle(req('/',t,'GET','alternate.example.test'),env,null,deps)).status,403);
  const parts=t.split('.');parts[2]=Buffer.alloc(256).toString('base64url');assert.equal((await handle(req('/',parts.join('.')),env,null,deps)).status,403);
  assert.equal((await handle(req('/',t),{...env,ACCESS_AUDIENCE:''},null,deps)).status,403);
  assert.equal((await handle(req('/',t),env,null,{...deps,fetcher:async()=>new Response(null,{status:503})})).status,403);
  assert.equal((await handle(req('/',t),env,null,{...deps,fetcher:async()=>{throw Error('network failure')}})).status,403);
});
