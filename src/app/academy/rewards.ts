// Field Kit: the reward layer for XP. Tokens come from lifetime XP, so buying
// something never lowers a rank. Everything here is a cosmetic for the child's
// own page — there is nothing to buy with money and nothing to lose.

export type RewardKind = 'frame' | 'badge' | 'pennant' | 'gear' | 'avatar' | 'type'

export interface Reward {
  id: string
  name: string
  kind: RewardKind
  cost: number
  tone: 'lime' | 'blue' | 'clay' | 'cyan' | 'berry' | 'ink'
  blurb: string
  /** A single character for avatar rewards. */
  glyph?: string
}

type Spec = [id: string, name: string, cost: number, tone: Reward['tone'], blurb: string]
type MarkSpec = [id: string, name: string, cost: number, tone: Reward['tone'], glyph: string, blurb: string]

const FRAMES: Spec[] = [
  ['frame-lime', 'Fresh Coat', 1, 'lime', 'A lime frame around your name on the home page.'],
  ['frame-cyan', 'Blueprint', 1, 'cyan', 'Grid-paper frame for planning types.'],
  ['frame-berry', 'Berry Stripe', 2, 'berry', 'A berry stripe frame that reads well in print.'],
  ['frame-ink', 'Night Shift', 4, 'ink', 'An ink frame with lime lettering.'],
  ['frame-mint', 'Mint Card', 2, 'lime', 'Pale mint with a thin double rule.'],
  ['frame-sky', 'Sky Wash', 2, 'blue', 'Soft blue, like a clear morning.'],
  ['frame-coral', 'Coral Reef', 3, 'clay', 'Warm coral with a cut corner.'],
  ['frame-lilac', 'Lilac Draft', 3, 'berry', 'A lilac frame for second drafts.'],
  ['frame-sand', 'Sandbox', 1, 'clay', 'Quiet sand tone, easy on the eye.'],
  ['frame-rose', 'Rose Window', 4, 'berry', 'Rose with a fine inner border.'],
  ['frame-teal', 'Deep Teal', 4, 'cyan', 'Deep teal, high contrast, still friendly.'],
  ['frame-amber', 'Amber Alert', 3, 'clay', 'Amber for the fastest finishers.'],
  ['frame-graphite', 'Graphite', 5, 'ink', 'Graphite with white type.'],
  ['frame-chalk', 'Chalk Line', 2, 'ink', 'Chalk-white frame with a dark rule.'],
  ['frame-volt', 'Volt', 5, 'lime', 'Electric lime, outlined twice.'],
  ['frame-cobalt', 'Cobalt', 5, 'blue', 'Strong cobalt for a strong week.'],
  ['frame-ember', 'Ember', 6, 'clay', 'Ember orange with a heavy edge.'],
  ['frame-moss', 'Moss', 4, 'lime', 'Moss green, quiet and steady.'],
  ['frame-pearl', 'Pearl', 6, 'ink', 'Pearl with a hairline trim.'],
  ['frame-neon', 'Neon Sign', 7, 'cyan', 'Neon cyan, built for the wall.'],
  ['frame-plum', 'Plum Ink', 6, 'berry', 'Plum with a cream rule.'],
  ['frame-olive', 'Olive Grove', 5, 'lime', 'Olive with a double border.'],
  ['frame-ice', 'Ice Sheet', 7, 'cyan', 'Ice blue with a crisp edge.'],
  ['frame-cocoa', 'Cocoa', 8, 'clay', 'Cocoa brown, warm and matte.'],
]

