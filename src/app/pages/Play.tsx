import { VoxelStoryVideoCard } from '../components/VoxelCards'
import { ArrowUpRight, Blocks, Brush, Gamepad2, Hammer, Layers, MessagesSquare, Music2, PenLine, Printer, Sparkles, Timer, Users } from 'lucide-react'
import { Link } from 'react-router'

import { BANK_SIZE, QUEST_LENGTH } from '../academy/curriculum'
import { BUILD_WORDS } from '../academy/words'
import { PlayTeammates } from '../components/PlayTeammates'
import { ColorLearnFeature } from '../components/ColorLearnFeature'
import { Reveal } from '../components/Reveal'
import { buttonClass, Chip, Patch, SectionTitle } from '../components/ui'

const TOOLS = [
  { to: '/word-practice', title: 'High-frequency words', icon: Layers, tone: 'bg-clay', light: false, blurb: 'Look, listen, and read common words. Notice their spelling, then try a short sentence. Three sets for early reading and review.', meta: '72 common words' },
  { to: '/stickers', title: 'Sticker playground', icon: Sparkles, tone: 'bg-berry', light: false, blurb: 'Make a playful sticker wave in your own contained canvas. Pause, reset, and try a new mix.', meta: 'Creative play' },
  { to: '/color-learn', title: 'Color & Learn', icon: Brush, tone: 'bg-lime', light: false, blurb: '57 illustrated adventures across every academy subject and grade band. Save your colors, trace and make a printable book.', meta: '4 books / Letter + A4' },
  {
    to: '/games',
    title: 'Game room',
    icon: Gamepad2,
    tone: 'bg-ink',
    light: true,
    blurb: 'Chess, checkers, pool, Memory Match and Pattern Detective. Play at your pace without mission scores.',
    meta: '5 playable games',
  },
  {
    to: '/challenge',
    title: 'Household Challenge',
    icon: Users,
    tone: 'bg-lime',
    light: false,
    blurb: 'Five questions for everyone on this device at the same grade band. One try each, no timer, and a chart for today.',
    meta: 'On this device',
  },
  {
    to: '/trace',
    title: 'Trace lab',
    icon: PenLine,
    tone: 'bg-cyan',
    light: false,
    blurb: 'Trace capitals, lowercase, digits and every number to 100 with a finger or a mouse. Coverage is scored, nothing is timed.',
    meta: 'On-screen tracing',
  },
  {
    to: '/art',
    title: 'Art Studio',
    icon: Brush,
    tone: 'bg-berry',
    light: false,
    blurb: 'Ten illustrated worlds with protected outlines, drawing tools and Letter/A4 printing. Keep editable work in your gallery.',
    meta: 'Paint and print',
  },
  {
    to: '/music',
    title: 'Music lab',
    icon: Music2,
    tone: 'bg-blue',
    light: true,
    blurb: 'Echo a rhythm, compare tones and compose a melody with notes, rests and your own tempo.',
    meta: 'Rhythm / pitch / compose',
  },
  {
    to: '/flashcards',
    title: 'Flashcards',
    icon: Layers,
    tone: 'bg-blue',
    light: true,
    blurb: 'Flip, guess, repeat. Twenty cards a round, built from the same bank as the quests.',
    meta: 'No score pressure',
  },
  {
    to: '/builder',
    title: 'Word Builder',
    icon: Blocks,
    tone: 'bg-lime',
    light: false,
    blurb: 'Scrambled letters, one clue, unlimited tries. Spelling that feels like a puzzle.',
    meta: `${BUILD_WORDS.length} words`,
  },
  {
    to: '/worksheet',
    title: 'Worksheet Studio',
    icon: Printer,
    tone: 'bg-clay',
    light: false,
    blurb: 'Practice, tracing, word builders or cut-out cards. Print the sheet, keep the key.',
    meta: 'Print-ready',
  },
  {
    to: '/coach',
    title: 'Kip Coach',
    icon: MessagesSquare,
    tone: 'bg-berry',
    light: false,
    blurb: 'Hints, reasons and examples from the same bank. A tutor session that runs on this device.',
    meta: 'Offline tutor',
  },
]

