import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { bandOf, questionBank } from '../academy/bank'
import { GRADE_BANDS, SUBJECTS, subjectById } from '../academy/curriculum'
import { skillLabel } from '../academy/skills'
import { Button, buttonClass, Field, Input, Patch, Select } from '../components/ui'

const PAGE_SIZE = 40
export function QuestionLibrary() {
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [subject, setSubject] = useState('all')
  const [band, setBand] = useState('all')
  const [page, setPage] = useState(0)
  const [reveal, setReveal] = useState(false)
  const bank = useMemo(() => questionBank(), [])
  const filtered = useMemo(() => {
    const words = query.toLocaleLowerCase('en-US').trim().split(/\s+/).filter(Boolean)
    return bank.filter((item) => (subject === 'all' || item.subject === subject) &&
      (band === 'all' || bandOf(item) === band) &&
      words.every((word) => `${item.id} ${item.prompt} ${item.answer} ${item.explanation} ${item.family}`.toLocaleLowerCase('en-US').includes(word)))
  }, [bank, query, subject, band])
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pages - 1)
  const shown = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)
  const download = () => {
    const rows = filtered.map((item) => ({ ...item, band: bandOf(item), skill: skillLabel(item.subject, item.family ?? 'mixed') }))
    const url = URL.createObjectURL(new Blob([JSON.stringify({ title: 'Aethera Academy question library', count: rows.length, questions: rows }, null, 2)], { type: 'application/json;charset=utf-8' }))
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'Aethera_Academy_Questions.json'; anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <div className="flex flex-col gap-5">
    <Patch className="p-6 sm:p-8">
      <p className="text-sm font-extrabold uppercase tracking-wider">For families and educators</p>
      <h1 className="mt-3 text-3xl font-black">Look inside every question.</h1>
      <p className="mt-3 max-w-2xl font-semibold text-ink-soft">Browse all {bank.length.toLocaleString('en-US')} distinct questions, with their choices, answers, and reasons. Filter by lab or practice band, or search for a word. This preview does not change a learner’s scores.</p>
      <p className="mt-3 max-w-2xl text-sm text-ink-soft">Bands describe practice difficulty across several grades. They are not an individual reading assessment or a claim that this bank covers every state standard.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link to="/curriculum" className={buttonClass('paper', 'sm')}>Curriculum map</Link>
        <Link to="/word-practice" className={buttonClass('paper', 'sm')}>High-frequency words</Link>
      </div>
    </Patch>
    <Patch className="p-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Lab"><Select aria-label="Lab" value={subject} onChange={(event) => { setSubject(event.target.value); setPage(0) }}><option value="all">All 14 labs</option>{SUBJECTS.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</Select></Field>
        <Field label="Practice band"><Select aria-label="Practice band" value={band} onChange={(event) => { setBand(event.target.value); setPage(0) }}><option value="all">All grade bands</option>{GRADE_BANDS.map((item) => <option value={item.id} key={item.id}>Grades {item.label}</option>)}</Select></Field>
        <Field label="Search questions and answers"><Input aria-label="Search questions and answers" type="search" value={query} maxLength={200} onChange={(event) => { setQuery(event.target.value); setPage(0) }} placeholder="Try principal, maps, or fractions" /></Field>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={reveal} onChange={(event) => setReveal(event.target.checked)} />Reveal page answers</label>
        <Button size="sm" onClick={download}>Download filtered questions</Button>
        <p role="status" className="text-sm font-semibold">{filtered.length.toLocaleString('en-US')} {filtered.length === 1 ? 'result' : 'results'} · Page {currentPage + 1} of {pages}</p>
      </div>
    </Patch>
    {shown.length === 0 && <Patch className="p-6"><p>No questions match these filters. Try a shorter search or choose all grade bands.</p></Patch>}
    {shown.map((item) => <Patch key={item.id} className="p-5 sm:p-6" flat>
      <p className="text-sm font-bold text-ink-soft">{subjectById(item.subject)?.name} · Grades {bandOf(item)} · {skillLabel(item.subject, item.family ?? 'mixed')}</p>
      <h2 className="mt-3 whitespace-pre-line text-lg font-extrabold">{item.prompt}</h2>
      <ol className="mt-4 grid list-inside list-decimal gap-2 sm:grid-cols-2">{item.options.map((option, index) => <li key={index} className="rounded-xl border border-ink/25 p-3 font-semibold">{option}</li>)}</ol>
      <details className="mt-4" open={reveal || undefined} key={`${item.id}:${reveal}`}><summary className="cursor-pointer font-bold">Answer and explanation</summary><div className="mt-3 rounded-xl bg-lime/25 p-4"><p className="font-bold">Answer: {item.answer}</p><p className="mt-2 whitespace-pre-line">{item.explanation}</p></div></details>
      <p className="mt-3 break-all text-xs text-ink-soft">Question ID: {item.id}</p>
    </Patch>)}
    <nav aria-label="Question pages" className="flex flex-wrap items-center gap-4">
      <Button disabled={currentPage === 0} onClick={() => { setPage(currentPage - 1); window.scrollTo(0, 0) }}>Previous page</Button>
      <span>Page {currentPage + 1} of {pages}</span>
      <Button disabled={currentPage + 1 >= pages} onClick={() => { setPage(currentPage + 1); window.scrollTo(0, 0) }}>Next page</Button>
    </nav>
  </div>
}
