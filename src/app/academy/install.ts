// Install state for the home-screen card.
//
// A browser offers `beforeinstallprompt` once, early, and the event cannot be
// made again. It is held here and listened for as soon as the app imports this
// module, not inside a component effect, so the offer is never missed. iOS has
// no such event: Safari installs from its Share sheet, which the card explains
// instead of drawing a button that could not work.

type InstallPrompt = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

const CHANGE = 'aethera:install-change'
let deferred: InstallPrompt | null = null

function announce() {
  window.dispatchEvent(new Event(CHANGE))
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    // The browser's own mini-infobar is suppressed: the academy offers one
    // clear place to install, and the same event still opens the real prompt.
    event.preventDefault()
    deferred = event as InstallPrompt
    announce()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    announce()
  })
}

/** Re-run `listener` when the browser offers install, or the app is installed. */
export function onInstallChange(listener: () => void): () => void {
  window.addEventListener(CHANGE, listener)
  return () => window.removeEventListener(CHANGE, listener)
}

/** True when the browser is holding an install prompt for this visit. */
export function offerReady(): boolean {
  return deferred !== null
}

/**
 * True when the page is already running as an installed app: the Android
 * display mode, or the iOS flag a home-screen web app is launched with.
 */
export function runningInstalled(): boolean {
  const mode =
    typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches
  return Boolean(mode) || (navigator as Navigator & { standalone?: boolean }).standalone === true
}

/** iPhone, iPad and iPod Touch, including iPadOS, which reports a Mac agent. */
export function onAppleMobile(): boolean {
  if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) return true
  return /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1
}

/** Open the browser's install prompt. False when there is none to open. */
export async function askToInstall(): Promise<boolean> {
  if (!deferred) return false
  const event = deferred
  deferred = null
  announce()
  await event.prompt()
  const choice = await event.userChoice
  return choice.outcome === 'accepted'
}
