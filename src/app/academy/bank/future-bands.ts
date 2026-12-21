import type { Draft, SubjectId } from './core'

// Assign these practice families by the task being taught, never by their
// position in a ranked list or by a quota for each grade band.
const MIDDLE: Partial<Record<SubjectId, Set<string>>> = {
  ai: new Set(['geo','two','logic','bool','aicon','deep','learn']),
  cyber: new Set(['cterm','https']),
  engineering: new Set(['gear','lever','ramp','pulley','series','scale','x-gear','x-series','x-pulley','x-scale','y-gear','y-series']),
  trades: new Set(['tile','fraction']),
  debate: new Set(['fallacy','structure','vocab','negotiate','evidence','scenario']),
  construction: new Set(['x-concrete','y-concrete','x-studs','x-drywall','x-rebar']),
  logistics: new Set(['x-fuel']),
}

export function futureBands(subject: SubjectId, rows: Draft[]): Draft[] {
  return rows.map(row => ({
    ...row,
    band: row.band ?? (MIDDLE[subject]?.has(row.key.split(':')[0]) ? '6-8' : '3-5'),
  }))
}
