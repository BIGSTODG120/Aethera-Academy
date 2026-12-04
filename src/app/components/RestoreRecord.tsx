import { Upload } from 'lucide-react'
import { useRef, useState } from 'react'

import { learnerFromRecord, useAcademy, type Learner } from '../academy/store'
import { Button } from './ui'

/**
 * Load a record saved by the parent corner's JSON button back onto this
 * device. The file names a child, so a restored record joins as a new learner
 * or replaces the learner already using that name — never a different one.
 */
export function RestoreRecord() {
  const { learners, restoreLearner } = useAcademy()
  const file = useRef<HTMLInputElement>(null)
  const [record, setRecord] = useState<Learner | null>(null)
  const [note, setNote] = useState('')

  const matching = record
    ? (learners.find(
        (item) => item.profile.explorer.trim().toLowerCase() === record.profile.explorer.trim().toLowerCase(),
      ) ?? null)
    : null

  async function read(input: HTMLInputElement) {
    const chosen = input.files?.[0]
    // Clear the picker so choosing the same file twice still fires a change.
    input.value = ''
    if (!chosen) return
    setNote('')
    try {
      const parsed = learnerFromRecord(JSON.parse(await chosen.text()))
      setRecord(parsed)
      if (!parsed) setNote('That file is not an Aethera record. Use the JSON file the parent corner saved.')
    } catch {
      setRecord(null)
      setNote('That file could not be read as JSON.')
    }
  }

  return (
    <div className="rounded-[12px] border-2 border-dashed border-ink/25 bg-paper/60 p-3">
      <p className="text-[12.5px] font-extrabold">Restore a saved record</p>
      <p className="mt-1 text-[11.5px] font-semibold leading-relaxed text-ink-soft">
        Load a JSON record back after this browser is cleared, or onto another device.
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

      {record && (
        <div className="mt-2.5 rounded-[10px] border-2 border-ink bg-card p-2.5">
          <p className="text-[12px] font-extrabold leading-snug">
            Restore {record.profile.explorer}? {record.answers.length} answers · {record.xp} XP
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-ink-soft">
            {matching
              ? `Replaces ${matching.profile.explorer}'s record on this device.`
              : 'Joins this device as a new learner.'}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="lime"
              onClick={() => {
                restoreLearner(record, matching?.id ?? null)
                setNote(
                  `${record.profile.explorer}'s record restored: ${record.answers.length} answers, ${record.xp} XP.`,
                )
                setRecord(null)
              }}
            >
              Restore
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setRecord(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
      {note && <p className="mt-2 text-[11.5px] font-bold text-ink-soft">{note}</p>}
    </div>
  )
}