const PINS: Spec[] = [
  ['badge-spark', 'Spark Pin', 1, 'cyan', 'A spark pin worn beside your rank.'],
  ['badge-site', 'Hard Hat Pin', 2, 'clay', 'For anyone who finished a construction or trades mission.'],
  ['badge-star', 'Gold Star', 1, 'clay', 'A small gold star, no fuss.'],
  ['badge-compass', 'Compass', 2, 'blue', 'Points at the next lab you have not opened.'],
  ['badge-leaf', 'Leaf', 2, 'lime', 'For steady, quiet progress.'],
  ['badge-bolt', 'Bolt Pin', 3, 'cyan', 'A bolt for a perfect run.'],
  ['badge-key', 'Key', 3, 'ink', 'A key for unlocking a hard lab.'],
  ['badge-anchor', 'Anchor', 4, 'blue', 'For finishing what you started.'],
  ['badge-gear', 'Gear', 3, 'ink', 'A gear for the engineering lab.'],
  ['badge-rocket', 'Rocket', 4, 'clay', 'For a streak that took off.'],
  ['badge-wave', 'Wave Pin', 4, 'cyan', 'For riding a hard week out.'],
  ['badge-prism', 'Prism Pin', 5, 'berry', 'A prism for seeing it another way.'],
  ['badge-crown', 'Crown Pin', 6, 'clay', 'For a top-three finish in the household.'],
  ['badge-shield', 'Shield', 5, 'blue', 'A shield for the cyber lab.'],
]

const PENNANTS: Spec[] = [
  ['pennant-blue', 'Lab Pennant', 2, 'blue', 'A pennant for the lab you answer most in.'],
  ['pennant-words', 'Words Pennant', 3, 'clay', 'Reading and language, hung high.'],
  ['pennant-numbers', 'Numbers Pennant', 3, 'blue', 'For the math lab.'],
  ['pennant-matter', 'Matter Pennant', 3, 'lime', 'For the science lab.'],
  ['pennant-world', 'World Pennant', 4, 'ink', 'For social studies.'],
  ['pennant-money', 'Ledger Pennant', 4, 'lime', 'For money and ownership.'],
  ['pennant-code', 'Code Pennant', 4, 'cyan', 'For cyber and AI.'],
  ['pennant-build', 'Site Pennant', 5, 'clay', 'For construction and trades.'],
  ['pennant-freight', 'Freight Pennant', 5, 'blue', 'For logistics.'],
  ['pennant-voice', 'Voice Pennant', 4, 'berry', 'For communication and debate.'],
]

const GEAR: Spec[] = [
  ['gear-scarf', "Kip's Scarf", 3, 'clay', 'Kip wears a scarf on your home page.'],
  ['gear-goggles', 'Safety Goggles', 3, 'cyan', 'For the labs that involve a saw.'],
  ['gear-hardhat', 'Site Hard Hat', 4, 'clay', 'A hard hat with a lime stripe.'],
  ['gear-headphones', 'Headphones', 4, 'ink', 'For focus sessions.'],
  ['gear-boots', 'Work Boots', 5, 'clay', 'Steel-toe boots, drawn small.'],
  ['gear-reel', 'Badge Reel', 3, 'blue', 'A reel that clicks when you pull it.'],
  ['gear-lantern', 'Lantern', 5, 'lime', 'For the last question of the night.'],
  ['gear-clip', 'Carabiner Clip', 4, 'blue', 'Clips to the Field Kit board.'],
  ['gear-notebook', 'Field Notebook', 5, 'ink', 'A notebook with a lime band.'],
  ['gear-mug', 'Study Mug', 6, 'berry', 'A mug for the parent, honestly.'],
  ['gear-sticker', 'Sticker Sheet', 6, 'cyan', 'Six small stickers for the cover.'],
  ['gear-cape', 'Ranger Cape', 10, 'berry', 'The loudest thing in the kit.'],
]

// Avatars are a single drawn mark on a color tile, shown beside the name.
// No photo, no upload, nothing to moderate.
const AVATARS: MarkSpec[] = [
  ['avatar-spark', 'Spark', 1, 'cyan', '✦', 'A four-point spark for a first week.'],
  ['avatar-comet', 'Comet', 2, 'blue', '✧', 'A comet with a long tail.'],
  ['avatar-orbit', 'Orbit', 2, 'lime', '◉', 'A planet with one clear ring.'],
  ['avatar-prism', 'Prism', 3, 'berry', '◈', 'A cut gem that splits the light.'],
  ['avatar-bolt', 'Bolt', 3, 'clay', '↯', 'A bolt for fast finishers.'],
  ['avatar-crescent', 'Crescent', 3, 'ink', '☾', 'A moon for night owls.'],
  ['avatar-beacon', 'Beacon', 4, 'clay', '✹', 'A beacon that keeps ships off the rocks.'],
  ['avatar-hex', 'Hex', 4, 'blue', '⬢', 'A hex nut, drawn neat.'],
  ['avatar-flag', 'Flag', 4, 'lime', '⚑', 'A flag for a finished unit.'],
  ['avatar-wave', 'Wave', 5, 'cyan', '≋', 'Three lines of open water.'],
  ['avatar-crown', 'Crown', 6, 'clay', '♛', 'A crown for the household chart.'],
  ['avatar-loop', 'Loop', 6, 'berry', '∞', 'A loop that never runs out.'],
]

