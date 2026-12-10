import { Download, TriangleAlert } from 'lucide-react'
import { useState } from 'react'

import { dayKey, recordSetFileFor, useAcademy } from '../academy/store'
import { Button } from './ui'
import { saveJsonFile } from './ExportAll'

/**
 * The browser can refuse a write: a full store, a private window, a locked
 * profile. The vault keeps working in memory, so the child sees nothing wrong
 * until the tab closes and the work is gone. This banner says so as soon as a
 * write fails and hands over the one thing that survives the device: a record
 * file.
 */
export function SaveWarning() {
  const { saveFailed, learners } = useAcademy()
  const [note, setNote] = useState('')

  if (!saveFailed) return null

  function saveRecord() {
    if (!learners.length) return
    saveJsonFile(`aethera-records-${dayKey()}.json`, JSON.stringify(recordSetFileFor(learners), null, 2))
    setNote('Record file saved. Keep it somewhere safe. Load it back from the welcome screen or Settings.')
  }

  return (
    <div className="no-print border-b-[2.5px] border-ink bg-clay" role="alert">
      <div className="mx-auto flex max-w-[1080px] flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:px-7">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[11px] border-[2.5px] border-ink bg-paper">
          <TriangleAlert className="size-4" strokeWidth={3} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-extrabold leading-tight">This device is not saving new work.</p>
          <p className="mt-0.5 text-[11.5px] font-semibold leading-relaxed text-ink/80">
            The browser refused the last save, so answers and work from now can disappear when this tab closes. Save a
            record file to keep them. Then free space in the browser: remove old artwork or old site data, or use
            another browser profile.
          </p>
          {note && <p className="mt-1 text-[11.5px] font-bold text-ink">{note}</p>}
        </div>
        <Button size="sm" variant="ink" onClick={saveRecord} disabled={!learners.length} className="shrink-0">
          <Download className="size-4" strokeWidth={2.8} />
          Save a record file
        </Button>
      </div>
    </div>
  )
}
