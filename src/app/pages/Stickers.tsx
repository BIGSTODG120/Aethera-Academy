import { Link } from 'react-router'
import { StickerFlood } from '../components/StickerFlood'
import { buttonClass } from '../components/ui'

export function Stickers(){
 return <div className="mx-auto flex w-full max-w-[1060px] flex-col gap-5">
  <header className="rounded-[22px] border-[2.5px] border-ink bg-card p-6 shadow-[5px_5px_0_var(--color-ink)] sm:p-8">
   <p className="text-[11px] font-extrabold uppercase tracking-[.16em] text-ink-soft">THE STICKER PLAYGROUND</p>
   <h1 className="mt-3 text-[38px] font-black leading-none tracking-[-.04em] sm:text-[54px]">Make a little<br/><span className="text-blue">wave of wonder.</span></h1>
   <p className="mt-4 max-w-[650px] text-[14px] font-semibold leading-relaxed text-ink-soft">Choose academy friends, space explorers or a garden party. Send ripples, lift a fountain, or swirl the stickers together. Arrange a still ring whenever you want to pause and notice.</p>
  </header>
  <StickerFlood/>
  <section className="grid gap-4 sm:grid-cols-2" aria-label="Ideas to try">
   <div className="rounded-[18px] border-2 border-ink bg-card p-5"><h2 className="text-[20px] font-black">Notice the pattern.</h2><p className="mt-2 text-[13px] font-semibold leading-relaxed text-ink-soft">Try the same sticker mix with ripples, a fountain and a swirl. What changes? Arrange a ring, find repeating colors, then change the mix and look again. A few stickers or a crowd — you choose.</p></div>
   <div className="rounded-[18px] border-2 border-ink bg-lime p-5"><h2 className="text-[20px] font-black">Take the idea onto paper.</h2><p className="mt-2 text-[13px] font-semibold leading-relaxed">Choose an illustrated adventure, color its world and build a book you can print.</p><Link className={buttonClass('ink','sm','mt-4')} to="/color-learn">Explore Color &amp; Learn</Link></div>
  </section>
 </div>
}
export default Stickers
