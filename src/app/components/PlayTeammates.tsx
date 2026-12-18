import { useState } from 'react'
import { KipMascot, Sprout } from './KipMascot'
import './play-teammates.css'

export function PlayTeammates() {
  const [kip, setKip] = useState(0)
  const [sprout, setSprout] = useState(0)
  const [message, setMessage] = useState('Tap a teammate to cheer.')
  return <div className="play-teammates" aria-label="Your practice teammates">
    <div className="play-teammates-pair">
      <button type="button" aria-label="High-five Kip" onClick={() => { setKip(n => n + 1); setMessage('Kip is cheering you on!') }}>
        <KipMascot key={kip} mood="happy" className="w-[132px]" />
        <span>High-five Kip</span>
      </button>
      <button type="button" aria-label="Cheer with Sprout" onClick={() => { setSprout(n => n + 1); setMessage('Sprout celebrates your effort!') }}>
        <Sprout key={sprout} className="w-[112px]" />
        <span>Cheer with Sprout</span>
      </button>
    </div>
    <p role="status">{message}</p>
  </div>
}
