// Network first. Cache only bundled, public, immutable media. No authenticated
// HTML, redirects, search results, cookies or legacy API responses are replayed.
const name='fp-media-v1'
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(url.origin!==location.origin||req.method!=='GET'||url.search)return
 if(req.mode==='navigate'){
   event.respondWith(fetch(req).catch(()=>new Response('<meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#080c12;color:white;font:18px system-ui;padding:10vw"><h1>Devon Akins</h1><p>Reconnect to open this page.</p><a style="color:coral" href="/">Try again</a>',{headers:{'Content-Type':'text/html;charset=utf-8'}})))
 }else if(/^\/assets\/(alpine|module-[0-3]|sky|room-[0-3]|library|apex|icon-192|icon-512)\.(webp|svg|png)$/.test(url.pathname)){
   event.respondWith((async()=>{
     try{
       const res=await fetch(req)
       if(res.ok&&!res.redirected&&res.headers.get('Content-Type')?.startsWith('image/')&&!/private|no-store/.test(res.headers.get('Cache-Control')||'')){
         const copy=res.clone()
         try{await (await caches.open(name)).put(req,copy)}catch{}
       }
       return res
     }catch{return (await caches.open(name)).match(req)}
   })())
 }
})
