import { Flame, Music2, Pause, Play, Sparkles, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useMusic } from './MusicProvider'
import './voxel-cards.css'

type SceneName = 'streak' | 'story'
function reducedMotion() { return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches }

/** Local rendered scenes with explicit motion, visibility and shared music controls. */
export function VoxelScene({ scene, label }: { scene: SceneName; label: string }) {
  const host = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null)
  const [reduced, setReduced] = useState(reducedMotion), [visible, setVisible] = useState(false)
  const [wanted, setWanted] = useState(false), [playing, setPlaying] = useState(false), [failed, setFailed] = useState(false)
  const { playing: musicPlaying, toggle: toggleMusic } = useMusic()
  const capture = typeof window !== 'undefined' && ['capture', 'snapshot'].some(key => new URLSearchParams(window.location.search).get(key) === '1')
  const motionOff = reduced || capture || failed
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => { setReduced(media.matches); setWanted(false) }
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    const element = host.current
    if (!element) return
    if (typeof IntersectionObserver !== 'function') { setVisible(true); return }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .2 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const element = video.current
    if (!element) return
    const sync = () => {
      if (!wanted || !visible || motionOff || document.hidden) { element.pause(); return }
      const attempt = element.play()
      attempt?.catch((error: DOMException) => {
        if (error.name !== 'AbortError') { setWanted(false); setPlaying(false) }
      })
    }
    sync(); document.addEventListener('visibilitychange', sync)
    return () => { element.pause(); document.removeEventListener('visibilitychange', sync) }
  }, [wanted, visible, motionOff])
  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (motionOff || event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--voxel-x', `${(event.clientX - bounds.left - bounds.width / 2) / bounds.width * 3}deg`)
    event.currentTarget.style.setProperty('--voxel-y', `${-(event.clientY - bounds.top - bounds.height / 2) / bounds.height * 3}deg`)
  }
  return <div ref={host} className="voxel-scene" data-scene={scene} data-playing={playing} onPointerMove={tilt} onPointerLeave={event => { event.currentTarget.style.setProperty('--voxel-x', '0deg'); event.currentTarget.style.setProperty('--voxel-y', '0deg') }}>
    <video ref={video} src={`${import.meta.env.BASE_URL}voxel/${scene}.mp4`} poster={`${import.meta.env.BASE_URL}voxel/${scene}.webp`} loop muted playsInline preload="none" aria-label={label} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => { setFailed(true); setWanted(false) }} />
    <span className="voxel-scene-badge"><span aria-hidden="true" />{scene === 'streak' ? 'Your next small step' : 'Kip & Sprout’s maker island'}</span>
    <div className="voxel-scene-controls">
      <button type="button" disabled={motionOff} aria-label={`${wanted ? 'Pause' : 'Play'} ${scene === 'streak' ? 'campus' : 'story'} scene`} aria-pressed={wanted && !motionOff} onClick={() => setWanted(value => !value)}>{wanted && !motionOff ? <Pause size={15} /> : <Play size={15} />}<span>{motionOff ? 'Still scene' : wanted ? 'Pause scene' : 'Play scene'}</span></button>
      <button type="button" onClick={toggleMusic} aria-label={musicPlaying ? 'Turn scene music off' : 'Turn scene music on'} aria-pressed={musicPlaying}>{musicPlaying ? <Music2 size={15} /> : <VolumeX size={15} />}<span>Music {musicPlaying ? 'on' : 'off'}</span></button>
    </div>
    {failed && <p className="voxel-media-message" role="status">The picture is ready. Motion could not load.</p>}
  </div>
}

export interface VoxelVideoStreakCardProps {
  streakDays: number
  levelNumber: number
  xp: number
  totalAnswers: number
  today: number
  goal: number
  practiceTile?: ReactNode
}
export function VoxelVideoStreakCard({ streakDays, levelNumber, xp, totalAnswers, today, goal, practiceTile }: VoxelVideoStreakCardProps) {
  const progress = Math.max(0, Math.min(100, Math.round(today / Math.max(1, goal) * 100)))
  return <section className="voxel-progress-card" aria-label="Your practice world">
    <div className="voxel-progress-copy">
      <p className="voxel-eyebrow">SMALL STEPS. BIG IDEAS.</p>
      <h2>A little practice.<br /><span>A world of possibilities.</span></h2>
      <p>Ask a question. Try an idea. Make something you can call your own. Your next small step starts here.</p>
      <div className="voxel-stat-pills">
        <div><Flame aria-hidden="true" /><span><strong>{streakDays} {streakDays === 1 ? 'day' : 'days'}</strong><small>Current streak</small></span></div>
        <div><Sparkles aria-hidden="true" /><span><strong>Level {levelNumber}</strong><small>{xp.toLocaleString('en-US')} XP earned</small></span></div>
      </div>
      <div className="voxel-goal"><div><span>Today’s practice</span><strong>{today} / {goal}</strong></div><progress value={progress} max={100} aria-label="Today’s practice progress" /><p>{totalAnswers.toLocaleString('en-US')} {totalAnswers === 1 ? 'question' : 'questions'} in your record. Every try is part of the story.</p></div>
    </div>
    <VoxelScene scene="streak" label="Original voxel island with a learner, Kip and Sprout" />
    {practiceTile}
  </section>
}

export function VoxelStoryVideoCard() {
  return <section className="voxel-story-card" aria-label="An academy of possibilities">
    <VoxelScene scene="story" label="Original voxel maker island with three learners, Kip, Sprout and a model bridge" />
    <div className="voxel-story-copy"><p className="voxel-eyebrow">AN ACADEMY OF POSSIBILITIES</p><h2>Big ideas<br /><span>start small.</span></h2><p>One question. A bridge made by hand. A tune nobody has heard before. Find an idea, try it with Kip and Sprout, then see where it takes you.</p><div className="voxel-story-links"><Link to="/">Explore the labs <span aria-hidden="true">↗</span></Link><Link to="/projects">Make a project <span aria-hidden="true">↗</span></Link><Link to="/games">Play a game <span aria-hidden="true">↗</span></Link></div></div>
  </section>
}
