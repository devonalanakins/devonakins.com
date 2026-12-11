import { approvedPhotoPath, serveApprovedPhoto, decoratePublicBook } from "./christmas/public-photos.mjs";
import {LIVE_STATUS_PATH, readPublicLiveStatus, streamPlaybackOrigin} from "./professional/mobile-live.mjs";
import {LABORATORY_REDIRECTS} from "./professional/laboratory-routes.mjs";
import { renderPublishedField } from "./v5/field-response.mjs";
import { createProfessionalGithubReader } from "./professional/github-public.mjs";
import { projectPublicGithubEvents, unavailablePublicGithub, projectPublicTelemetry, validPublicGithubSignal, githubCooldownMs } from "./public-telemetry.mjs";
import { createD1PresenceReader } from "./listening-d1-presence.mjs";
import { createListeningOwnerApi } from "./listening-owner-api.mjs";
import {handleObservationRequest, OBSERVATION_READ_PATH, OBSERVATION_WRITE_PATH} from './gpt-observation-bridge.mjs';
import {createPresenceOwnerApi, publicPresence, publicProfileNote, listeningDisclosure} from './presence-api.mjs';
import {createPresenceEditorApi} from './presence-editor-api.mjs';
import {createCloudPresenceApi, publicCloudPresence} from './cloud-presence-api.mjs';
import {createListeningCollections} from './listening-collections.mjs';
import {presenceResponse} from './spotify-presence.mjs';

import {createActivityTasksApi} from './activity-tasks.mjs';
import {createLiveSignal} from './live-signal.mjs';
import {createD1PublicThreadsReader} from "./threads-public-d1.mjs";
import {createThreadsOwnerProbe} from "./threads-owner-probe.mjs";
import {createThreadsOwnerOAuth} from "./threads-owner-oauth.mjs";
import {createThreadsMetaLifecycle} from "./threads-meta-lifecycle.mjs";
import {createGptSnapshotOwnerApi} from './gpt-snapshots.mjs';
import {createGithubIntegration,createGithubEditorCatalog} from './github-integration.mjs';
import {projectActivityHistory,validActivityHistory} from './activity-history.mjs';

