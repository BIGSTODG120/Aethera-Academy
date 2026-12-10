// A small client-side matcher for the Services page. No index service, no
// network: the page hands in the text of each row, and every token in the
// query must appear somewhere in that text. Kept pure so a bun test holds it.
//
// The app does not claim per-question standard codes (see standards.ts), so a
// "standard" here is a state or framework name, not a citation.

/** Lowercase, trim, and split on any run of spaces. An empty query is no words. */
export function tokens(query: string): string[] {
  return query.toLowerCase().trim().split(/\s+/).filter(Boolean)
}

/** True when every word of the query appears in the text, in any order. */
export function matchesQuery(query: string, text: string): boolean {
  const words = tokens(query)
  if (!words.length) return true
  const haystack = text.toLowerCase()
  return words.every((word) => haystack.includes(word))
}

/**
 * The rows whose text holds every word of the query. An empty query returns a
 * copy of every row, so the caller can render it unchanged.
 */
export function filterByQuery<T>(query: string, rows: readonly T[], textOf: (row: T) => string): T[] {
  if (!tokens(query).length) return rows.slice()
  return rows.filter((row) => matchesQuery(query, textOf(row)))
}
