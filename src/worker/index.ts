// Static-only Worker. The academy runs entirely on the device: there is no
// account system, no database, no uploads and no API. This Worker exists only
// so the built SPA can be served by Cloudflare with SPA fallback.

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
}

export default {
  fetch(request: Request, env: Env): Promise<Response> {
    return env.ASSETS.fetch(request)
  },
}