export const securityHeaders = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://i.scdn.co; font-src 'self'; connect-src 'self'; media-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Strict-Transport-Security": "max-age=31536000",
};
export function createHandler(assets, release, options = {}) {
  const secured = (response, head = false) => {
    const headers = new Headers(securityHeaders);
    for (const [name,value] of response.headers) headers.set(name,value);
    return new Response(head ? null : response.body,{status:response.status,headers});
  };
  const decoded = new Map();
  const mediaDecoded = new Map(); // Bounded first-party short video loop only.
  let activityHistory = [];
  const taskApi=createActivityTasksApi({clock:()=> (options.now || (()=>new Date()))().getTime()});
  const githubIntegration=createGithubIntegration({clock:()=> (options.now || (()=>new Date()))().getTime(),githubFetch:options.githubFetch || fetch});
  const githubEditorCatalog=createGithubEditorCatalog({clock:()=> (options.now || (()=>new Date()))().getTime()});
  const gptOwnerApi=createGptSnapshotOwnerApi({clock:()=> (options.now || (()=>new Date()))().getTime()});
  const readDbPresence = createD1PresenceReader();
  const ownerApi = createListeningOwnerApi();
  const presenceOwnerApi = createPresenceOwnerApi({readListening:readDbPresence,clock: () => (options.now || (()=>new Date()))().getTime()});
  const editorApi = createPresenceEditorApi({clock:()=> (options.now || (()=>new Date()))().getTime()});
  const cloudApi = createCloudPresenceApi({clock:()=> (options.now || (()=>new Date()))().getTime()});
  const collectionsApi = createListeningCollections({clock:()=> (options.now || (()=>new Date()))().getTime()});
  const now = options.now || (() => new Date());
  const githubFetch = options.githubFetch || fetch;
  const readProfessionalGithub = createProfessionalGithubReader({
    fetchImpl: githubFetch, clock: now, cache: options.cache,
  });
  const successfulTtlMs = 5 * 60_000;
  const failureTtlMs = 10 * 60_000;
  const maxTtlMs = 4 * 60 * 60_000;
  // Bump cache key when the sanitized format or validation contract changes.
  const cacheKey = new Request("https://devonakins.com/__cache/public-github-v4");
  let lastGithub = null;
  let pendingGithub = null;
  let failureStreak = 0;
  let historicalSnapshot = null;
  const githubSignal = async (at) => {
    const atMs = at.getTime();
    if (lastGithub && lastGithub.expiresAt > atMs)
      return lastGithub.value;
    if (pendingGithub) return pendingGithub;
    pendingGithub = (async () => {
      const edgeCache = options.cache === undefined
        ? (typeof caches !== "undefined" ? caches.default : null)
        : options.cache;
      if (edgeCache) {
        try {
          const hit = await edgeCache.match(cacheKey);
          if (hit?.ok) {
            const saved = await hit.json();
            const expiresAt = Date.parse(saved?.expiresAt);
            if (saved?.version === 4 && Number.isFinite(expiresAt) &&
                expiresAt > atMs && expiresAt <= atMs + maxTtlMs &&
                validPublicGithubSignal(saved.value, at) &&
                atMs - Date.parse(saved.value.checkedAt) <= maxTtlMs) {
              activityHistory=validActivityHistory(saved.activities,atMs);
              lastGithub = {expiresAt, value: saved.value};
              return saved.value;
            }
          }
        } catch { /* Cache is never a trusted source of data or availability. */ }
      }
      let value;
      let ttlMs = successfulTtlMs;
      let failureReason = "network-error";
      try {
        const response = await githubFetch(
          "https://api.github.com/users/devonalanakins/events/public?per_page=30",
          {
            headers: {
              "Accept": "application/vnd.github+json",
              "User-Agent": "devonakins-public-signal",
              "X-GitHub-Api-Version": "2022-11-28",
            },
            signal: AbortSignal.timeout(5000),
          },
        );
        if (!response.ok) {
          const limited = response.status === 429 ||
            (response.status === 403 &&
              (response.headers.get("x-ratelimit-remaining") === "0" ||
                response.headers.has("retry-after")));
          failureReason = limited ? "rate-limited"
            : response.status === 403 ? "access-denied" : "provider-error";
          ttlMs = response.status === 403 || response.status === 429
            ? githubCooldownMs(response, at, failureStreak + 1)
            : failureTtlMs;
          throw new Error("Public activity provider unavailable");
        }
        try {
          const raw=await response.json();
          value = projectPublicGithubEvents(raw, at);
          activityHistory=projectActivityHistory(raw,atMs);
        } catch {
          failureReason = "invalid-response";
          throw new Error("Invalid public activity response");
        }
        failureStreak = 0;
      } catch (error) {
        if (failureReason === "network-error" &&
            (error?.name === "TimeoutError" || error?.name === "AbortError"))
          failureReason = "timeout";
        failureStreak = Math.min(failureStreak + 1, 6);
        if (ttlMs === successfulTtlMs) ttlMs = failureTtlMs;
        activityHistory=[];
        value = unavailablePublicGithub(
          at, failureReason, new Date(atMs + ttlMs).toISOString(),
        );
      }
      const expiresAt = atMs + ttlMs;
      lastGithub = {expiresAt, value};
      if (edgeCache) {
        try {
          await edgeCache.put(cacheKey, new Response(JSON.stringify({
            version: 4, expiresAt: new Date(expiresAt).toISOString(), value, activities:activityHistory,
          }), {
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "public, max-age=" + Math.ceil(ttlMs / 1000),
            },
          }));
        } catch { /* Neither a cache write nor a denied cache service can fail the read. */ }
      }
      return value;
    })();
    try {
      return await pendingGithub;
    } finally {
      pendingGithub = null;
    }
  };
  const threadsOwnerOAuth=createThreadsOwnerOAuth({
    fetcher:options.threadsAuthFetch || fetch,
    clock:()=>now().getTime(),
  });
  const threadsMetaLifecycle=createThreadsMetaLifecycle({clock:()=>now().getTime()});
  const threadsOwnerProbe=createThreadsOwnerProbe({
    fetchImpl:options.threadsFetch || fetch,
    clock:()=>now().getTime(),
  });
  const readThreads=createD1PublicThreadsReader({
    fetchImpl:options.threadsFetch || fetch,
    clock:()=>now().getTime(),
  });
  const liveSignal=createLiveSignal({
    readListening:readDbPresence,
    clock:()=>now().getTime(),
    readGithub:async()=>{await githubSignal(now());return activityHistory;},
    readThreads,
  });
  const snapshot = async () => {
    if (!historicalSnapshot) {
      historicalSnapshot = (async () => {
        const bundled = assets["/v2/usage-snapshot.json"];
        if (!bundled) throw new Error("Historical source missing");
        const bytes = Uint8Array.from(atob(bundled.gzip), (c) => c.charCodeAt(0));
        return await new Response(
          new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),
        ).json();
      })();
    }
    return historicalSnapshot;
  };
  return {
    async fetch(request, env = {}, ctx = {}) {
      const url = new URL(request.url);
      const redirect = (target, status = 308) =>
        new Response(null, {
          status,
          headers: {
            ...securityHeaders,
            Location: target,
            "Cache-Control": "public, max-age=3600",
          },
        });
      if (url.hostname === "www.devonakins.com") {
        url.hostname = "devonakins.com";
        url.protocol = "https:";
        return redirect(url.href);
      }
      if (
        url.protocol !== "https:" &&
        !["localhost", "127.0.0.1"].includes(url.hostname)
      ) {
        url.protocol = "https:";
        return redirect(url.href);
      }
      if (url.pathname === LIVE_STATUS_PATH) return secured(await readPublicLiveStatus(request, env));
      // Protect all admin and OAuth endpoints at the Worker boundary, not
      // merely with a hidden UI route. No Access identity = no account action.
      if (url.pathname === OBSERVATION_READ_PATH || url.pathname === OBSERVATION_WRITE_PATH)
        return handleObservationRequest(request, env, now(), securityHeaders);
      if(url.pathname==='/owner/gpt' || url.pathname==='/owner/gpt/' || (url.pathname==='/api/presence/owner' && url.search==='?channel=gpt')) return secured(await gptOwnerApi(request,env,ctx));
      if(url.pathname.startsWith('/api/activity/tasks/') || (url.pathname==='/api/presence/owner' && url.search==='?channel=tasks')) return secured(await taskApi(request,env,ctx));
      if(url.pathname==='/owner/github'||url.pathname==='/owner/github/'||url.pathname==='/api/activity/github/webhook'||(url.pathname==='/api/presence/owner'&&url.search==='?channel=github'))return secured(await githubIntegration(request,env,ctx));
      if(url.pathname==='/api/presence/editor/catalog')return secured(await githubEditorCatalog(request,env,ctx));
      if(url.pathname.startsWith('/api/presence/editor/'))return secured(await editorApi(request,env,ctx));
      if(url.pathname.startsWith('/api/presence/cloud/') || (url.pathname === '/api/presence/owner' && url.search === '?channel=cloud'))
        return secured(await cloudApi(request,env,ctx));
      if(url.pathname==='/api/listening/admin/collections')return secured(await collectionsApi.owner(request,env,ctx));
      if(url.pathname.startsWith('/api/threads/lifecycle/'))
        return secured(await threadsMetaLifecycle(request,env));
      if(url.pathname.startsWith('/api/threads/auth/'))
        return secured(await threadsOwnerOAuth(request,env,ctx));
      if(url.pathname==='/api/presence/owner' && url.search==='?channel=threads')
        return secured(await threadsOwnerProbe(request,env,ctx));
      if (url.pathname === '/owner/presence' || url.pathname === '/owner/presence/' || url.pathname === '/api/presence/owner') {
        const result = await presenceOwnerApi(request, env, ctx);
        return secured(result);
      }
      if (url.pathname === "/owner/listening" ||
          url.pathname === "/owner/listening/" ||
          url.pathname.startsWith("/api/listening/admin/") ||
          url.pathname.startsWith("/api/listening/oauth/")) {
        const result = await ownerApi(request, env, ctx);
        return secured(result);
      }
      if (!["GET", "HEAD"].includes(request.method))
        return new Response("Method not allowed", {
          status: 405,
          headers: {
            ...securityHeaders,
            Allow: "GET, HEAD",
            "Cache-Control": "no-store",
          },
        });
      if (options.publicPortfolio) {
        const response = await options.publicPortfolio(request);
        if (response) return response;
      }
      // Same-origin public projection; privacy OFF until the owner explicitly
      // opts in through server-side environment settings. Never cache in CDN.
      if(options.laboratoryCandidate===true){
        let decodedPath;
        try{decodedPath=decodeURIComponent(url.pathname)}catch{return new Response('Bad request',{status:400,headers:securityHeaders})}
        const normalized=decodedPath.replace(/\/index\.html$/,'/');
        const alias=normalized.endsWith('/')?normalized:normalized+'/';
        // The editorial writing index owns the canonical /writing/ destination.
        if(release.variant !== "editorial" && Object.hasOwn(LABORATORY_REDIRECTS,alias)){
          url.pathname=LABORATORY_REDIRECTS[alias];
          const response=redirect(url.href);
          response.headers.set('Cache-Control','no-store');
          return response;
        }
        if(/^\/gpt(?:\/|$)/.test(decodedPath)||['/v2','/v2/','/v2/index.html','/v2/usage-snapshot.json'].includes(decodedPath))
          return new Response(request.method==='HEAD'?null:'Not found',{status:404,headers:{...securityHeaders,'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
      }
      if(url.pathname==='/api/listening/collections') {
        if(request.method==='HEAD')return secured(new Response(null,{headers:{'Cache-Control':'no-store'}}),true);
        return secured(await collectionsApi.public(env));
      }
      if (url.pathname === "/api/listening/now") {
        const before = await listeningDisclosure(env);
        let result = request.method === "HEAD"
          ? new Response(null, { headers: { "Cache-Control": "no-store" } })
          : before.allowed ? await readDbPresence(env) : presenceResponse({version:1,mode:'hidden',detailsVisible:false});
        const after = await listeningDisclosure(env);
        if (!after.allowed || before.revision !== after.revision)
          result = presenceResponse({version:1,mode:'hidden',detailsVisible:false});
        return secured(result,request.method === 'HEAD');
      }
      if (url.pathname === '/api/presence/public') {
        const headers={...securityHeaders,'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','CDN-Cache-Control':'no-store'};
        if (request.method === 'HEAD') return new Response(null,{headers});
        const data=await publicPresence(env,readDbPresence,()=>now().getTime());
        return new Response(JSON.stringify(data),{headers});
      }
      if (url.pathname === '/api/presence/note') {
        const headers={...securityHeaders,'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','CDN-Cache-Control':'no-store'};
        return new Response(request.method === 'HEAD' ? null : JSON.stringify(await publicProfileNote(env,()=>now().getTime())),{headers});
      }
      if (url.pathname === '/api/presence/cloud') {
        const headers={...securityHeaders,'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','CDN-Cache-Control':'no-store'};
        return new Response(request.method === 'HEAD' ? null : JSON.stringify(await publicCloudPresence(env,()=>now().getTime())),{headers});
      }
      if(url.pathname==='/api/activity/v4') {
        const headers={...securityHeaders,'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','CDN-Cache-Control':'no-store'};
        return new Response(request.method==='HEAD'?null:JSON.stringify(options.laboratoryCandidate===true?((({gpt,...publicSignals})=>publicSignals)(await liveSignal(env))):await liveSignal(env)),{headers});
      }
      if ((options.professionalCandidate === true || options.laboratoryCandidate===true) && url.pathname === "/api/github/public-feed") {
        const headers = {
          ...securityHeaders,
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        };
        if (request.method === "HEAD") return new Response(null, {headers});
        return new Response(JSON.stringify(await readProfessionalGithub()), {headers});
      }
      if (url.pathname === "/_health")
        return new Response(
          request.method === "HEAD"
            ? null
            : JSON.stringify({ site: "devonakins.com", ...release }),
          {
            headers: {
              ...securityHeaders,
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "no-store",
            },
          },
        );
      if (url.pathname === "/api/telemetry/public") {
        const headers = {
          ...securityHeaders,
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "public, max-age=0, must-revalidate",
        };
        if (request.method === "HEAD")
          return new Response(null, {headers});
        try {
          const at = now();
          const data = projectPublicTelemetry(await snapshot(), await githubSignal(at), at);
          return new Response(JSON.stringify(options.laboratoryCandidate===true?((({gpt,...publicSignals})=>publicSignals)(data)):data), {headers});
        } catch {
          return new Response(JSON.stringify({error: "Telemetry unavailable"}), {
            status: 503, headers: {...headers, "Cache-Control": "no-store"},
          });
        }
      }
      if (url.pathname === "/favicon.ico") return redirect(release.variant === "editorial" ? "/editorial/favicon-32.png" : "/favicon-32.png");
      let path;
      try {
        path = decodeURIComponent(url.pathname);
      } catch {
        return new Response("Bad request", {
          status: 400,
          headers: securityHeaders,
        });
      }
      if (path.includes("\\") || path.includes("\0"))
        return new Response("Bad request", {
          status: 400,
          headers: securityHeaders,
        });
      // Retired seasonal routes stay unavailable even if a stale asset map
      // or a configured photo bucket survives a release transition.
      if (release.variant === "editorial" && /^\/christmas(?:\/|$)/i.test(path)) {
        return new Response(request.method === "HEAD" ? null : "Not found", {
          status: 404,
          headers: {...securityHeaders, "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow"},
        });
      }
      // Exactly the approved Christmas assets; the R2 namespace is never listed or exposed.
      if (options.laboratoryCandidate === true && approvedPhotoPath(path)) {
        return secured(await serveApprovedPhoto(request, path, env?.CHRISTMAS_APPROVED_MEDIA), request.method === "HEAD");
      }
      // Preserve the previous public project URLs when rebranding.
      const renamedProjects = new Map([
        ["aiei", "merit"],
        ["isl", "rhen-language"],
      ]);
      const legacyMatch = /^\/work\/([a-z-]+)(?:\/|\/index\.html)?$/.exec(path);
      const currentProject = release.variant !== "editorial" && legacyMatch && renamedProjects.get(legacyMatch[1]);
      if (currentProject) {
        url.pathname = "/work/" + currentProject + "/";
        return redirect(url.href);
      }
      // Preserve old public project bookmarks without serving the retired identity.
      if (release.variant !== "editorial" && ["/work/phatcake", "/work/phatcake/", "/work/phatcake/index.html"].includes(path)) {
        url.pathname = "/work/squelch/";
        return redirect(url.href);
      }
      const index = path.endsWith("/")
        ? path + "index.html"
        : path + "/index.html";
      if (assets[index] && !path.endsWith("/")) {
        url.pathname += "/";
        return redirect(url.href);
      }
      if (path.endsWith("/index.html")) {
        url.pathname = url.pathname.slice(0, -10);
        return redirect(url.href);
      }
      const asset = assets[index] || assets[path];
      const selected = asset || assets["/404/index.html"];
      if(path==="/signal-field/" && asset?.type.startsWith("text/html")) {
        const zipped=Uint8Array.from(atob(asset.gzip),c=>c.charCodeAt(0));
        const template=await new Response(new Blob([zipped]).stream()
          .pipeThrough(new DecompressionStream("gzip"))).text();
        const html=renderPublishedField(template,url.searchParams.get("asOf"),now().getTime());
        if(html!==null) {
          const headers=new Headers({...securityHeaders,"Content-Type":"text/html; charset=utf-8",
            "Cache-Control":"no-store"});
          // This route has a bounded, same-origin GET date form only.
          headers.set("Content-Security-Policy",securityHeaders["Content-Security-Policy"].replace("form-action 'none'","form-action 'self'"));
          return new Response(request.method==="HEAD"?null:html,{status:200,headers});
        }
      }
      const status = asset && !(release.variant === "editorial" && path === "/404/") ? 200 : 404;
      const isHtml = selected.type.startsWith("text/html");
      const christmasAsset = path.startsWith("/christmas/");
      const headers = new Headers({
        ...securityHeaders,
        "Content-Type": selected.type,
        "Cache-Control": isHtml || (path.startsWith("/v2/") && /\.(css|js)$/.test(path))
          // Mutable styles and owner controllers revalidate with the shell.
          // A cached controller must not outlive its authenticated API contract.
          ? "public, max-age=0, must-revalidate"
          : path.startsWith("/assets/")
            ? "public, max-age=31536000, immutable"
            : "public, max-age=3600",
        ETag: selected.etag,
        Vary: "Accept-Encoding",
      });
      // The browser-direct GitHub resilience path is permitted only on
      // explicitly public professional HTML. Owner/private V2/legacy pages
      // retain the original self-only connect-src policy.
      if (!christmasAsset && (options.professionalCandidate === true || options.laboratoryCandidate===true) && status === 200 && isHtml &&
          (options.laboratoryCandidate===true || path === "/" ||
           /^\/(?:activity|experience|work|writing|about|contact|gpt|listening)(?:\/|$)/.test(path))) {
        headers.set("Content-Security-Policy",
          securityHeaders["Content-Security-Policy"].replace(
            "connect-src 'self';","connect-src 'self' https://api.github.com;"));
      }
      if (status === 200 && isHtml && options.laboratoryCandidate === true && (path === "/christmas/" || path === "/christmas/book/")) {
        headers.set("Content-Security-Policy", headers.get("Content-Security-Policy") + "; frame-src https://embed.music.apple.com");
        headers.set("Referrer-Policy", "no-referrer");
        if (path === "/christmas/book/" && env?.CHRISTMAS_APPROVED_MEDIA) {
          const zipped = Uint8Array.from(atob(asset.gzip), c => c.charCodeAt(0));
          const template = await new Response(new Blob([zipped]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
          const decorated = await decoratePublicBook(template, env.CHRISTMAS_APPROVED_MEDIA);
          headers.delete("ETag");
          headers.set("Cache-Control", "no-store");
          return new Response(request.method === "HEAD" ? null : decorated, { status: 200, headers });
        }
      }
      // Only the approved public live route may frame the Cloudflare Stream
      // player, and only at the validated customer-specific origin.
      if (status === 200 && isHtml && path === "/live/" && options.laboratoryCandidate === true) {
        const streamOrigin = streamPlaybackOrigin();
        if (streamOrigin) headers.set("Content-Security-Policy", headers.get("Content-Security-Policy") + "; frame-src " + streamOrigin + ";");
      }
      // The public Watch library is the only other creator route allowed to
      // embed approved public video; every other route keeps its prior CSP.
      if (options.laboratoryCandidate === true && status === 200 && isHtml &&
          path.startsWith("/watch/")) {
        headers.set("Content-Security-Policy",
          headers.get("Content-Security-Policy") + "; frame-src https://iframe.videodelivery.net");
      }
      if (release.variant === "editorial" && isHtml &&
          (status === 404 || (options.editorialPaths?.includes(path) &&
            !/^\/(?:listening|live|podcast|watch)(?:\/|$)/.test(path)))) {
        headers.set("Content-Security-Policy",
          "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
        if (status === 200) {
          // Keep edge-injected scripts out of the self-only portfolio HTML.
          headers.set("Cache-Control", headers.get("Cache-Control") + ", no-transform");
        }
        if (status === 404 || path === "/404/") headers.set("X-Robots-Tag", "noindex, nofollow");
      }
      const editorialReview = release.variant === "editorial" && options.editorialReview === true;
      if (editorialReview) headers.set("X-Robots-Tag", "noindex, nofollow");
      if (status === 404 || editorialReview) headers.set("Cache-Control", "no-store");
      if (
        status === 200 &&
        !editorialReview &&
        request.headers.get("If-None-Match") === selected.etag
      )
        return new Response(null, { status: 304, headers });
      // Same-origin media clips need byte ranges for Safari playback. Full-length
      // episodes can use approved external playback links.
      if (status===200 && (selected.type==="video/mp4" || selected.type==="audio/mpeg")) {
        let media=mediaDecoded.get(selected.etag);
        if(!media){
          const zipped=Uint8Array.from(atob(selected.gzip),c=>c.charCodeAt(0));
          media=new Uint8Array(await new Response(new Blob([zipped]).stream()
            .pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
          if(media.length>2_500_000) return new Response("Media unavailable", {status:503,headers:securityHeaders});
          mediaDecoded.set(selected.etag,media);
        }
        const size=media.length;
        headers.set("Accept-Ranges","bytes");
        headers.set("Content-Length",String(size));
        const rawRange=request.headers.get("Range");
        if(rawRange){
          const match=/^bytes=(\d*)-(\d*)$/.exec(rawRange.trim());
          let start=0,end=size-1;
          if(match){
            if(match[1]==="" && match[2]!=="") {
              const suffix=Number(match[2]);
              start=Math.max(0,size-suffix);
            }else{
              start=Number(match[1]);
              if(match[2]!=="")end=Number(match[2]);
            }
          }
          if(!match || start<0 || start>=size || end<start || !Number.isSafeInteger(start) ||
             !Number.isSafeInteger(end) || match[1]===""&&match[2]===""){
            headers.set("Content-Range","bytes */"+size);
            headers.set("Content-Length","0");
            return new Response(null,{status:416,headers});
          }
          end=Math.min(end,size-1);
          headers.set("Content-Range","bytes "+start+"-"+end+"/"+size);
          headers.set("Content-Length",String(end-start+1));
          return new Response(request.method==="HEAD"?null:media.slice(start,end+1),
            {status:206,headers});
        }
        return new Response(request.method==="HEAD"?null:media,{status:200,headers});
      }
      if (request.method === "HEAD")
        return new Response(null, { status, headers });
      let bytes = decoded.get(selected.etag);
      if (!bytes) {
        bytes = Uint8Array.from(atob(selected.gzip), (c) => c.charCodeAt(0));
        decoded.set(selected.etag, bytes);
      }
      const acceptsGzip =
        /(?:^|,)\s*gzip(?:\s*;\s*q=(?!0(?:\.0*)?(?:\s*,|$))[\d.]+)?(?:\s*,|$)/i.test(
          request.headers.get("Accept-Encoding") || "",
        );
      if (acceptsGzip) {
        headers.set("Content-Encoding", "gzip");
        return new Response(bytes, { status, headers, encodeBody: "manual" });
      }
      const body = new Blob([bytes])
        .stream()
        .pipeThrough(new DecompressionStream("gzip"));
      return new Response(body, { status, headers });
    },
  };
}
