import { Check, Smartphone } from 'lucide-react'
import { useEffect, useState } from 'react'

import { askToInstall, offerReady, onAppleMobile, onInstallChange, runningInstalled } from '../academy/install'
import { Button, Patch } from './ui'

// The one place the app says how to get onto the home screen. On iOS that is
// Safari's Share sheet and there is no event to hook, so the card names the two
// taps; on a browser that offers an install prompt, the button opens it. Once
// the app is running from the icon it says so and stops asking.

type State = { offered: boolean; installed: boolean }

function read(): State {
  return { offered: offerReady(), installed: runningInstalled() }
}

export function InstallCard() {
  const [state, setState] = useState<State>(read)
  const [apple] = useState(onAppleMobile)

  useEffect(() => {
    const update = () => setState(read())
    update()
    const off = onInstallChange(update)
    const media = window.matchMedia('(display-mode: standalone)')
    media.addEventListener('change', update)
    return () => {
      off()
      media.removeEventListener('change', update)
    }
  }, [])

  const detail = state.installed
    ? 'Open it from the icon: a mission, the print pages and the record work with the network off.'
    : apple
      ? 'Tap Share, then Add to Home Screen. It opens like an app, and works offline after the first visit.'
      : 'Open the browser menu and choose Install app or Add to Home Screen. It works offline after the first visit.'

  return (
    <Patch flat className="flex flex-wrap items-center gap-4 bg-lime p-4 sm:p-5">
      <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border-[2.5px] border-ink bg-card">
        {state.installed ? (
          <Check className="size-5" strokeWidth={3} />
        ) : (
          <Smartphone className="size-5" strokeWidth={2.6} />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink/70">Take it with you</p>
        <p className="text-[16px] font-black leading-tight">
          {state.installed
            ? 'It is on your home screen.'
            : apple
              ? 'Add it to your home screen.'
              : 'Keep it on your home screen.'}
        </p>
        <p className="mt-1 max-w-[52ch] text-[12.5px] font-semibold leading-relaxed text-ink/75">{detail}</p>
      </div>
      {!state.installed && state.offered && (
        <Button variant="ink" onClick={() => void askToInstall()}>
          Put it on the home screen
        </Button>
      )}
    </Patch>
  )
}
