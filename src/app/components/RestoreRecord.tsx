import { Upload } from 'lucide-react'
import { useRef, useState } from 'react'

import { matchExisting, recordsFromFile, useAcademy, type Learner, type ParsedRecord } from '../academy/store'
import { Button } from './ui'
import type { CreativeBackup } from '../creative/storage'

interface Target {
  record: ParsedRecord
  /** The learner on this device this record replaces, if any. */
  replace: Learner | null
}

function targetFor(record: ParsedRecord, learners: Learner[]): Target {
  return { record, replace: matchExisting(record, learners) }
}

function describe(target: Target) {
  if (target.replace) return `Replaces ${target.replace.profile.explorer}'s record on this device.`
  if (target.record.hadId) return 'Joins this device as a new learner.'
  // Only files saved before ids were written into them reach this branch.
  return 'Joins this device as a new learner — this older file carries no id to match.'
}

/**
 * Load a record saved by the parent corner's JSON button back onto this
 * device. A record matches the learner with the same stable id, which is how
 * two children called Sam keep separate histories; a file saved before ids
 * existed falls back to the exact display name.
 */
export function RestoreRecord() {
  const { learners, restoreLearner } = useAcademy()
  const file = useRef<HTMLInputElement>(null)
  const [targets, setTargets] = useState<Target[] | null>(null)
  const [note, setNote] = useState('')
  const [creative, setCreative] = useState<CreativeBackup | null>(null)

  async function read(input: HTMLInputElement) {
    const chosen = input.files?.[0]
    // Clear the picker so choosing the same file twice still fires a change.
    input.value = ''
    if (!chosen) return
    setNote('')
    try {
      if (chosen.size > 20_000_000) throw new Error('The record file exceeds 20 MB. Split it into smaller learner backups.')
      const value = JSON.parse(await chosen.text())
      const { parseCreative } = await import('../creative/storage')
      const creativeData = parseCreative(value.creative)
      if (!creativeData) throw new Error('This file contains an unsupported or damaged studio record.')
      const parsed = recordsFromFile(value)
      setCreative(creativeData)
      setTargets(parsed.length ? parsed.map((record) => targetFor(record, learners)) : null)
      if (!parsed.length) setNote('That file is not an Aethera record. Use the JSON file the parent corner saved.')
    } catch (error) {
      setTargets(null)
      setCreative(null)
      setNote(error instanceof SyntaxError ? 'That file could not be read as JSON.' : (error as Error).message)
    }
  }

  async function restoreAll() {
    if (!targets?.length) return
    if (creative && (creative.documents.length || creative.books.length)) {
      try {
        const { importCreative } = await import('../creative/storage')
        await importCreative(creative, Object.fromEntries(targets.map(target => [target.record.learner.id, target.replace?.id ?? target.record.learner.id])))
      } catch {
        setNote('Studio restore failed. The existing learner records have not been replaced. Free storage and retry.')
        return
      }
    }
    for (const target of targets) restoreLearner(target.record.learner, target.replace?.id ?? null)
    const names = targets.map((target) => target.record.learner.profile.explorer)
    const answers = targets.reduce((sum, target) => sum + target.record.learner.answers.length, 0)
    setNote(
      names.length === 1
        ? `${names[0]}'s record restored: ${answers} answers.`
        : `${names.length} records restored: ${names.join(', ')}. ${answers} answers in all.`,
    )
    setTargets(null)
  }

  return (
    <div className="rounded-[12px] border-2 border-dashed border-ink/25 bg-paper/60 p-3">
      <p className="text-[12.5px] font-extrabold">Restore a saved record</p>
      <p className="mt-1 text-[11.5px] font-semibold leading-relaxed text-ink-soft">
        Load a JSON record back after this browser is cleared, or onto another device. A whole-device file restores
        every child in it.
      </p>
      <input
        ref={file}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        aria-label="Choose a saved record file"
        onChange={(event) => void read(event.currentTarget)}
      />
      <div className="mt-2.5 flex flex-wrap gap-2">
        <Button size="sm" variant="paper" onClick={() => file.current?.click()}>
          <Upload className="size-4" strokeWidth={2.8} />
          Choose a record file
        </Button>
      </div>

      {targets && (
        <div className="mt-2.5 rounded-[10px] border-2 border-ink bg-card p-2.5">
          <p className="text-[12px] font-extrabold leading-snug">
            {targets.length === 1
              ? `Restore ${targets[0].record.learner.profile.explorer}? ${targets[0].record.learner.answers.length} answers · ${targets[0].record.learner.xp} XP`
              : `Restore ${targets.length} records?`}
          </p>
          <ul className="mt-1.5 space-y-1">
            {targets.map((target) => (
              <li key={`${target.record.learner.id}-${target.record.learner.profile.explorer}`} className="text-[11px] font-semibold text-ink-soft">
                <span className="font-extrabold text-ink">{target.record.learner.profile.explorer}</span> ·{' '}
                {target.record.learner.answers.length} answers · {target.record.learner.xp} XP — {describe(target)}
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" variant="lime" onClick={restoreAll}>
              {targets.length === 1 ? 'Restore' : `Restore ${targets.length} records`}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setTargets(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
      {note && <p className="mt-2 text-[11.5px] font-bold text-ink-soft">{note}</p>}
    </div>
  )
}
