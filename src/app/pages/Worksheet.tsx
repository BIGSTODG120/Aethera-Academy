import { Blocks, Pencil, PenLine, Printer, RefreshCw, Scissors } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'

import { BANK_COUNTS } from '../academy/bank'
import { BANK_SIZE, labsForGrade, subjectById, type SubjectId } from '../academy/curriculum'
import { loadSheetLedger, saveSheetLedger } from '../academy/sheet-ledger'
import { buildSheet, type SheetSet } from '../academy/sheets'
import { getStandard } from '../academy/standards'
import { useAcademy } from '../academy/store'
import { Crest } from '../components/Crest'
import { Button, Chip } from '../components/ui'
import { cx } from '../lib/cx'

// Print profiles from the attached Print Quality Kit (Nov 30, 2026):
// US Letter, 0.5 in safe margin, 0.75 in binding edge, no bleed, vector text
// and rules, 300 PPI minimum for any placed raster, print at 100%.

const LETTERS = ['A', 'B', 'C', 'D']
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const DIGITS = '0123456789'.split('')
const TRACE_ROWS = 7
const CARD_COUNT = 6

type Mode = 'practice' | 'tracing' | 'builder' | 'cards'

const MODES: { id: Mode; label: string; hint: string; icon: typeof Pencil }[] = [
  { id: 'practice', label: 'Practice', hint: 'Ten questions + answer key', icon: Pencil },
  { id: 'tracing', label: 'Tracing', hint: 'Handwriting warm-up', icon: PenLine },
  { id: 'builder', label: 'Word builder', hint: 'Clues + letter bank', icon: Blocks },
  { id: 'cards', label: 'Cut-out cards', hint: 'Six fold cards', icon: Scissors },
]

