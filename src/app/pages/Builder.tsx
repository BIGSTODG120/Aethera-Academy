import { ArrowRight, Delete, Lightbulb, RotateCcw, Sparkles } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'

import { BUILD_WORDS } from '../academy/words'
import { KipMascot } from '../components/KipMascot'
import { Button, Chip, Meter, Patch } from '../components/ui'
import { cx } from '../lib/cx'
import { fromField, fromPressable } from '../lib/keys'

function scramble(word: string): string[] {
  const letters = word.split('')
  for (let i = letters.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[letters[i], letters[j]] = [letters[j], letters[i]]
  }
  return letters
}

export function Builder() {
  const [order] = useState(() => BUILD_WORDS.map((_, i) => i).sort(() => Math.random() - 0.5))
  const [pos, setPos] = useState(0)
  const [tiles, setTiles] = useState<string[]>(() => scramble(BUILD_WORDS[order[0]].word))
  const [chosen, setChosen] = useState<number[]>([])
  const [status, setStatus] = useState<'playing' | 'right' | 'wrong'>('playing')
  const [hinted, setHinted] = useState(false)
  const [solved, setSolved] = useState(0)
  const [streak, setStreak] = useState(0)

  const entry = BUILD_WORDS[order[pos]]
  const word = entry.word
  const used = useMemo(() => new Set(chosen), [chosen])
  const attempt = chosen.map((index) => tiles[index]).join('')
  const complete = attempt.length === word.length

  const startWord = useCallback(
    (nextPos: number) => {
      setPos(nextPos)
      setTiles(scramble(BUILD_WORDS[order[nextPos % order.length]].word))
      setChosen([])
      setStatus('playing')
      setHinted(false)
    },
    [order],
  )

  const check = useCallback(() => {
    if (!complete || status !== 'playing') return
    if (attempt === word) {
      setStatus('right')
      setSolved((value) => value + 1)
      setStreak((value) => value + 1)
    } else {
      setStatus('wrong')
      setStreak(0)
    }
  }, [attempt, complete, status, word])

  const hint = useCallback(() => {
    if (status !== 'playing') return
    // Resolve the next tile inside the updater so fast repeated clicks cannot
    // push the same tile twice.
    setChosen((value) => {
      if (value.length >= word.length) return value
      const taken = new Set(value)
      const needed = word[value.length]
      const spare = tiles.findIndex((letter, index) => !taken.has(index) && letter === needed)
      return spare >= 0 ? [...value, spare] : value
    })
    setHinted(true)
  }, [status, tiles, word])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (fromField(event)) return
      if (event.key === 'Enter') {
        // A focused Check button also clicks on Enter; without this the word
        // check ran twice and the streak jumped by two.
        if (fromPressable(event)) return
        if (status === 'right') startWord(pos + 1)
        else if (status === 'wrong') {
          setChosen([])
          setStatus('playing')
        } else check()
      }
      if (event.key === 'Backspace') {
        event.preventDefault()
        setChosen((value) => value.slice(0, -1))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [check, pos, startWord, status])

  const mood = status === 'right' ? 'happy' : status === 'wrong' ? 'oops' : hinted ? 'hint' : 'idle'
  const progress = (pos / Math.min(order.length, 10)) * 100

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-ink-faint">Play · Word builder</p>
          <h1 className="mt-1 text-[30px] font-black leading-none tracking-[-0.03em]">Build the word.</h1>
        </div>
        <div className="flex gap-2">
          <Chip tone="lime">{solved} solved</Chip>
          <Chip tone="paper">Streak {streak}</Chip>
        </div>
      </div>

      <Meter value={progress} tone="clay" className="h-3" />

      <Patch className="overflow-hidden p-0">
        <div className="flex items-center justify-between border-b-[2.5px] border-ink bg-clay px-4 py-2.5">
          <span className="text-[10.5px] font-extrabold uppercase tracking-[0.16em]">Word {pos + 1}</span>
          <span className="text-[10.5px] font-extrabold uppercase tracking-[0.1em] opacity-70">{word.length} letters</span>
        </div>

        <div className="p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <KipMascot mood={mood} className="w-[64px] shrink-0" />
            <div>
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink-faint">Clue</p>
              <p className="mt-1 text-[19px] font-black leading-snug tracking-[-0.01em]">{entry.clue}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {Array.from({ length: word.length }).map((_, slot) => {
              const index = chosen[slot]
              return (
                <span
                  key={slot}
                  className={cx(
                    'grid size-[46px] place-items-center rounded-[10px] border-[2.5px] border-ink text-[20px] font-black uppercase sm:size-[52px] sm:text-[22px]',
                    index === undefined ? 'border-dashed bg-paper text-ink-faint' : 'bg-card shadow-[3px_3px_0_var(--color-ink)]',
                  )}
                >
                  {index === undefined ? '·' : tiles[index]}
                </span>
              )
            })}
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {tiles.map((letter, index) => (
              <button
                key={`${index}-${letter}`}
                type="button"
                disabled={used.has(index) || status !== 'playing'}
                onClick={() =>
                  setChosen((value) => (value.includes(index) || value.length >= word.length ? value : [...value, index]))
                }
                className={cx(
                  'grid size-[46px] place-items-center rounded-[10px] border-[2.5px] border-ink text-[20px] font-black uppercase transition-transform sm:size-[52px] sm:text-[22px]',
                  used.has(index)
                    ? 'bg-paper/50 text-ink-faint opacity-35'
                    : 'bg-lime shadow-[3px_3px_0_var(--color-ink)] hover:-translate-y-0.5 active:translate-y-0',
                )}
              >
                {letter}
              </button>
            ))}
          </div>

          {status === 'wrong' && (
            <p className="mt-4 rounded-[12px] border-[2.5px] border-ink bg-berry px-3 py-2 text-center text-[13px] font-bold">
              Not that word. Try again — the clue still fits.
            </p>
          )}
          {status === 'right' && (
            <p className="mt-4 rounded-[12px] border-[2.5px] border-ink bg-lime px-3 py-2 text-center text-[13px] font-extrabold">
              {word} — built it.
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {status === 'right' ? (
              <Button variant="lime" size="lg" onClick={() => startWord(pos + 1)}>
                Next word
                <ArrowRight className="size-4" strokeWidth={3} />
              </Button>
            ) : (
              <>
                <Button
                  variant="paper"
                  onClick={() => setChosen((value) => value.slice(0, -1))}
                  disabled={!chosen.length || status === 'wrong'}
                >
                  <Delete className="size-4" strokeWidth={3} />
                  Undo
                </Button>
                <Button variant="lime" onClick={check} disabled={!complete || status === 'wrong'}>
                  Check
                </Button>
                <Button variant="paper" onClick={hint} disabled={status === 'wrong' || chosen.length >= word.length}>
                  <Lightbulb className="size-4" strokeWidth={3} />
                  Hint
                </Button>
                <Button variant="ghost" onClick={() => setChosen([])} disabled={!chosen.length || status === 'wrong'}>
                  <RotateCcw className="size-4" strokeWidth={3} />
                  Clear
                </Button>
              </>
            )}
          </div>

          {status === 'wrong' && (
            <div className="mt-3 text-center">
              <Button
                variant="ink"
                onClick={() => {
                  setChosen([])
                  setStatus('playing')
                }}
              >
                Try again
              </Button>
            </div>
          )}
        </div>
      </Patch>

      <div className="flex items-center justify-between px-1 text-[11.5px] font-semibold text-ink-faint">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="size-3.5" strokeWidth={2.8} /> {BUILD_WORDS.length} words in the deck
        </span>
        <span>Enter to check · Backspace to undo</span>
      </div>

      <Patch flat className="flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="text-[12.5px] font-semibold text-ink-soft">
          Want the same words on paper? The builder worksheet has a letter bank.
        </p>
        <div className="flex gap-2">
          <Link to="/worksheet">
            <Button size="sm" variant="paper">
              Worksheet
            </Button>
          </Link>
          <Link to="/play">
            <Button size="sm" variant="ghost">
              Play lab
            </Button>
          </Link>
        </div>
      </Patch>
    </div>
  )
}
