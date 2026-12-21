import {
  BarChart3,
  BookOpen,
  Check,
  Clock,
  Download,
  KeyRound,
  Lock,
  Music,
  Printer,
  RotateCcw,
  Save,
  Settings2,
  ShieldCheck,
  Trash2,
  Volume2,
  X,
} from 'lucide-react'
import { useLayoutEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'

import {
  AGE_BANDS,
  BANK_SIZE,
  SUBJECTS,
  ageBandById,
  computeRank,
  subjectById,
  type AgeBandId,
  type SubjectId,
} from '../academy/curriculum'
import { getStandard, STATE_LIST } from '../academy/standards'
import { MUSIC_TRACKS, musicTrack } from '../academy/music'
import { NARRATORS, narratorName, voiceOptions } from '../academy/voice'
import {
  activityByDay,
  recordFileFor,
  dayKey,
  formatDuration,
  scoreBySubject,
  useAcademy,
  weeklySummary,
} from '../academy/store'
import { BUILD_PROJECTS } from '../academy/projects'
import { weeklyTrend } from '../academy/trend'
import { Button, buttonClass, Chip, Field, Input, Patch, SectionTitle, Select, Stat } from '../components/ui'
import { ExportAll } from '../components/ExportAll'
import { CreativeProgress } from '../components/CreativeProgress'
import { RestoreRecord } from '../components/RestoreRecord'
import { useMusic } from '../components/MusicProvider'
import { useVoice } from '../components/VoiceProvider'
import { cx } from '../lib/cx'

type Tab = 'overview' | 'skills' | 'record' | 'settings'

const TABS: { id: Tab; label: string; icon: typeof BarChart3 }[] = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'skills', label: 'Skills', icon: BookOpen },
  { id: 'record', label: 'Record', icon: Clock },
  { id: 'settings', label: 'Settings', icon: Settings2 },
]

function masteryBand(accuracy: number, answered: number): { label: string; tone: 'paper' | 'clay' | 'lime' | 'blue' } {
  if (answered === 0) return { label: 'Not started', tone: 'paper' }
  if (accuracy >= 85 && answered >= 10) return { label: 'Secure', tone: 'lime' }
  if (accuracy >= 60) return { label: 'Developing', tone: 'blue' }
  return { label: 'Emerging', tone: 'clay' }
}

