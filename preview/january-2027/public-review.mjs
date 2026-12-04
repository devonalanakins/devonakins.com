// Isolated, intentionally public, non-indexed design review. Never import private data.
import {routes,personalizedCss as css,personalizedTheme as theme,renderPersonalized as renderPage} from './personalized.mjs';
const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",'X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()'};
export function handlePublicReview(request,portrait,expectedHost){
  const url=new URL(request.url);
  const reply=(body,status=200,type='text/plain; charset=utf-8',extra={})=>new Response(request.method==='HEAD'?null:body,{status,headers:{...headers,'Content-Type':type,...extra}});
  if(!expectedHost||url.hostname!==expectedHost)return reply('Not found.',404);
  if(!['GET','HEAD'].includes(request.method))return reply('Method not allowed.',405,'text/plain; charset=utf-8',{Allow:'GET, HEAD'});
  const path=url.pathname;
  if(path==='/robots.txt')return reply('User-agent: *\nDisallow: /\n');
  if(path==='/portfolio.css')return reply(css,200,'text/css; charset=utf-8');
  if(path==='/theme.js')return reply(theme,200,'application/javascript; charset=utf-8');
  if(path==='/portrait.avif'&&portrait)return reply(portrait,200,'image/avif');
  if(!path.endsWith('/')&&routes.includes(path+'/'))return reply(null,308,'text/plain; charset=utf-8',{Location:path+'/'+url.search});
  const html=renderPage(path,Boolean(portrait))
    .replace('Private design preview · January 1, 2027','Public design preview · January 1, 2027')
    .replace('<a href="/cdn-cgi/access/logout">Sign out</a>','<a href="https://devonakins.com">Current website</a>')
    .replace('Private launch candidate. Public content and media require final editorial review.','Unfinished design preview. This is not the January 2027 production release.');
  return reply(html,routes.includes(path)?200:404,'text/html; charset=utf-8');
}
