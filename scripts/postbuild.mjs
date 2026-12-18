// Strips files the Sites uploader refuses (hidden files and source maps)
// from the build output, so `deploy.json` can point straight at dist/.
//
// Then stamps the build id and the precache list into dist/client/sw.js: the
// worker needs to know every asset it must keep on the device, and a new id per
// build is what retires the previous cache on the next visit.
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

function clean(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (name.startsWith('.') || name.endsWith('.map')) {
      rmSync(path, { recursive: true, force: true })
      continue
    }
    if (statSync(path).isDirectory()) clean(path)
  }
}

const dist = fileURLToPath(new URL('../dist', import.meta.url))
clean(dist)

const client = join(dist, 'client')
const htmlPath = join(client, 'index.html')
const swPath = join(client, 'sw.js')

if (existsSync(htmlPath) && existsSync(swPath)) {
  const html = readFileSync(htmlPath, 'utf8')
  // The app routes in the browser, so a refresh or a shared link to /review or
  // /games is not a file Pages knows. GitHub Pages answers those with 404.html,
  // and this copy of the shell lets the router take over instead of showing
  // GitHub's plain 404. It is precached with the rest of the assets.
  writeFileSync(join(client, '404.html'), html, 'utf8')
  // The same build is served from the site root and from /Aethera-Academy/, so
  // the asset prefix is read back from the HTML instead of assumed.
  const prefix = /(?:src|href)="([^"]*?)assets\//.exec(html)?.[1] ?? '/'

  const files = []
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) {
        walk(path)
        continue
      }
      const built = relative(client, path).split(sep).join('/')
      if (built === 'index.html' || built === 'sw.js') continue
      files.push(prefix + built)
    }
  }
  walk(client)

  const precache = files.sort()
  // Public PDFs/icons keep readable filenames. Include their bytes so an art-only
  // rebuild also retires the previous offline cache, even when its URL is unchanged.
  // Strip the previous stamp before hashing: worker-only fixes need a new
  // cache version too, without making the stamp depend on itself.
  const source = readFileSync(swPath, 'utf8').replace(/^self\.__AETHERA__=.*?;\r?\n/, '')
  const fingerprint = createHash('sha256').update(html).update(precache.join('\n')).update(source)
  for (const url of precache) fingerprint.update(readFileSync(join(client, url.slice(prefix.length))))
  const build = fingerprint.digest('hex').slice(0, 12)
  const stamp = `self.__AETHERA__=${JSON.stringify({ build, precache })};\n`
  writeFileSync(swPath, stamp + source, 'utf8')
  console.log(`service worker: build ${build}, ${precache.length} assets precached`)
}
