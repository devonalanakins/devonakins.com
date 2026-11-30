// Explicit public-media publication set. Binary files remain outside Git.
const photos = [
  [
    "portrait-smile.webp",
    186786,
    "05130f0801c7c2cfb3c1d5df2b3d6d5c",
    1178,
    1635,
    "A smiling outdoor portrait.",
    "That smile."
  ],
  [
    "holiday-ears.webp",
    174604,
    "19524cc9e18299547f5f9d110dd762be",
    710,
    1536,
    "A smiling portrait in sequined mouse ears beneath holiday decorations.",
    "A little park magic."
  ],
  [
    "castle-together.webp",
    89434,
    "3eb4dfda47a338652fd006b4ecb87e10",
    1179,
    1113,
    "Two people smiling with a blue-lit castle behind them.",
    "Under the blue lights."
  ],
  [
    "outdoor-together.webp",
    79654,
    "1dcf62a215a1c8d041deb626f416e15d",
    846,
    1590,
    "A couple together outdoors.",
    "Just us."
  ],
  [
    "holiday-card.webp",
    335628,
    "0dc365c4ae71ad293d8659d49b9ebed3",
    1024,
    1536,
    "A holiday card with a family inside a glowing gold arch.",
    "Our holiday card."
  ],
  [
    "dog-wink.webp",
    40704,
    "278b932a6ae94b8e967b481d68cf5568",
    808,
    863,
    "A brown-and-white dog with one eye closed.",
    "One very good wink."
  ]
];
export function approvedPhotoMetadata(){return photos.map(([key,size,etag])=>({key,size,etag}));}
const byKey = new Map(photos.map(p => [p[0], p]));
const prefix = "/christmas/photos/";
const slots = new Map([
 ["the-woman-behind-the-adventure", photos.slice(0,2)],
 ["how-our-story-began", photos.slice(2,4)],
 ["our-little-world", photos.slice(4,6)],
]);
const matches = (object,p) => object && object.size === p[1] && object.etag === p[2];
export function approvedPhotoPath(path) { return path.startsWith(prefix); }
export async function serveApprovedPhoto(request,path,bucket) {
 const headers = {"Cache-Control":"no-store","CDN-Cache-Control":"no-store","X-Robots-Tag":"noindex, noarchive","Content-Type":"image/webp"};
 const missing = () => new Response(null,{status:404,headers});
 const p = byKey.get(path.slice(prefix.length));
 if(!p || !bucket || !["GET","HEAD"].includes(request.method)) return missing();
 try {
   const object = request.method==="HEAD" ? await bucket.head(p[0]) : await bucket.get(p[0]);
   if(!matches(object,p)){await object?.body?.cancel();return missing();}
   if(request.method==="GET" && !object.body) return missing();
   return new Response(request.method==="HEAD"?null:object.body,{status:200,headers:{...headers,"Content-Length":String(p[1]),"ETag":'"'+p[2]+'"'}});
 } catch {return missing();}
}
function gallery(rows){
 return '<div class="approved-memory-gallery">'+rows.map(([key,, ,width,height,alt,caption])=>`<figure class="photo"><div class="photo-inset"><a class="memory-print" href="${prefix+key}" aria-label="Enlarge photograph: ${caption}"><img src="${prefix+key}" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async"></a></div><figcaption>${caption}</figcaption></figure>`).join("")+'</div>';
}
export async function decoratePublicBook(html,bucket) {
 if(!bucket || typeof bucket.head!=="function")return html;
 // A missing or changed object leaves the original book intact; never display a partial release.
 try {
   const checks=await Promise.all(photos.map(p=>bucket.head(p[0])));
   if(!checks.every((object,i)=>matches(object,photos[i])))return html;
 } catch {return html;}
 let replaced=0;
 const output=html.replace(/<figure\b[^>]*\bdata-public-photo-slot="([a-z-]+)"[^>]*>[\s\S]*?<\/figure>/g,(original,id)=>{
   const rows=slots.get(id);
   if(!rows)return original;
   replaced++;
   return gallery(rows);
 });
 if(replaced!==slots.size)return html;
 return output.replace("Illustrated Christmas gift. Bookmarks","Approved photographs and Christmas dedication. Bookmarks");
}
