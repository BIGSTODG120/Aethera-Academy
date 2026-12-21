import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { frequentDeck, FREQUENT_WORDS, type WordLevel } from '../academy/high-frequency'
import { shuffleWith } from '../academy/bank/core'
import { useAcademy } from '../academy/store'
import { ListenButton } from '../components/ReadAlong'
import { Button, buttonClass, Chip, Patch } from '../components/ui'

const LEVELS: { id: WordLevel; name: string; help: string }[] = [
  { id: 'starting', name: 'Start small', help: 'Short, common words · K–2 practice' },
  { id: 'building', name: 'Build confidence', help: 'Common words with spelling surprises · K–2 practice' },
  { id: 'extending', name: 'Read further', help: 'Longer common words · grades 3–5 practice' },
]

export function WordPractice() {
  const { data } = useAcademy()
  const initial = data.profile?.ageBand === 'K-2' ? 'starting' : 'extending'
  const [level, setLevel] = useState<WordLevel>(initial)
  const [seed, setSeed] = useState(1)
  const [seen, setSeen] = useState<string[]>([])
  const [deck, setDeck] = useState(() => frequentDeck(initial, 1))
  const [index, setIndex] = useState(0)
  const [practicing, setPracticing] = useState(false)
  const [choice, setChoice] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const current = deck[index]
  const finished = index >= deck.length
  const options = current ? shuffleWith([current.word, ...current.wrong], `word-options:${current.word}:${seed}`) : []
  const completed = current?.sentence.replace('___', current.sentence.startsWith('___')
    ? current.word[0].toUpperCase() + current.word.slice(1) : current.word) ?? ''
  const deal = (nextLevel: WordLevel) => {
    setLevel(nextLevel); setSeed(seed + 1); setDeck(frequentDeck(nextLevel, seed + 1, seen))
    setIndex(0); setPracticing(false); setChoice(null)
  }
  useEffect(() => { if (index > 0 || finished || practicing) heading.current?.focus() }, [index, finished, practicing])
  return <div className="flex flex-col gap-5">
    <Patch className="p-6 sm:p-8">
      <Chip tone="clay">Reading & language</Chip>
      <h1 className="mt-3 text-3xl font-black">Little words. Big reading.</h1>
      <p className="mt-3 max-w-2xl font-semibold text-ink-soft">Practice {FREQUENT_WORDS.length} common words, a few at a time. Read the word, notice its spelling, then try it in a sentence. Choose the set that helps you; older readers can use these for review too.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link to="/quest/reading" className={buttonClass('paper', 'sm')}>Reading mission</Link>
        <Link to="/play" className={buttonClass('paper', 'sm')}>Back to Play</Link>
      </div>
    </Patch>
    <div className="grid gap-3 sm:grid-cols-3" aria-label="Word sets">
      {LEVELS.map((item) => <button type="button" key={item.id} aria-pressed={level === item.id} onClick={() => deal(item.id)} className={`rounded-2xl border-2 border-ink p-4 text-left ${level === item.id ? 'bg-lime' : 'bg-card'}`}>
        <strong className="block">{item.name}</strong><span className="mt-1 block text-sm">{item.help}</span>
      </button>)}
    </div>
    <Patch className="p-6 sm:p-8">
      {finished ? <>
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-black">Eight words practiced.</h2>
        <p className="mt-3">Read one of your sentences to a grown-up. Try writing it, then check the spelling.</p>
        <Button className="mt-5" variant="lime" onClick={() => deal(level)}>Try another eight</Button>
      </> : <>
        <p className="text-sm font-bold text-ink-soft">Word {index + 1} of {deck.length} · {practicing ? 'Try the spelling' : 'Look, listen, and read'}</p>
        <h2 ref={heading} tabIndex={-1} className="mt-4 text-3xl font-black sm:text-5xl">{practicing ? current.sentence : current.word}</h2>
        {!practicing ? <>
          <p className="mt-5 text-xl font-semibold">{completed}</p>
          <p className="mt-3 max-w-xl text-ink-soft">{current.note}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <ListenButton parts={[current.word, completed, current.note]} id={`learn-word-${current.word}`} band={data.profile?.ageBand} label="Hear the word" />
            <Button variant="lime" onClick={() => setPracticing(true)}>Cover the word and try</Button>
          </div>
        </> : <>
          <p className="mt-4 font-semibold">Choose the correctly spelled word to complete the sentence.</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {options.map((word) => <button type="button" key={word} aria-disabled={choice !== null} onClick={() => { if (choice === null) setChoice(word) }} className={`rounded-xl border-2 border-ink p-4 text-xl font-bold ${choice !== null && word === current.word ? 'bg-lime' : choice === word ? 'bg-berry' : 'bg-card'}`}>{word}</button>)}
          </div>
          {choice !== null && <div className="mt-5" role="status">
            <p className="font-bold">{choice === current.word ? 'You found it.' : `The spelling is “${current.word}”. Look at each letter, then read it again.`}</p>
            <p className="mt-2">{completed} {current.note}</p>
            <Button variant="lime" className="mt-4" onClick={() => { setSeen([...seen.filter((word) => word !== current.word), current.word]); setIndex(index + 1); setPracticing(false); setChoice(null) }}>Next word</Button>
          </div>}
        </>}
      </>}
    </Patch>
    <p className="text-sm text-ink-soft">No timer or mission score. For extra support, say the sounds you know, notice the unusual letters, and read the whole sentence with a grown-up.</p>
  </div>
}
