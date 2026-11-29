import {routes,css,theme,renderPage} from './portfolio.mjs';
const decoder=new TextDecoder();
function bytes(s){if(typeof s!=='string'||!s.length||!/^[A-Za-z0-9_-]+$/.test(s))throw Error('Invalid base64url');return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0))}
const json=s=>JSON.parse(decoder.decode(bytes(s)));
export async function authorize(request,env,{fetcher=fetch,now=Date.now()}={}){
  try{
    const host=env.PREVIEW_HOST,issuer=env.ACCESS_ISSUER,audience=env.ACCESS_AUDIENCE;
    const owners=JSON.parse(env.ACCESS_OWNERS||'[]');
    if(!host||new URL(request.url).hostname!==host||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||!audience||!Array.isArray(owners)||!owners.length)return false;
    const token=request.headers.get('Cf-Access-Jwt-Assertion');
    if(!token||token.length>16000)return false;
    const parts=token.split('.');if(parts.length!==3)return false;
    const [h,p,s]=parts,header=json(h),claims=json(p);
    if(header.alg!=='RS256'||typeof header.kid!=='string'||claims.iss!==issuer||!Array.isArray(claims.aud)||!claims.aud.includes(audience)||claims.type!=='app'||!owners.includes(claims.email))return false;
    const t=now/1000;
    if(!Number.isFinite(claims.exp)||claims.exp<=t||!Number.isFinite(claims.iat)||claims.iat>t+30||claims.exp<=claims.iat||claims.exp-claims.iat>28900||(claims.nbf!==undefined&&(!Number.isFinite(claims.nbf)||claims.nbf>t)))return false;
    const response=await fetcher(issuer+'/cdn-cgi/access/certs',{redirect:'error',cf:{cacheTtl:300,cacheEverything:true}});
    if(!response.ok)return false;
    const jwks=await response.json();
    const key=jwks.keys?.find(k=>k.kid===header.kid&&k.kty==='RSA'&&(!k.alg||k.alg==='RS256'));
    if(!key)return false;
    const imported=await crypto.subtle.importKey('jwk',key,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',imported,bytes(s),new TextEncoder().encode(h+'.'+p));
  }catch{return false}
}
const securityHeaders={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",'Permissions-Policy':'camera=(), microphone=(), geolocation=()','Strict-Transport-Security':'max-age=31536000'};
export async function handle(request,env,portrait=null,deps={}){
  const reply=(content,status=200,type='text/plain; charset=utf-8',extra={})=>new Response(request.method==='HEAD'?null:content,{status,headers:{...securityHeaders,'Content-Type':type,...extra}});
  if(!await authorize(request,env,deps))return reply('Owner authentication required.',403);
  if(!['GET','HEAD'].includes(request.method))return reply('Method not allowed.',405,'text/plain; charset=utf-8',{Allow:'GET, HEAD'});
  const url=new URL(request.url),path=url.pathname;
  if(path==='/portfolio.css')return reply(css,200,'text/css; charset=utf-8');
  if(path==='/theme.js')return reply(theme,200,'application/javascript; charset=utf-8');
  if(path==='/portrait.avif'&&portrait)return reply(portrait,200,'image/avif');
  if(path==='/robots.txt')return reply('User-agent: *\nDisallow: /\n');
  if(!path.endsWith('/')&&routes.includes(path+'/'))return reply(null,308,'text/plain; charset=utf-8',{Location:path+'/'+url.search});
  return reply(renderPage(path,Boolean(portrait)),routes.includes(path)?200:404,'text/html; charset=utf-8');
}
export default {fetch:(request,env)=>handle(request,env)};
