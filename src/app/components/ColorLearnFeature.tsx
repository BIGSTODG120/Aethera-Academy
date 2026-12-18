import { ArrowUpRight, BookOpen, Brush, Printer } from 'lucide-react'
import { Link } from 'react-router'

// Keep this entrance lightweight: importing the full illustration catalog here
// would put several megabytes into the Home/Play route bundles.
export function ColorLearnFeature({ compact = false }: { compact?: boolean }) {
  const preview = import.meta.env.BASE_URL + 'color-learn/previews/aethera-k-2-03-seed.webp'
  return (
    <section aria-label="Color & Learn" className="no-print grid overflow-hidden rounded-[22px] border-[2.5px] border-ink bg-card shadow-[5px_5px_0_var(--color-ink)] sm:grid-cols-[1.2fr_0.8fr]">
      <div className={compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'}>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-extrabold uppercase tracking-[0.13em] text-ink-soft"><span className="flex items-center gap-1.5"><Brush size={14} aria-hidden="true"/>Color &amp; Learn</span><span>57 illustrated adventures</span></p>
        <Link to="/color-learn" aria-label="A whole world. Your colors." className="group mt-3 inline-flex items-start gap-3 rounded-md focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-blue">
          <h2 className={compact ? 'text-[28px] font-black leading-[1.02] tracking-[-0.04em] sm:text-[32px]' : 'text-[34px] font-black leading-[1.02] tracking-[-0.04em] sm:text-[42px]'}>A whole world.<br/>Your colors.</h2>
          <ArrowUpRight size={25} strokeWidth={2.6} className="mt-1 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1" aria-hidden="true"/>
        </Link>
        <p className="mt-3 max-w-[440px] text-[12px] font-semibold leading-relaxed text-ink-soft">Explore a story, color its world, then explain your discovery. Four books cover every academy subject from K–2 through 9–12.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/color-learn/build" className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border-2 border-ink bg-lime px-3 text-[11px] font-extrabold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-blue"><BookOpen size={15} aria-hidden="true"/>Build my book</Link>
          <Link to="/art" className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border-2 border-ink bg-paper px-3 text-[11px] font-extrabold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-blue"><Brush size={15} aria-hidden="true"/>Open Art Studio</Link>
        </div>
      </div>
      <Link to="/color-learn" aria-label="Browse all illustrated coloring activities" className="group relative flex min-h-[220px] items-center justify-center overflow-hidden border-t-2 border-ink bg-lime/35 px-6 pt-5 sm:border-t-0 sm:border-l-2">
        <div className="absolute inset-4 rounded-full border border-ink/15" aria-hidden="true"/>
        <img src={preview} width={420} height={525} loading={compact ? 'eager' : 'lazy'} decoding="async" alt="" className="relative w-[200px] max-w-[85%] -rotate-3 rounded-t-[9px] border-2 border-ink bg-white shadow-[7px_7px_0_var(--color-ink)] motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:rotate-0 sm:w-[220px]"/>
        <span className="absolute right-3 bottom-4 inline-flex items-center gap-2 rounded-[9px] border-2 border-ink bg-card px-3 py-2 text-[10px] font-extrabold shadow-[3px_3px_0_var(--color-ink)]"><Printer size={14} aria-hidden="true"/>Color here. Print Letter or A4.</span>
      </Link>
    </section>
  )
}
