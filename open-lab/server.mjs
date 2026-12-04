// Loopback-only development server. NOT an authentication boundary or production host.
import http from "node:http";
import {readFile} from "node:fs/promises";
const files=new Map([["/","index.html"],["/index.html","index.html"],["/style.css","style.css"],["/app.mjs","app.mjs"],["/curriculum.mjs","curriculum.mjs"],["/models.mjs","models.mjs"]]);
const types={html:"text/html; charset=utf-8",css:"text/css; charset=utf-8",mjs:"text/javascript; charset=utf-8"};
export function createServer(){
  return http.createServer(async(req,res)=>{
    const host=req.headers.host||"";
    if(!/^127\.0\.0\.1(?::\d+)?$/.test(host)){res.writeHead(403);res.end();return;}
    const path=(req.url||"").split("?")[0],file=files.get(path);
    res.setHeader("Cache-Control","no-store");res.setHeader("X-Content-Type-Options","nosniff");res.setHeader("Referrer-Policy","no-referrer");res.setHeader("X-Robots-Tag","noindex, nofollow");
    res.setHeader("Content-Security-Policy","default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
    if(req.method!=="GET"&&req.method!=="HEAD"){res.writeHead(405,{"Allow":"GET, HEAD"});res.end();return;}
    if(!file){res.writeHead(404);res.end();return;}
    try{const body=await readFile(new URL(file,import.meta.url));res.writeHead(200,{"Content-Type":types[file.split(".").at(-1)]});res.end(req.method==="HEAD"?undefined:body);}catch{res.writeHead(500);res.end();}
  });
}
if(process.argv[1]&&new URL("file://"+process.argv[1]).href===import.meta.url)createServer().listen(8789,"127.0.0.1",()=>console.log("Open Lab: http://127.0.0.1:8789"));