export function Worksheet() {
  const { data } = useAcademy()
  const profile = data.profile
  const standard = getStandard(profile?.stateCode ?? 'US')
  const [subjectId, setSubjectId] = useState<SubjectId>('math')
  const [mode, setMode] = useState<Mode>('practice')
  const [sheet, setSheet] = useState<SheetSet>(() => buildSheet(loadSheetLedger(), 'math', standard, profile?.ageBand))

  useEffect(() => {
    saveSheetLedger(sheet.ledger)
  }, [sheet.ledger])

  const labs = labsForGrade(profile?.ageBand ?? '3-5')
  const subject = subjectById(subjectId) ?? labs[0]
  const questions = sheet.questions
  const builderWords = sheet.words
  const cardQuestions = questions.slice(0, CARD_COUNT)
  const traceLetters = ALPHABET.slice(sheet.traceStart, sheet.traceStart + TRACE_ROWS)

  function regenerate(nextSubjectId: SubjectId, nextMode: Mode) {
    setSubjectId(nextSubjectId)
    setMode(nextMode)
    setSheet(buildSheet(sheet.ledger, nextSubjectId, standard, profile?.ageBand))
  }

  if (!profile) return null

  const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  const activeMode = MODES.find((item) => item.id === mode) ?? MODES[0]

  const sheetTitle =
    mode === 'tracing'
      ? 'Handwriting tracing'
      : mode === 'builder'
        ? 'Word builder'
        : mode === 'cards'
          ? 'Cut-out cards'
          : `${subject.name} · mission sheet ${sheet.ledger.sheets}`

  const instructions: Record<Mode, string> = {
    practice: 'Circle one letter per question, then show your thinking on the line. Every question is different from the last sheet. Ten correct is a clean sweep.',
    tracing: 'Trace the dark model, then the gray guides, then write the letter once on your own. Keep the pencil on the dotted line and go slowly.',
    builder: 'Read the clue, unscramble the letter tiles and write the word in the boxes. Every word is spelled with the letters shown — no extras.',
    cards: 'Cut along the dashed lines, fold the answer under the flap and quiz yourself or a partner. Six cards, one topic, five minutes.',
  }

  return (
    <div className="flex flex-col gap-4">
      <Link to="/color-learn" className="no-print rounded-[14px] border-2 border-ink bg-lime p-4 text-[14px] font-bold">New: Color & Learn — 57 illustrated activities, on screen and in print →</Link>
      <div className="no-print flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">Portfolio artifact · print-ready</p>
          <h1 className="mt-1 text-[28px] font-black leading-none tracking-[-0.03em]">Worksheet studio</h1>
          <p className="mt-1.5 max-w-[560px] text-[12.5px] font-semibold text-ink-soft">
            Four printable formats from the {BANK_SIZE.toLocaleString()}-question bank: practice with an answer key, tracing,
            word builders and cut-out flashcards.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="worksheet-subject">
            Subject
          </label>
          <select
            id="worksheet-subject"
            value={subjectId}
            onChange={(event) => regenerate(event.target.value as SubjectId, mode)}
            className="h-11 rounded-[12px] border-[2.5px] border-ink bg-card px-3 text-[13.5px] font-extrabold"
          >
            {labs.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <Button variant="paper" size="md" onClick={() => regenerate(subjectId, mode)}>
            <RefreshCw className="size-4" strokeWidth={2.8} />
            New sheet
          </Button>
          <Button variant="lime" size="md" onClick={() => window.print()}>
            <Printer className="size-4" strokeWidth={2.8} />
            Print / Save PDF
          </Button>
        </div>
      </div>

      <div className="no-print grid gap-2 sm:grid-cols-4">
        {MODES.map((item) => {
          const Icon = item.icon
          const active = item.id === mode
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => regenerate(subjectId, item.id)}
              className={cx(
                'flex items-center gap-2.5 rounded-[14px] border-[2.5px] border-ink px-3 py-2.5 text-left transition-colors',
                active ? 'bg-ink text-paper shadow-[4px_4px_0_var(--color-ink)]' : 'bg-card hover:bg-lime/40',
              )}
            >
              <Icon className="size-4 shrink-0" strokeWidth={2.8} />
              <span className="min-w-0">
                <span className="block text-[12.5px] font-extrabold leading-tight">{item.label}</span>
                <span className={cx('block text-[10.5px] font-semibold', active ? 'text-paper/70' : 'text-ink-faint')}>{item.hint}</span>
              </span>
            </button>
          )
        })}
      </div>

      {/* ---------------- printed sheet ---------------- */}
      {/* The page inset is for the screen preview only: the print rules drop
          every side and keep the measured 0.75 in binding edge. */}
      <article className="print-sheet mx-auto w-full max-w-[820px] bg-white p-6 text-ink">
        <section className="page-1">
          <header className="flex items-end justify-between gap-4 border-b-[3px] border-ink pb-2">
            <div className="flex items-center gap-3">
              <Crest className="w-[54px] shrink-0" wordmark={false} />
              <div>
                <p className="text-[13pt] font-black uppercase leading-none tracking-[0.16em]">Aethera Academy</p>
                <p className="text-[8pt] font-extrabold uppercase tracking-[0.22em] text-ink-soft">{sheetTitle}</p>
              </div>
            </div>
            <div className="max-w-[252px] text-right text-[8pt] font-bold uppercase leading-relaxed tracking-[0.05em]">
              <p>{standard.framework}</p>
              <p className="text-ink-soft">
                {standard.name}
                {` · ${subject.label}`}
              </p>
            </div>
          </header>

          <div className="mt-2 flex flex-wrap items-end justify-between gap-2 text-[9pt] font-bold">
            <p>
              Explorer <span className="ml-1 inline-block w-[118px] border-b border-ink" />{' '}
              <span className="ml-3 text-ink-soft">Age</span> <span className="ml-1 inline-block w-[34px] border-b border-ink" />
            </p>
            <p>
              Date <span className="ml-1 inline-block w-[92px] border-b border-ink" />{' '}
              <span className="ml-3 text-ink-soft">{mode === 'practice' ? 'Score' : 'Tries'}</span>{' '}
              <span className="ml-1 inline-block w-[38px] border-b border-ink" />
            </p>
          </div>

          <p className="mt-2 border-l-[3px] border-ink bg-[#f1efe6] px-2.5 py-1.5 text-[8.5pt] font-semibold leading-snug">
            <strong className="font-black uppercase tracking-[0.08em]">How it works:</strong> {instructions[mode]}
          </p>

          {mode === 'practice' && (
            <ol className="mt-2.5 flex flex-col">
              {questions.map((question, index) => (
                <li key={question.id} className="question flex gap-2 border-b border-dotted border-ink/40 py-[4px]">
                  <span className="mt-[1px] grid size-[19px] shrink-0 place-items-center rounded-[5px] border-[1.5px] border-ink text-[8pt] font-black">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10pt] font-bold leading-[1.25]">{question.prompt}</p>
                    <div
                      className={cx(
                        'mt-1 grid gap-1.5',
                        question.options.every((option) => option.length <= 24) ? 'grid-cols-4' : 'grid-cols-2',
                      )}
                    >
                      {question.options.map((option, optionIndex) => (
                        <span key={option} className="flex items-start gap-1 text-[8.5pt] font-semibold leading-[1.15]">
                          <span className="mt-[1px] grid size-[16px] shrink-0 place-items-center rounded-full border-[1.4px] border-ink text-[8pt] font-black">
                            {LETTERS[optionIndex]}
                          </span>
                          <span className="min-w-0">{option}</span>
                        </span>
                      ))}
                    </div>
                    <div className="mt-1 h-[15px] border-b border-ink/25" />
                  </div>
                </li>
              ))}
            </ol>
          )}

          {mode === 'tracing' && (
            <div className="mt-2.5">
              <div className="flex items-stretch">
                <span className="grid w-[26mm] shrink-0 place-items-center border-b border-dotted border-ink/40 text-[8pt] font-black uppercase tracking-[0.1em] text-ink-soft">
                  Model
                </span>
                <span className="flex-1 border-b border-dotted border-ink/40 px-1 py-0.5 text-[8pt] font-black uppercase tracking-[0.1em] text-ink-soft">
                  Trace · trace · trace · then write your own
                </span>
              </div>
              {traceLetters.map((letter) => (
                <div key={letter} className="question flex items-stretch border-b border-dotted border-ink/40">
                  <span className="grid w-[26mm] shrink-0 place-items-center border-r border-dotted border-ink/30 text-[30pt] font-black leading-none">
                    {letter}
                  </span>
                  <div className="grid flex-1 grid-cols-5">
                    {Array.from({ length: 5 }).map((_, copy) => (
                      <span
                        key={copy}
                        className={cx(
                          'grid h-[14mm] place-items-center border-l border-dotted border-ink/25 text-[28pt] font-black leading-none',
                          copy === 4 ? 'text-transparent' : 'text-ink/18',
                        )}
                      >
                        {letter}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
              <div className="mt-1.5 flex items-stretch border-t-2 border-ink">
                <span className="grid w-[26mm] shrink-0 place-items-center text-[8pt] font-black uppercase tracking-[0.1em] text-ink-soft">
                  Digits
                </span>
                <div className="grid flex-1 grid-cols-10">
                  {DIGITS.map((digit) => (
                    <span key={digit} className="grid h-[10mm] place-items-center border-l border-dotted border-ink/25 text-[16pt] font-black leading-none text-ink/25">
                      {digit}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {mode === 'builder' && (
            <ol className="mt-2 flex flex-col">
              {builderWords.map((entry, index) => (
                <li key={entry.word} className="question flex gap-2 border-b border-dotted border-ink/40 py-[5px]">
                  <span className="mt-[1px] grid size-[19px] shrink-0 place-items-center rounded-[5px] border-[1.5px] border-ink text-[8pt] font-black">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[9.5pt] font-bold leading-[1.25]">{entry.clue}</p>
                    <div className="mt-1 flex flex-wrap items-end gap-x-3 gap-y-1">
                      <span className="flex gap-[2px]">
                        {entry.word.split('').map((_, slot) => (
                          <span key={slot} className="grid h-[7mm] w-[6mm] place-items-center border-b-[1.4px] border-ink/70" />
                        ))}
                      </span>
                      <span className="flex items-center gap-1 text-[8pt] font-black uppercase tracking-[0.12em] text-ink-faint">
                        Bank
                        <span className="flex gap-[2px]">
                          {entry.letters.map((letter, tile) => (
                            <span
                              key={`${letter}-${tile}`}
                              className="grid size-[5.2mm] place-items-center border border-ink/60 text-[9pt] font-black uppercase leading-none"
                            >
                              {letter}
                            </span>
                          ))}
                        </span>
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}

          {mode === 'cards' && (
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              {cardQuestions.map((question, index) => (
                <div
                  key={question.id}
                  className="question flex min-h-[2.15in] flex-col justify-between rounded-[2mm] border-[1.5px] border-dashed border-ink/60 p-2.5"
                >
                  <div>
                    <p className="text-[8pt] font-black uppercase tracking-[0.14em] text-ink-faint">
                      Card {index + 1} · {subject.label}
                    </p>
                    <p className="mt-1 text-[10pt] font-bold leading-snug">{question.prompt}</p>
                  </div>
                  <div className="mt-1 border-t border-dashed border-ink/50 pt-1">
                    <p className="text-[8pt] font-black uppercase tracking-[0.12em] text-ink-faint">Fold under · answer</p>
                    <p className="text-[9pt] font-black leading-tight">{question.answer}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <footer className="mt-2 flex items-end justify-between gap-3 border-t-[2px] border-ink pt-1.5">
            <p className="text-[8pt] font-bold uppercase leading-tight tracking-[0.12em] text-ink-soft">
              Print at actual size (100%) · US Letter · 0.5 in safe margin · 0.75 in binding edge · no bleed
            </p>
            <p className="shrink-0 text-[8pt] font-black uppercase tracking-[0.14em]">
              {mode === 'practice' || mode === 'builder' ? 'Page 1 of 2 · key overleaf' : 'Single page · no key needed'}
            </p>
          </footer>
        </section>

        {(mode === 'practice' || mode === 'builder') && (
          <section className="page-2 mt-6">
            <header className="flex items-end justify-between gap-3 border-b-[3px] border-ink pb-2">
              <div>
                <p className="text-[8pt] font-extrabold uppercase tracking-[0.2em] text-ink-soft">
                  {mode === 'builder' ? 'Word key · keep for the portfolio' : 'Answer key · keep for the portfolio'}
                </p>
                <p className="text-[13pt] font-black tracking-[-0.01em]">
                  {profile.explorer} · {mode === 'builder' ? 'Word builder' : subject.name} · {today}
                </p>
              </div>
              <Crest className="w-[46px] shrink-0" wordmark={false} />
            </header>

            {mode === 'practice' ? (
              <ol className="mt-2.5 flex flex-col">
                {questions.map((question, index) => (
                  <li key={`key-${question.id}`} className="border-b border-dotted border-ink/35 py-[5px]">
                    <p className="text-[8.5pt] font-bold leading-snug">
                      <span className="font-black">{index + 1}.</span> {question.prompt}{' '}
                      <span className="whitespace-nowrap font-black uppercase">→ {question.answer}</span>
                    </p>
                    <p className="text-[8pt] font-semibold leading-snug text-ink-soft">{question.explanation}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <ol className="mt-2.5 flex flex-col">
                {builderWords.map((entry, index) => (
                  <li key={`key-${entry.word}`} className="flex flex-wrap items-end gap-2 border-b border-dotted border-ink/35 py-[6px] sm:flex-nowrap print:flex-nowrap">
                    <span className="text-[8.5pt] font-black">{index + 1}.</span>
                    <span className="w-[34mm] text-[11pt] font-black uppercase tracking-[0.08em]">{entry.word}</span>
                    <span className="min-w-0 flex-1 text-[8pt] font-semibold leading-snug text-ink-soft">{entry.clue}</span>
                    <span className="shrink-0 text-[8pt] font-bold uppercase tracking-[0.1em] text-ink-faint">write twice</span>
                    <span className="w-[42mm] shrink-0 border-b border-ink/50" />
                  </li>
                ))}
              </ol>
            )}

            <div className="mt-2 grid grid-cols-2 gap-3 border-t-2 border-ink pt-2 text-[8pt] font-bold uppercase tracking-[0.08em]">
              <p>
                Parent signature <span className="ml-1 inline-block w-[130px] border-b border-ink" />
              </p>
              <p className="text-right">
                Aligned to {standard.framework} · {standard.name}
              </p>
            </div>
          </section>
        )}
      </article>

      <div className="no-print flex flex-wrap items-center gap-2 px-1">
        <Chip tone="paper">{standard.name}</Chip>
        <Chip tone="paper">{activeMode.label}</Chip>
        <Chip tone="lime">{mode === 'tracing' || mode === 'cards' ? 'One page' : 'Answer key included'}</Chip>
        <p className="text-[11.5px] font-semibold text-ink-faint">
          Vector text and rules, no raster art, so it stays sharp at any printer DPI. Choose “Actual Size / 100%” and turn economy mode off.
        </p>
      </div>
      <div className="no-print flex flex-wrap items-center gap-2 rounded-[16px] border-[2.5px] border-ink bg-card px-4 py-3 shadow-[3px_3px_0_var(--color-ink)]">
        <Chip tone="ink">Sheet {sheet.ledger.sheets}</Chip>
        <Chip tone="lime">{sheet.usedBefore} printed in {subject.short.toLowerCase()}</Chip>
        {sheet.cycleReset && <Chip tone="clay">Pool refreshed — new cycle</Chip>}
        <p className="min-w-[240px] flex-1 text-[12px] font-semibold leading-relaxed text-ink-soft">
          No question appears on two sheets until all {BANK_COUNTS[subjectId].toLocaleString()} {subject.short.toLowerCase()} questions
          have been printed once. Word-builder sheets work the same way.
        </p>
      </div>
      <ModeNote mode={mode} subjectId={subjectId} />
    </div>
  )
}

function ModeNote({ mode, subjectId }: { mode: Mode; subjectId: SubjectId }): ReactNode {
  const notes: Record<Mode, string> = {
    practice: 'Ten different questions each time, drawn from the whole bank — never the same sheet twice.',
    tracing: 'Tracing is a warm-up, not a test: no score, no framework tag, just pencil control before the mission.',
    builder: 'Word builders double as spelling practice and vocabulary review. The key page has room to write each word twice.',
    cards: 'Cut along the dashed border and fold the answer flap under. Cards work on the bus, at the table or in a tutoring session.',
  }
  return (
    <p className="no-print px-1 text-[11.5px] font-semibold leading-relaxed text-ink-faint">
      {notes[mode]} <span className="text-ink-soft">Lab: {subjectById(subjectId)?.name ?? '—'}.</span>
    </p>
  )
}
