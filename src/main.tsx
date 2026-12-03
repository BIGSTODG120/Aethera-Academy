import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './app/App'
import './styles.css'

// A link to the academy without its trailing slash (/Aethera-Academy) sits just
// outside the service worker's scope, so it cannot be answered offline. Put the
// slash back before the router or the worker sees the URL.
const base = import.meta.env.BASE_URL
if (base !== '/' && window.location.pathname === base.replace(/\/$/, '')) {
  window.history.replaceState(null, '', `${base}${window.location.search}${window.location.hash}`)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Installable and offline: the built copy registers the worker that keeps the
// shell and every hashed asset on the device. It is skipped on the dev server,
// where module URLs change on every edit and a cache would serve them stale.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {
      /* an old browser or a private window: the academy still runs online */
    })
  })
}
