// These routes sit above the pre-existing Worker on the apex Custom Domain.
// Unrelated requests must reach that origin with their original body and headers.
export function createCampus(paths, release, origin = fetch) {
  const assets = new Set(paths)
  const hostname = 'devonakins.com'
  return {
    async fetch(request, env) {
      const url = new URL(request.url)
      // The public release must never relay intake bodies to the legacy service.
      if (url.hostname === hostname && (
        /^\/(api|owner)\/open-door(?:\/|$)/i.test(url.pathname) ||
        (/^\/(open-door|contact)(?:\/|$)/i.test(url.pathname) && !['GET','HEAD'].includes(request.method))
      )) return new Response(null, {status: 404, headers: {'Cache-Control':'no-store'}})
      if (url.hostname !== hostname || !['GET', 'HEAD'].includes(request.method))
        return origin(request)

      const path = url.pathname
      const directory = path.endsWith('/') ? path : path + '/'
      const file = assets.has(path) ? path : directory + 'index.html'
      if (!assets.has(file)) return origin(request)
      const canonical = file.endsWith('/index.html') ? file.slice(0, -10) : file
      if (url.protocol !== 'https:' || canonical !== path)
        return Response.redirect('https://' + hostname + canonical + url.search, 308)

      // Only a small set of HTTP validators can affect a static response.
      const headers = new Headers()
      for (const key of ['if-none-match', 'if-modified-since', 'range', 'if-range'])
        if (request.headers.has(key)) headers.set(key, request.headers.get(key))
      const clean = new Request('https://' + hostname + file, { method: request.method, headers })
      const result = await env.ASSETS.fetch(clean)
      if (![200, 206, 304, 416].includes(result.status))
        return new Response('Campus asset unavailable', { status: 503, headers: { 'Cache-Control': 'no-store' } })
      const response = new Response(result.body, result)
      const h = response.headers
      h.set('X-Campus-Release', release)
      h.set('Cache-Control', 'public, max-age=0, must-revalidate')
      h.set('X-Content-Type-Options', 'nosniff')
      h.set('Referrer-Policy', 'no-referrer')
      h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
      h.set('Strict-Transport-Security', 'max-age=31536000')
      if (file.endsWith('.html')) {
        h.set('X-Frame-Options', 'SAMEORIGIN')
        h.set('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'self'; object-src 'none'; form-action 'none'")
      }
      return response
    },
  }
}