type TypeSpec = Spec

// Six lettering styles for the name on the home page.
const TYPES: TypeSpec[] = [
  ['type-display', 'Display', 2, 'ink', 'Heavy, tight and italic.'],
  ['type-mono', 'Typewriter', 2, 'blue', 'Even spacing, like a field report.'],
  ['type-serif', 'Serif', 3, 'clay', 'Bookish and calm, with italics.'],
  ['type-wide', 'Wide', 3, 'cyan', 'Wide capitals that read across a room.'],
  ['type-slab', 'Slab', 4, 'berry', 'Square, sturdy letters.'],
  ['type-outline', 'Outline', 5, 'lime', 'Hollow letters with a thick edge.'],
]

const build = (kind: RewardKind, specs: Spec[]): Reward[] =>
  specs.map(([id, name, cost, tone, blurb]) => ({ id, name, kind, cost, tone, blurb }))

const buildMarks = (specs: MarkSpec[]): Reward[] =>
  specs.map(([id, name, cost, tone, glyph, blurb]) => ({ id, name, kind: 'avatar', cost, tone, blurb, glyph }))

const buildTypes = (specs: TypeSpec[]): Reward[] =>
  specs.map(([id, name, cost, tone, blurb]) => ({ id, name, kind: 'type', cost, tone, blurb }))

export const REWARDS: Reward[] = [
  ...build('frame', FRAMES),
  ...build('badge', PINS),
  ...build('pennant', PENNANTS),
  ...build('gear', GEAR),
  ...buildMarks(AVATARS),
  ...buildTypes(TYPES),
]

/** Tailwind classes for each purchased name style. */
export const NAME_STYLES: Record<string, string> = {
  'type-display': 'italic tracking-[-0.045em]',
  'type-mono': 'font-mono tracking-[-0.03em]',
  'type-serif': 'font-serif italic tracking-[-0.02em]',
  'type-wide': 'uppercase tracking-[0.12em] text-[0.82em]',
  'type-slab': 'uppercase tracking-[-0.02em]',
  'type-outline': 'uppercase tracking-[0.02em] outline-name',
}

export function nameStyleClass(id: string | null | undefined): string {
  return (id && NAME_STYLES[id]) || ''
}

export const DEFAULT_AVATAR = '✦'

export function avatarGlyph(id: string | null | undefined): string {
  return rewardById(id)?.glyph ?? DEFAULT_AVATAR
}

export const TOKENS_PER_LEVEL = 250

export function tokensEarned(xp: number): number {
  return Math.floor(Math.max(0, xp) / TOKENS_PER_LEVEL)
}

export function tokensSpent(ids: string[]): number {
  // A duplicated id in a stored vault must not charge the child twice.
  return [...new Set(ids)].reduce((sum, id) => sum + (REWARDS.find((reward) => reward.id === id)?.cost ?? 0), 0)
}

export function tokensAvailable(xp: number, ids: string[]): number {
  return Math.max(0, tokensEarned(xp) - tokensSpent(ids))
}

export function rewardById(id: string | null | undefined): Reward | undefined {
  return id ? REWARDS.find((reward) => reward.id === id) : undefined
}

export const REWARD_KINDS: { id: RewardKind | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'frame', label: 'Frames' },
  { id: 'badge', label: 'Pins' },
  { id: 'pennant', label: 'Pennants' },
  { id: 'gear', label: 'Gear' },
  { id: 'avatar', label: 'Avatars' },
  { id: 'type', label: 'Name styles' },
]
