import { Download } from 'lucide-react'
import { useState } from 'react'

import { dayKey, recordSetFileFor, useAcademy } from '../academy/store'
import { Button } from './ui'

export function saveJsonFile(filename: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * One file for the whole device: every child's record, each carrying its own
 * stable id so a restore puts the right history back on the right learner even
 * when two children share a name.
 */
export function ExportAll() {
  const { learners } = useAcademy()
  const [note, setNote] = useState('')
  const [incomplete, setIncomplete] = useState(false)

  async function saveAll() {
    if (!learners.length) return
    try {
      const { exportCreative } = await import('../creative/storage')
      const creative = await exportCreative(learners.map(learner => learner.id))
      saveJsonFile(`aethera-records-${dayKey()}.json`, JSON.stringify({ ...recordSetFileFor(learners), creative }, null, 2))
      setIncomplete(false)
    } catch {
      setNote('The studio records could not be read. Retry before downloading a complete backup.')
      setIncomplete(true)
      return
    }
    setNote(
      learners.length === 1
        ? `Saved ${learners[0].profile.explorer}'s record.`
        : `Saved all ${learners.length} records: ${learners.map((learner) => learner.profile.explorer).join(', ')}.`,
    )
  }

  return (
    <div className="rounded-[12px] border-2 border-dashed border-ink/25 bg-paper/60 p-3">
      <p className="text-[12.5px] font-extrabold">Save every record at once</p>
      <p className="mt-1 text-[11.5px] font-semibold leading-relaxed text-ink-soft">
        One JSON file with every child on this device. Each record keeps its own identity, so restoring the file
        never merges two children who share a name.
      </p>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <Button size="sm" variant="paper" onClick={saveAll} disabled={!learners.length}>
          <Download className="size-4" strokeWidth={2.8} />
          {learners.length > 1 ? `Save all ${learners.length} records` : 'Save the record file'}
        </Button>
        <span className="text-[11px] font-semibold text-ink-soft">
          {learners.length ? learners.map((learner) => learner.profile.explorer).join(' · ') : 'No learners yet'}
        </span>
      </div>
      {note && <p className="mt-2 text-[11.5px] font-bold text-ink-soft">{note}</p>}
      {incomplete && <Button size="sm" variant="paper" className="mt-2" onClick={() => saveJsonFile(`aethera-learning-only-${dayKey()}.json`, JSON.stringify({ ...recordSetFileFor(learners), creativeUnavailable: true }, null, 2))}>Download learning record only (studio work excluded)</Button>}
    </div>
  )
}