const TOOL_GROUPS = [
  { title: 'Make something', description: 'Draw, compose, and try something new.', paths: ['/art', '/music', '/stickers'] },
  { title: 'Think and play', description: 'A puzzle, a game, or a fresh question.', paths: ['/games', '/flashcards', '/builder'] },
  { title: 'Practice and keep', description: 'Trace, get a hand, and take learning to paper.', paths: ['/trace', '/worksheet', '/coach', '/challenge'] },
]

export function Play() {
  return (
    <div className="flex flex-col gap-5">
      <Patch className="relative overflow-hidden p-0">
        <div className="grid items-center gap-4 p-6 sm:grid-cols-[1.4fr_0.6fr] sm:p-8">
          <div>
            <div className="flex flex-wrap gap-2">
              <Chip tone="lime">Play lab</Chip>
              <Chip tone="paper">{BANK_SIZE.toLocaleString()} questions</Chip>
            </div>
            <h1 className="mt-4 text-[34px] font-black leading-[0.95] tracking-[-0.035em] sm:text-[42px]">
              Practice without
              <br />
              the pressure.
            </h1>
            <p className="mt-3 max-w-[430px] text-[14px] font-semibold leading-relaxed text-ink-soft">
              Draw a world, build a word, make music or try a game. Choose a way to practice that fits today.
              Your work stays on this device.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link to="/session" className={buttonClass('ink', 'lg')}>
                <Timer className="size-4" strokeWidth={3} />
                Start 20 minutes
              </Link>
              <Link to="/projects" className={buttonClass('paper', 'lg')}>
                <Hammer className="size-4" strokeWidth={3} />
                Learn &amp; Build
              </Link>
              <Link to="/flashcards" className={buttonClass('paper', 'lg')}>
                Start flashcards
                <ArrowUpRight className="size-4" strokeWidth={3} />
              </Link>
            </div>
          </div>
          <PlayTeammates />
        </div>
      </Patch>

      <VoxelStoryVideoCard />
      <ColorLearnFeature compact />
      {TOOL_GROUPS.map(group => <section key={group.title} aria-label={group.title} className="mt-3">
        <SectionTitle>{group.title}</SectionTitle>
        <p className="mb-4 mt-2 text-[13px] font-semibold text-ink-soft">{group.description}</p>
        <div className={`grid gap-4 sm:grid-cols-2 ${group.paths.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
        {group.paths.map((route, position) => {const tool=TOOLS.find(t=>t.to===route)!
          const Icon = tool.icon
          return (
            <Reveal key={tool.to} delay={position * 55}>
            <Link
              to={tool.to}
              className="group flex flex-col rounded-[20px] border-[2.5px] border-ink bg-card shadow-[5px_5px_0_var(--color-ink)] transition-transform duration-150 hover:-translate-y-1 hover:shadow-[7px_7px_0_var(--color-ink)]"
            >
              <div className={`flex items-center justify-between rounded-t-[17px] border-b-[2.5px] border-ink px-4 py-2.5 ${tool.tone}`}>
                <span className={`flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.14em] ${tool.light ? 'text-white' : ''}`}>
                  <Icon className="size-3.5" strokeWidth={3} />
                  {tool.title}
                </span>
                <ArrowUpRight className={`size-4 ${tool.light ? 'text-white' : ''}`} strokeWidth={3} />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[13px] font-semibold leading-relaxed text-ink-soft">{tool.blurb}</p>
                <span className="mt-3 inline-flex w-fit rounded-[7px] border-2 border-ink bg-paper px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em]">
                  {tool.meta}
                </span>
              </div>
            </Link>
            </Reveal>
          )
        })}
        </div>
      </section>)}

      <Patch flat className="p-5">
        <SectionTitle>How a session fits together</SectionTitle>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            ['01 · Warm up', 'A short flashcard warm up in the lab that needs it most.'],
            ['02 · Mission', `${QUEST_LENGTH} questions, each tagged with its grade band and framework, XP for correct answers.`],
            ['03 · Print', 'Take the same topic onto paper so it sticks away from a screen.'],
          ].map(([title, body]) => (
            <div key={title} className="rounded-[14px] border-[2.5px] border-ink bg-paper p-3.5">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">{title}</p>
              <p className="mt-1.5 text-[13px] font-semibold leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-faint">
          <Sparkles className="size-3.5" strokeWidth={2.8} /> Same questions, three ways to remember them.
        </p>
      </Patch>
    </div>
  )
}