function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function csvCell(value: string | number): string {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function Parent() {
  const { data, learners, activeId, addLearner, switchLearner, removeLearner, updateProfile, setPin, setDailyGoal, resetProgress, resetEverything } =
    useAcademy()
  const {
    supported: voiceReady,
    voices,
    prefs: voicePrefs,
    setPrefs: setVoicePrefs,
    speak: speakVoice,
  } = useVoice()
  const music = useMusic()
  const musicChosen = musicTrack(music.prefs.track)
  const [pin, setPinInput] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [error, setError] = useState(false)
  const [tab, setTab] = useState<Tab>('overview')
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all')
  const [resultFilter, setResultFilter] = useState<'all' | 'correct' | 'review'>('all')
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const profile = data.profile
  const standard = profile ? getStandard(profile.stateCode) : null
  const scores = useMemo(() => scoreBySubject(data.answers), [data.answers])
  const week = useMemo(() => weeklySummary(data.answers, data.sessionLog, 7), [data.answers, data.sessionLog])
  const today = useMemo(() => activityByDay(data.answers, 1)[0]?.count ?? 0, [data.answers])
  const days = useMemo(() => activityByDay(data.answers, 28), [data.answers])
  const trend = useMemo(() => weeklyTrend(data.answers), [data.answers])
  const trendMax = Math.max(1, ...trend.map((week) => week.answers))
  const trendEmpty = trend.every((week) => week.answers === 0)

  const [draftName, setDraftName] = useState(profile?.explorer ?? '')
  const [draftBand, setDraftBand] = useState<AgeBandId>(profile?.ageBand ?? '3-5')
  const [draftState, setDraftState] = useState(profile?.stateCode ?? 'US')
  const [draftGoal, setDraftGoal] = useState(data.dailyGoal)
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [pinNote, setPinNote] = useState('')
  const [saved, setSaved] = useState(false)
  const [newName, setNewName] = useState('')
  const [newBand, setNewBand] = useState<AgeBandId>('3-5')
  const [newState, setNewState] = useState(data.profile?.stateCode ?? 'US')

  // Drafts belong to the active record. Switching or restoring a learner must
  // never save another learner's name, grade band or standards over it.
  // Reset before paint: passive effects leave a frame where the new heading
  // and previous learner's editable fields disagree.
  useLayoutEffect(() => {
    setDraftName(profile?.explorer ?? '')
    setDraftBand(profile?.ageBand ?? '3-5')
    setDraftState(profile?.stateCode ?? 'US')
    setDraftGoal(data.dailyGoal)
  }, [data.id, profile?.explorer, profile?.ageBand, profile?.stateCode, data.dailyGoal])

  useLayoutEffect(() => {
    setConfirmReset(false)
    setConfirmDelete(false)
    setSaved(false)
  }, [data.id])

  if (!profile || !standard) return null

  if (!unlocked) {
    return (
      <div className="mx-auto flex w-full max-w-[440px] flex-col gap-4">
        <Patch className="p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-[12px] border-[2.5px] border-ink bg-lime">
              <Lock className="size-5" strokeWidth={2.8} />
            </span>
            <div>
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-ink-soft">Parent corner</p>
              <h1 className="text-[20px] font-black leading-tight tracking-[-0.02em]">Enter the vault PIN</h1>
            </div>
          </div>
          <p className="mt-4 text-[13px] font-semibold leading-relaxed text-ink-soft">
            Standards alignment, the learning record, skills mastery, exports and the compliance file live behind this PIN.
          </p>
          <form
            className="mt-4 flex flex-col gap-2.5"
            onSubmit={(event) => {
              event.preventDefault()
              if (pin === data.pin) {
                setUnlocked(true)
                setError(false)
                setPinInput('')
              } else {
                setError(true)
              }
            }}
          >
            <label htmlFor="parent-pin" className="sr-only">
              Parent PIN
            </label>
            <Input
              id="parent-pin"
              value={pin}
              onChange={(event) => {
                setPinInput(event.target.value.replace(/\D/g, '').slice(0, 4))
                setError(false)
              }}
              inputMode="numeric"
              autoComplete="off"
              placeholder="••••"
              aria-label="Parent PIN"
              className={cx('h-14 text-center text-[26px] tracking-[0.5em]', error && 'border-berry shadow-[3px_3px_0_var(--color-berry)]')}
            />
            {error && (
              <p role="alert" className="text-[12px] font-bold text-clay-deep">
                That PIN does not match.
              </p>
            )}
            <Button type="submit" variant="ink" size="lg" disabled={pin.length < 4}>
              Unlock
            </Button>
          </form>
          <p className="mt-3 text-center text-[11px] font-semibold text-ink-faint">Default PIN: 2026 — change it in Settings</p>
        </Patch>
        <Link to="/" className="text-center text-[12px] font-extrabold uppercase tracking-[0.1em] text-ink-faint hover:text-ink">
          Back to the academy
        </Link>
      </div>
    )
  }

  const rank = computeRank(data.xp)
  const answered = data.answers.length
  const correct = data.answers.filter((answer) => answer.correct).length
  const accuracy = answered ? Math.round((correct / answered) * 100) : 0
  const band = ageBandById(profile.ageBand)
  const goalProgress = Math.min(100, Math.round((today / Math.max(1, data.dailyGoal)) * 100))

  const filtered = data.answers
    .filter((answer) => (subjectFilter === 'all' ? true : answer.subject === subjectFilter))
    .filter((answer) => (resultFilter === 'all' ? true : resultFilter === 'correct' ? answer.correct : !answer.correct))
    .slice()
    .reverse()

  const weakest = SUBJECTS.filter((subject) => scores[subject.id].answered > 0).sort(
    (a, b) => scores[a.id].accuracy - scores[b.id].accuracy,
  )[0]
  const untouched = SUBJECTS.filter((subject) => scores[subject.id].answered === 0)
  const labsCovered = new Set(data.answers.map((answer) => answer.standard)).size
  const missed = data.answers.filter((answer) => !answer.correct).slice(-40).reverse()

  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">Parent corner</p>
          <h1 className="mt-1 text-[28px] font-black leading-none tracking-[-0.03em]">{profile.explorer}'s record</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="paper" size="sm" onClick={() => window.print()}>
            <Printer className="size-4" strokeWidth={2.8} />
            Print report
          </Button>
          <Button variant="ink" size="sm" onClick={() => setUnlocked(false)}>
            <Lock className="size-4" strokeWidth={2.8} />
            Lock
          </Button>
        </div>
      </div>

      {/* printable report header */}
      <div className="print-only">
        <p className="text-[9pt] font-bold uppercase tracking-[0.2em]">Aethera Academy · homeschool learning record</p>
        <h1 className="text-[18pt] font-black leading-tight">
          {profile.explorer} · {standard.name} · printed {new Date().toLocaleDateString('en-US')}
        </h1>
        <p className="text-[8pt] font-semibold">
          {standard.framework} · ages {band.label}
        </p>
      </div>

      <div className="no-print grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <Stat label="Total XP" value={data.xp} tone="lime" note={`Level ${rank.level} · ${rank.title}`} />
        <Stat label="Accuracy" value={`${accuracy}%`} note={`${correct}/${answered} correct`} tone="paper" />
        <Stat label="Streak" value={`${data.streak}d`} note={`Best ${data.longestStreak}d`} tone="clay" />
        {/* A rolling seven days, unlike the Monday-to-Sunday bars below, so
            the two labels cannot be read as the same window. */}
        <Stat label="Last 7 days" value={`${week.minutes}m`} note={`${week.answers} answers · ${week.activeDays} days`} tone="paper" />
      </div>

      <div className="no-print grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <Stat
          label="Models traced"
          value={data.traces.length}
          note={`${data.traces.length ? Math.round(data.traces.reduce((sum, entry) => sum + entry.accuracy, 0) / data.traces.length) : 0}% average coverage`}
          tone="paper"
        />
        <Stat label="Art kept" value={data.artworks.length} note="Six slots, this device" tone="clay" />
        <Stat label="Projects built" value={data.built.length} note={`${BUILD_PROJECTS.length} in the library`} tone="lime" />
        <Stat
          label="20-minute blocks"
          value={data.sessionLog.filter((entry) => entry.blocks?.length).length}
          note="Warm up, mission, make, close"
          tone="paper"
        />
      </div>

      {/* tabs */}
      <div className="no-print flex flex-wrap gap-1 rounded-[14px] border-[2.5px] border-ink bg-card p-1">
        {TABS.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-pressed={tab === item.id}
              className={cx(
                'inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3 text-[13px] font-extrabold transition-colors',
                tab === item.id ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-ink/6',
              )}
            >
              <Icon className="size-3.5" strokeWidth={2.8} />
              {item.label}
            </button>
          )
        })}
      </div>

      {tab === 'overview' && <CreativeProgress />}
      {tab === 'overview' && (
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
            <Patch flat className="p-5">
              <SectionTitle right={<span className="text-[11.5px] font-bold text-ink-faint">last 7 days</span>}>Week at a glance</SectionTitle>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="rounded-[12px] border-2 border-ink/15 p-2.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">Answers</p>
                  <p className="text-[22px] font-black leading-none tabular-nums">{week.answers}</p>
                </div>
                <div className="rounded-[12px] border-2 border-ink/15 p-2.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">Accuracy</p>
                  <p className="text-[22px] font-black leading-none tabular-nums">{week.accuracy}%</p>
                </div>
                <div className="rounded-[12px] border-2 border-ink/15 p-2.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">Quests</p>
                  <p className="text-[22px] font-black leading-none tabular-nums">{week.sessions}</p>
                </div>
                <div className="rounded-[12px] border-2 border-ink/15 p-2.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">Time</p>
                  <p className="text-[22px] font-black leading-none tabular-nums">{week.minutes}m</p>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex items-baseline justify-between">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink-soft">Today's mission</p>
                  <p className="text-[11.5px] font-bold tabular-nums text-ink-faint">
                    {today}/{data.dailyGoal} questions
                  </p>
                </div>
                <div className="mt-1.5 h-3 overflow-hidden rounded-full border-[2.5px] border-ink bg-paper">
                  <div className="h-full rounded-full bg-lime" style={{ width: `${goalProgress}%` }} />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-end gap-1">
                {days.map((day) => (
                  <span
                    key={day.date}
                    title={`${day.date}: ${day.count} answers`}
                    className="h-8 flex-1 rounded-[3px] border border-ink/15"
                    style={{ background: day.count ? 'var(--color-lime)' : 'var(--color-paper)' }}
                  />
                ))}
              </div>
              <p className="mt-1.5 text-[10.5px] font-semibold text-ink-faint">Last 28 days · {labsCovered} labs covered</p>

              {/* Four weeks of real answers, straight from the log. */}
              <div className="mt-4 border-t-2 border-dashed border-ink/15 pt-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">Last four weeks</p>
                  <p className="text-[10.5px] font-semibold text-ink-faint">answers · right</p>
                </div>
                <ul className="mt-2 grid grid-cols-4 items-end gap-1.5">
                  {trend.map((week, index) => {
                    const label = index === trend.length - 1
                      ? 'This week'
                      : new Date(week.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                    const height = week.answers ? Math.max(6, Math.round((week.answers / trendMax) * 100)) : 0
                    return (
                      <li key={week.start} className="flex min-w-0 flex-col justify-end gap-1">
                        <div
                          className="flex h-12 items-end overflow-hidden rounded-[3px] border border-ink/15 bg-paper"
                          title={`${label}: ${week.answers === 0 ? 'no answers' : `${week.answers} answers, ${week.correct} right`}`}
                        >
                          <div className="w-full rounded-[2px] bg-lime" style={{ height: `${height}%` }} />
                        </div>
                        <p className="text-center text-[11px] font-black leading-none tabular-nums">{week.answers}</p>
                        <p className="text-center text-[9.5px] font-semibold leading-tight tabular-nums text-ink-faint">{week.correct} right</p>
                        <p className="text-center text-[9.5px] font-extrabold uppercase tracking-[0.04em] leading-tight text-ink-soft">{label}</p>
                      </li>
                    )
                  })}
                </ul>
                <p className="mt-1.5 text-[10.5px] font-semibold text-ink-faint">
                  {trendEmpty
                    ? 'No answers in the last four weeks yet.'
                    : 'Each bar is one Monday-to-Sunday week, oldest on the left.'}
                </p>
              </div>
            </Patch>

            <Patch flat className="p-5">
              <SectionTitle>Focus next</SectionTitle>
              {weakest ? (
                <div className="mt-3">
                  <p className="text-[15px] font-black">{weakest.name}</p>
                  <p className="text-[12.5px] font-semibold text-ink-soft">
                    {scores[weakest.id].accuracy}% across {scores[weakest.id].answered} answers.
                  </p>
                  <Link to={`/quest/${weakest.id}`} className={buttonClass('lime', 'sm', 'no-print mt-3')}>
                    Practice {weakest.short.toLowerCase()}
                  </Link>
                </div>
              ) : (
                <p className="mt-3 text-[12.5px] font-semibold text-ink-soft">No answers yet — start with any lab.</p>
              )}
              {untouched.length > 0 && (
                <>
                  <p className="mt-4 text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink-faint">Not tried yet</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {untouched.map((subject) => (
                      <Chip key={subject.id} tone="paper">
                        {subject.short}
                      </Chip>
                    ))}
                  </div>
                </>
              )}
              <div className="mt-4 border-t-2 border-dashed border-ink/15 pt-3">
                <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink-faint">Missed lately</p>
                <ul className="mt-1.5 flex flex-col gap-1.5">
                  {missed.length === 0 && <li className="text-[12px] font-semibold text-ink-soft">Nothing missed yet.</li>}
                  {missed.slice(0, 6).map((entry) => (
                    <li key={entry.id} className="text-[11.5px] font-semibold leading-snug">
                      <span className="font-black text-clay-deep">✕</span> {entry.prompt}
                      <span className="text-ink-faint"> · {subjectById(entry.subject)?.short}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Patch>
          </div>

          <Patch flat className="p-5">
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-[10px] border-2 border-ink bg-lime">
                <ShieldCheck className="size-4" strokeWidth={2.8} />
              </span>
              <div className="min-w-0">
                <SectionTitle>{profile.stateCode === 'US' ? 'National baseline' : `${standard.name} homeschool rule`}</SectionTitle>
                <p className="mt-1.5 text-[14px] font-extrabold leading-snug">
                  {standard.name} · {standard.framework}
                </p>
                <p className="mt-1 text-[13px] font-semibold leading-relaxed text-ink-soft">{standard.homeschoolRule}</p>
                <p className="mt-1 text-[11px] font-semibold leading-relaxed text-ink-faint">
                  A summary, not legal advice. Confirm current requirements with your state before filing.
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <Chip tone="paper">{BANK_SIZE.toLocaleString()} unique questions</Chip>
                </div>
                <p className="mt-2 text-[11px] font-semibold leading-relaxed text-ink-faint">
                  Labels name the framework this lab is mapped to, without inventing per-question codes. Confirm current requirements with your state education department.
                </p>
              </div>
            </div>
          </Patch>
        </div>
      )}

      {tab === 'skills' && (
        <div className="flex flex-col gap-4">
          <Patch flat className="overflow-hidden p-0">
            <div className="border-b-[2.5px] border-ink px-5 py-3">
              <SectionTitle right={<span className="text-[11.5px] font-bold text-ink-faint">{SUBJECTS.length} labs</span>}>
                Mastery by lab
              </SectionTitle>
            </div>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-ink/15 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">
                  <th className="px-4 py-2">Lab</th>
                  <th className="px-2 py-2">Attempts</th>
                  <th className="px-2 py-2">Accuracy</th>
                  <th className="px-2 py-2">Level</th>
                  <th className="px-4 py-2 text-right">Next step</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {SUBJECTS.map((subject) => {
                  const score = scores[subject.id]
                  const level = masteryBand(score.accuracy, score.answered)
                  return (
                    <tr key={subject.id} className="text-[12.5px] font-semibold">
                      <td className="px-4 py-2.5 font-extrabold">{subject.name}</td>
                      <td className="px-2 py-2.5 tabular-nums text-ink-soft">{score.answered || '—'}</td>
                      <td className="px-2 py-2.5 tabular-nums">{score.answered ? `${score.accuracy}%` : '—'}</td>
                      <td className="px-2 py-2.5">
                        <Chip tone={level.tone}>{level.label}</Chip>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <Link to={`/quest/${subject.id}`} className="text-[11.5px] font-extrabold uppercase tracking-[0.06em] underline decoration-2 underline-offset-2">
                          Practice
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Patch>

          <div className="grid gap-4 lg:grid-cols-2">
            <Patch flat className="p-5">
              <SectionTitle right={<span className="text-[11.5px] font-bold text-ink-faint">{labsCovered}</span>}>
                Labs covered
              </SectionTitle>
              <ul className="mt-2.5 flex flex-col gap-1">
                {[...new Set(data.answers.map((answer) => answer.standard))].map((label) => (
                  <li key={label} className="truncate border-b border-dotted border-ink/20 pb-1 text-[11.5px] font-semibold text-ink-soft">
                    {label}
                  </li>
                ))}
                {data.answers.length === 0 && <li className="text-[12px] font-semibold text-ink-soft">No labs yet.</li>}
              </ul>
            </Patch>

            <Patch flat className="overflow-hidden p-0">
              <div className="border-b-[2.5px] border-ink px-5 py-3">
                <SectionTitle>Needs another look</SectionTitle>
              </div>
              {missed.length === 0 ? (
                <p className="px-5 py-6 text-[12.5px] font-semibold text-ink-soft">No missed questions yet.</p>
              ) : (
                <ul className="divide-y divide-ink/10">
                  {missed.map((entry) => (
                    <li key={entry.id} className="px-4 py-2">
                      <p className="text-[12px] font-bold leading-snug">{entry.prompt}</p>
                      <p className="text-[10.5px] font-semibold text-ink-faint">
                        {subjectById(entry.subject)?.name} · {entry.standard}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Patch>
          </div>
        </div>
      )}

      {tab === 'record' && (
        <div className="flex flex-col gap-4">
          <div className="no-print flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <select
                value={subjectFilter}
                onChange={(event) => setSubjectFilter(event.target.value as 'all' | SubjectId)}
                className="h-9 rounded-[10px] border-2 border-ink bg-card px-2 text-[12.5px] font-bold"
                aria-label="Filter by lab"
              >
                <option value="all">All labs</option>
                {SUBJECTS.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.short}
                  </option>
                ))}
              </select>
              <select
                value={resultFilter}
                onChange={(event) => setResultFilter(event.target.value as 'all' | 'correct' | 'review')}
                className="h-9 rounded-[10px] border-2 border-ink bg-card px-2 text-[12.5px] font-bold"
                aria-label="Filter by result"
              >
                <option value="all">All results</option>
                <option value="correct">Correct</option>
                <option value="review">Needs review</option>
              </select>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="paper"
                onClick={() =>
                  download(
                    `aethera-record-${dayKey()}.csv`,
                    [
                      'Date,Lab,Standard,Prompt,Result,XP',
                      ...data.answers.map((entry) =>
                        [
                          new Date(entry.at).toISOString(),
                          entry.subject,
                          entry.standard,
                          entry.prompt,
                          entry.correct ? 'correct' : 'review',
                          entry.xp,
                        ]
                          .map(csvCell)
                          .join(','),
                      ),
                    ].join('\n'),
                    'text/csv',
                  )
                }
              >
                <Download className="size-4" strokeWidth={2.8} />
                CSV
              </Button>
              <Button
                size="sm"
                variant="paper"
                onClick={async () => {
                  try {
                    const learner = learners.find(item => item.id === activeId)
                    if (!learner) return
                    const { exportCreative } = await import('../creative/storage')
                    const creative = await exportCreative([learner.id])
                    download(`aethera-record-${dayKey()}.json`, JSON.stringify({ ...recordFileFor(learner), creative }, null, 2), 'application/json')
                  } catch {
                    window.alert('The studio records could not be read. Retry from Settings before downloading a complete backup.')
                  }
                }}
              >
                <Download className="size-4" strokeWidth={2.8} />
                JSON
              </Button>
            </div>
          </div>

          <Patch flat className="overflow-hidden p-0">
            <div className="border-b-[2.5px] border-ink px-5 py-3">
              <SectionTitle
                right={
                  <span className="text-[11.5px] font-bold text-ink-faint">
                    {filtered.length > 1000 ? `latest 1,000 of ${filtered.length.toLocaleString()}` : `${filtered.length} entries`}
                  </span>
                }
              >
                Work samples
              </SectionTitle>
            </div>
            {filtered.length === 0 ? (
              <p className="px-5 py-8 text-center text-[13px] font-semibold text-ink-soft">Nothing recorded yet.</p>
            ) : (
              <div className="max-h-[70vh] overflow-y-auto">
                <table className="w-full border-collapse text-left">
                  <thead className="sticky top-0 bg-card">
                    <tr className="border-b-2 border-ink/15 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">
                      <th className="px-4 py-2">Date</th>
                      <th className="px-2 py-2">Lab</th>
                      <th className="px-2 py-2">Standard</th>
                      <th className="px-2 py-2">Result</th>
                      <th className="px-4 py-2 text-right">XP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/10">
                    {filtered.slice(0, 1000).map((entry) => (
                      <tr key={entry.id} className="text-[12px] font-semibold">
                        <td className="whitespace-nowrap px-4 py-2 tabular-nums text-ink-soft">
                          {new Date(entry.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </td>
                        <td className="px-2 py-2">{subjectById(entry.subject)?.short ?? entry.subject}</td>
                        <td className="max-w-[200px] truncate px-2 py-2 text-ink-faint">{entry.standard}</td>
                        <td className="px-2 py-2">
                          <span className={cx('inline-flex items-center gap-1 font-extrabold', entry.correct ? 'text-lime-deep' : 'text-clay-deep')}>
                            {entry.correct ? <Check className="size-3" strokeWidth={4} /> : <X className="size-3" strokeWidth={4} />}
                            {entry.correct ? 'Correct' : 'Review'}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-right tabular-nums">{entry.xp || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Patch>

          <Patch flat className="overflow-hidden p-0">
            <div className="border-b-[2.5px] border-ink px-5 py-3">
              <SectionTitle right={<span className="text-[11.5px] font-bold text-ink-faint">{data.sessionLog.length} sessions</span>}>
                Quests & time on task
              </SectionTitle>
            </div>
            {data.sessionLog.length === 0 ? (
              <p className="px-5 py-6 text-[12.5px] font-semibold text-ink-soft">No completed quests yet.</p>
            ) : (
              <ul className="divide-y divide-ink/10">
                {[...data.sessionLog].reverse().slice(0, 60).map((session) => (
                  <li key={`${session.at}-${session.subject}`} className="flex items-center gap-3 px-4 py-2 text-[12px] font-semibold">
                    <span className="w-24 shrink-0 tabular-nums text-ink-faint">
                      {new Date(session.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                    <span className="flex-1 truncate">{subjectById(session.subject)?.name ?? session.subject}</span>
                    <span className="tabular-nums">
                      {session.score}/{session.total}
                    </span>
                    <span className="w-14 text-right tabular-nums text-ink-soft">{formatDuration(session.seconds)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Patch>
        </div>
      )}

      {tab === 'settings' && (
        <div className="flex flex-col gap-4">
          <Patch flat className="p-5">
            <SectionTitle right={<span className="text-[11px] font-bold text-ink-faint">{learners.length} on this device</span>}>Learners</SectionTitle>
            <div className="mt-3 grid gap-2">
              {learners.map((learner) => {
                const isActive = learner.id === activeId
                return (
                  <div
                    key={learner.id}
                    className={cx(
                      'flex flex-wrap items-center gap-2 rounded-[12px] border-2 p-2.5',
                      isActive ? 'border-ink bg-lime/30' : 'border-ink/20 bg-paper',
                    )}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-[8px] border-2 border-ink bg-card text-[11px] font-black">
                      {learner.profile.explorer.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-extrabold leading-tight">{learner.profile.explorer}</p>
                      <p className="text-[11px] font-semibold text-ink-faint">
                        Grades {learner.profile.ageBand} · {learner.xp} XP · {learner.answers.length} answers
                      </p>
                    </div>
                    {isActive ? (
                      <Chip tone="ink">Active</Chip>
                    ) : (
                      <Button size="sm" variant="paper" onClick={() => switchLearner(learner.id)}>
                        Switch
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Remove ${learner.profile.explorer}`}
                      onClick={() => {
                        if (window.confirm(`Remove ${learner.profile.explorer} and their record from this device?`)) {
                          removeLearner(learner.id)
                        }
                      }}
                    >
                      <Trash2 className="size-4" strokeWidth={2.8} />
                    </Button>
                  </div>
                )
              })}
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-[1.2fr_0.9fr_1fr_auto] sm:items-end">
              <Field label="New explorer">
                <Input value={newName} onChange={(event) => setNewName(event.target.value.slice(0, 24))} placeholder="e.g. Sam" />
              </Field>
              <Field label="Grade band">
                <Select value={newBand} onChange={(event) => setNewBand(event.target.value as AgeBandId)}>
                  {AGE_BANDS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Standards">
                <Select value={newState} onChange={(event) => setNewState(event.target.value)}>
                  {STATE_LIST.map((state) => (
                    <option key={state.code} value={state.code}>
                      {state.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Button
                variant="lime"
                disabled={!newName.trim()}
                onClick={() => {
                  addLearner({ explorer: newName, ageBand: newBand, stateCode: newState })
                  setNewName('')
                }}
              >
                Add learner
              </Button>
            </div>
            <p className="mt-2 text-[11.5px] font-semibold text-ink-faint">
              Each learner keeps their own XP, streak, answers, session time and report. Switching never deletes anything.
            </p>
          </Patch>

          <Patch flat className="p-5">
            <SectionTitle>Child profile</SectionTitle>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field label="Explorer name">
                <Input value={draftName} onChange={(event) => setDraftName(event.target.value.slice(0, 24))} />
              </Field>
              <Field label="Grade band">
                <Select value={draftBand} onChange={(event) => setDraftBand(event.target.value as AgeBandId)}>
                  {AGE_BANDS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label} · {item.note}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="State standards" hint="Pick a state for filing codes, or keep the national baseline.">
                <Select value={draftState} onChange={(event) => setDraftState(event.target.value)}>
                  {STATE_LIST.map((state) => (
                    <option key={state.code} value={state.code}>
                      {state.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Daily question goal" hint="5–50 questions a day.">
                <Input
                  type="number"
                  min={5}
                  max={50}
                  value={draftGoal}
                  onChange={(event) => setDraftGoal(Number(event.target.value))}
                />
              </Field>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Button
                size="sm"
                variant="lime"
                onClick={() => {
                  updateProfile({ explorer: draftName.trim() || profile.explorer, ageBand: draftBand, stateCode: draftState })
                  setDailyGoal(draftGoal)
                  setSaved(true)
                  setTimeout(() => setSaved(false), 2000)
                }}
              >
                <Save className="size-4" strokeWidth={2.8} />
                Save profile
              </Button>
              {saved && <span className="text-[12px] font-bold text-lime-deep">Saved.</span>}
            </div>
          </Patch>

          <Patch flat className="p-5">
            <SectionTitle right={<Chip tone={voicePrefs.autoRead ? 'lime' : 'paper'}>{voicePrefs.autoRead ? 'Reading aloud' : 'Tap to hear'}</Chip>}>
              Read aloud
            </SectionTitle>
            <p className="mt-1.5 text-[12px] font-semibold leading-relaxed text-ink-soft">
              Four narrators read with the voices already installed in this browser: Kip, Sprout, Nova and Bramble.
              Each one looks for its own voice here, so they do not all sound the same. The words are the academy's own
              questions and explanations — nothing is recorded, uploaded or written by a cloud model.
            </p>

            {!voiceReady ? (
              <p className="mt-3 rounded-[10px] border-2 border-dashed border-ink/25 bg-paper px-3 py-2 text-[12px] font-bold leading-relaxed">
                No on-device reading voice is available in this browser yet. Listen buttons appear when a local
                voice loads. A voice installed in Windows may not be exposed by every browser; online voices are not used.
              </p>
            ) : (
              <>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {NARRATORS.map((narrator) => {
                    const active = voicePrefs.narrator === narrator.id
                    return (
                      <button
                        key={narrator.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setVoicePrefs({ narrator: narrator.id })
                          speakVoice([`I am ${narrator.name}. ${narrator.note}`], {
                            id: `narrator-${narrator.id}`,
                            band: profile.ageBand,
                            narrator: narrator.id,
                          })
                        }}
                        className={cx(
                          'rounded-[12px] border-2 p-2.5 text-left transition-colors',
                          active ? 'border-ink bg-lime/40' : 'border-ink/20 bg-paper hover:bg-lime/20',
                        )}
                      >
                        <span className="flex items-center gap-1.5 text-[13px] font-extrabold">
                          <Volume2 className="size-3.5" strokeWidth={3} />
                          {narrator.name}
                        </span>
                        <span className="mt-0.5 block text-[11.5px] font-semibold leading-snug text-ink-soft">
                          {narrator.note}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">
                      Every question, out loud
                    </span>
                    <Button
                      variant={voicePrefs.autoRead ? 'lime' : 'paper'}
                      aria-pressed={voicePrefs.autoRead}
                      onClick={() => setVoicePrefs({ autoRead: !voicePrefs.autoRead })}
                    >
                      {voicePrefs.autoRead ? 'On — read each one' : 'Off — tap to hear'}
                    </Button>
                    <span className="text-[12px] font-medium text-ink-faint">
                      Reads the question, the options and the reason after an answer.
                    </span>
                  </div>
                  <Field label="Pace" hint="Younger bands are already read more slowly.">
                    <Select
                      value={String(voicePrefs.rate)}
                      onChange={(event) => setVoicePrefs({ rate: Number(event.target.value) })}
                    >
                      <option value="0.8">Slow</option>
                      <option value="1">Steady</option>
                      <option value="1.2">Quick</option>
                    </Select>
                  </Field>
                  <Field
                    label="Voice on this device"
                    hint={
                      voices.length
                        ? 'This browser supplies the list. Only device voices are used; online voices stay unavailable. An available local Microsoft voice is preferred for Kip.'
                        : 'The browser is still loading its voice list.'
                    }
                  >
                    <Select
                      value={voicePrefs.voiceURI ?? ''}
                      onChange={(event) => setVoicePrefs({ voiceURI: event.target.value || null })}
                    >
                      <option value="">Best available</option>
                      {voiceOptions(voices).map((option) => (
                        <option key={option.uri} value={option.uri} disabled={!option.local}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <div className="flex flex-col justify-end gap-1.5">
                    <Button
                      variant="ink"
                      onClick={() =>
                        speakVoice(
                          [
                            `Hi. I am ${narratorName(voicePrefs.narrator)}. Let’s work through an example together. Bring your notebook. The word Bring asks someone to do an action, so this is a command. Now read this sentence: The school ___ gave a speech.`,
                          ],
                          { id: 'voice-test', band: profile.ageBand },
                        )
                      }
                    >
                      <Volume2 className="size-4" strokeWidth={2.8} />
                      Test the voice
                    </Button>
                  </div>
                </div>
                <p className="mt-3 text-[11.5px] font-medium leading-relaxed text-ink-faint">
                  Want more voices? Windows adds free language voice packs under Settings → Time &amp; Language →
                  Speech → Manage voices → Add voices. Apple devices offer voice settings under
                  Accessibility → Spoken Content → Voices. Availability varies by browser; reload and check this list. Details:{' '}
                  <span className="font-bold">docs/voice-guide.md</span>.
                </p>
              </>
            )}
          </Patch>

          <Patch flat className="p-5">
            <SectionTitle right={<Chip tone={music.prefs.on ? 'lime' : 'paper'}>{music.prefs.on ? 'Playing' : 'Off'}</Chip>}>
              Background music
            </SectionTitle>
            <p className="mt-1.5 text-[12px] font-semibold leading-relaxed text-ink-soft">
              Two short, loopable tracks that ship with the academy and play from this device, so they work with the
              network off. Off until you turn it on, with its own volume, separate from the sound effects.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">Music</span>
                <Button variant={music.prefs.on ? 'lime' : 'paper'} aria-pressed={music.prefs.on} onClick={music.toggle}>
                  <Music className="size-4" strokeWidth={2.8} />
                  {music.prefs.on ? 'On — playing' : 'Off — silent'}
                </Button>
                <span className="text-[12px] font-medium text-ink-faint">Keeps playing while you move around the academy.</span>
              </div>
              <Field label="Track" hint={musicChosen.credit}>
                <Select value={music.prefs.track} onChange={(event) => music.setPrefs({ track: event.target.value })}>
                  {MUSIC_TRACKS.map((track) => (
                    <option key={track.id} value={track.id}>
                      {track.title}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Music volume" hint={`${Math.round(music.prefs.volume * 100)}% — separate from the sound effects.`}>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={music.prefs.volume}
                  aria-label="Music volume"
                  onChange={(event) => music.setPrefs({ volume: Number(event.target.value) })}
                  className="h-2 w-full cursor-pointer"
                  style={{ accentColor: 'var(--color-ink)' }}
                />
              </Field>
              <div className="flex flex-col justify-end">
                <p className="text-[11px] font-medium leading-relaxed text-ink-faint">
                  {musicChosen.title} · {musicChosen.license}. Credit: <span className="font-bold">{musicChosen.credit}</span>.
                  Every track and its source is listed in <span className="font-bold">docs/music-credits.md</span>.
                </p>
              </div>
            </div>
          </Patch>

          <Patch flat className="p-5">
            <SectionTitle>Parent PIN</SectionTitle>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field label="New 4-digit PIN">
                <Input
                  value={newPin}
                  inputMode="numeric"
                  onChange={(event) => {
                    setNewPin(event.target.value.replace(/\D/g, '').slice(0, 4))
                    setPinNote('')
                  }}
                />
              </Field>
              <Field label="Confirm PIN">
                <Input
                  value={confirmPin}
                  inputMode="numeric"
                  onChange={(event) => {
                    setConfirmPin(event.target.value.replace(/\D/g, '').slice(0, 4))
                    setPinNote('')
                  }}
                />
              </Field>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Button
                size="sm"
                variant="ink"
                onClick={() => {
                  if (newPin.length !== 4) {
                    setPinNote('Use four digits.')
                    return
                  }
                  if (newPin !== confirmPin) {
                    setPinNote('The two PINs do not match.')
                    return
                  }
                  setPin(newPin)
                  setNewPin('')
                  setConfirmPin('')
                  setPinNote('PIN updated.')
                }}
              >
                <KeyRound className="size-4" strokeWidth={2.8} />
                Update PIN
              </Button>
              {pinNote && <span className="text-[12px] font-bold text-ink-soft">{pinNote}</span>}
            </div>
          </Patch>

          <Patch flat className="p-5">
            <SectionTitle>This device</SectionTitle>
              <ExportAll />
            <p className="mt-2 text-[12.5px] font-semibold leading-relaxed text-ink-soft">
              Progress lives in this browser only — no account, no ads, nothing uploaded. The CSV and JSON buttons save the active learner's record, and a saved JSON file can be loaded back below — or from the welcome screen — if this browser is cleared or a child moves to another device.
            </p>
            <div className="mt-3">
              <RestoreRecord />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {confirmReset ? (
                <>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmReset(false)}>
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    variant="paper"
                    onClick={() => {
                      resetProgress()
                      setConfirmReset(false)
                    }}
                  >
                    <RotateCcw className="size-4" strokeWidth={2.8} />
                    Reset progress only
                  </Button>
                </>
              ) : (
                <Button size="sm" variant="paper" onClick={() => setConfirmReset(true)}>
                  <RotateCcw className="size-4" strokeWidth={2.8} />
                  Reset progress
                </Button>
              )}
              {confirmDelete ? (
                <>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
                    Cancel
                  </Button>
                  <Button size="sm" variant="ink" onClick={() => resetEverything()}>
                    <Trash2 className="size-4" strokeWidth={2.8} />
                    Delete everything
                  </Button>
                </>
              ) : (
                <Button size="sm" variant="paper" onClick={() => setConfirmDelete(true)}>
                  <Trash2 className="size-4" strokeWidth={2.8} />
                  Delete everything
                </Button>
              )}
            </div>
          </Patch>
        </div>
      )}

      {/* printable summary for the portfolio file */}
      <section className="print-only mt-4">
        <h2 className="text-[13pt] font-black">Learning summary</h2>
        <p className="text-[9pt] font-semibold">
          {answered} answers · {correct} correct · {accuracy}% accuracy · {data.sessions} quests · {data.streak}-day streak · level {rank.level} ({rank.title}) ·{' '}
          {data.xp} XP
        </p>
        <table className="mt-2 w-full border-collapse text-left text-[9pt]">
          <thead>
            <tr>
              {['Lab', 'Attempts', 'Accuracy', 'Level'].map((heading) => (
                <th key={heading} className="border-b-2 border-ink py-1 pr-2 font-black uppercase tracking-[0.08em]">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SUBJECTS.map((subject) => {
              const score = scores[subject.id]
              return (
                <tr key={subject.id}>
                  <td className="border-b border-ink/25 py-1 pr-2 font-bold">{subject.name}</td>
                  <td className="border-b border-ink/25 py-1 pr-2 tabular-nums">{score.answered || '—'}</td>
                  <td className="border-b border-ink/25 py-1 pr-2 tabular-nums">{score.answered ? `${score.accuracy}%` : '—'}</td>
                  <td className="border-b border-ink/25 py-1 pr-2">{masteryBand(score.accuracy, score.answered).label}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <h2 className="mt-4 text-[13pt] font-black">Recent work samples</h2>
        <table className="w-full border-collapse text-left text-[8.5pt]">
          <tbody>
            {[...data.answers]
              .reverse()
              .slice(0, 40)
              .map((entry) => (
                <tr key={entry.id}>
                  <td className="border-b border-ink/20 py-1 pr-2 whitespace-nowrap">
                    {new Date(entry.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </td>
                  <td className="border-b border-ink/20 py-1 pr-2">{subjectById(entry.subject)?.short}</td>
                  <td className="border-b border-ink/20 py-1 pr-2">{entry.prompt}</td>
                  <td className="border-b border-ink/20 py-1 pr-2 font-bold">{entry.correct ? 'Correct' : 'Review'}</td>
                </tr>
              ))}
          </tbody>
        </table>
        <p className="mt-4 text-[8pt] font-semibold">{standard.homeschoolRule}</p>
        <p className="mt-1 text-[7pt] font-semibold">A summary, not legal advice. Confirm current requirements with your state.</p>
        <div className="mt-6 flex justify-between text-[8.5pt] font-bold uppercase tracking-[0.08em]">
          <p>Parent signature ____________________________</p>
          <p>Date ________________</p>
        </div>
      </section>

      <p className="no-print text-[11px] font-semibold text-ink-faint">
        Aethera Academy · free forever · AGPL-3.0 · no accounts, no ads, no uploads.
      </p>
    </div>
  )
}
