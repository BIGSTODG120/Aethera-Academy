import { Award, Check, Gift, Lock, Sparkles, Star, Type as TypeIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { computeRank, RANKS } from '../academy/curriculum'
import { avatarGlyph, nameStyleClass, rewardById, REWARD_KINDS, REWARDS, tokensEarned, TOKENS_PER_LEVEL, type Reward } from '../academy/rewards'
import { useAcademy } from '../academy/store'
import { Button, buttonClass, Chip, Meter, Patch, SectionTitle } from '../components/ui'
import { cx } from '../lib/cx'

const TONE: Record<Reward['tone'], string> = {
  lime: 'bg-lime text-ink',
  blue: 'bg-blue text-white',
  clay: 'bg-clay text-ink',
  cyan: 'bg-cyan text-ink',
  berry: 'bg-berry text-ink',
  ink: 'bg-ink text-paper',
}

const FRAME: Record<Reward['tone'], string> = {
  lime: 'border-lime bg-lime/15',
  blue: 'border-blue bg-blue/10',
  clay: 'border-clay bg-clay/15',
  cyan: 'border-cyan bg-cyan/15',
  berry: 'border-berry bg-berry/20',
  ink: 'border-ink bg-ink/90 text-paper',
}

const KIND_LABEL: Record<Reward['kind'], string> = {
  frame: 'Frame',
  badge: 'Pin',
  pennant: 'Pennant',
  gear: 'Gear',
  avatar: 'Avatar',
  type: 'Name style',
}

export function Rewards() {
  const { data, unlockReward, equipReward } = useAcademy()
  const [filter, setFilter] = useState<Reward['kind'] | 'all'>('all')
  const rank = computeRank(data.xp)
  const visible = filter === 'all' ? REWARDS : REWARDS.filter((reward) => reward.kind === filter)
  const equipped = rewardById(data.equipped)
  const avatar = rewardById(data.avatar)
  const typeStyle = rewardById(data.nameStyle)
  const earned = tokensEarned(data.xp)

  if (!data.profile) return null

  return (
    <div className="flex flex-col gap-5">
      <Patch className="relative overflow-hidden p-6 sm:p-8">
        <span className="absolute -right-10 -top-12 size-44 rounded-full bg-berry/25 blur-2xl" aria-hidden />
        <span className="absolute -bottom-14 left-1/4 size-40 rounded-full bg-cyan/25 blur-2xl" aria-hidden />
        <div className="relative grid gap-6 sm:grid-cols-[1.3fr_0.7fr] sm:items-center">
          <div>
            <div className="flex flex-wrap gap-2">
              <Chip tone="ink">Field Kit</Chip>
              <Chip tone="paper">Cosmetics only</Chip>
              <Chip tone="lime">{earned} earned</Chip>
            </div>
            <h1 className="mt-4 text-[34px] font-black leading-[0.95] tracking-[-0.035em] sm:text-[42px]">
              What XP is for.
            </h1>
            <p className="mt-3 max-w-[440px] text-[14px] font-semibold leading-relaxed text-ink-soft">
              Every {TOKENS_PER_LEVEL} XP earns one token. Spend tokens on frames, pins, pennants, gear for Kip, an avatar
              mark and a name style — nothing that changes a score, and nothing you can buy with money.
            </p>
          </div>

          <div className="rounded-[18px] border-[2.5px] border-ink bg-card p-4 shadow-[4px_4px_0_var(--color-ink)]">
            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">Your tokens</p>
            <p className="mt-1 text-[42px] font-black leading-none tabular-nums">{data.tokens}</p>
            <div className="mt-3 flex items-center justify-between text-[11.5px] font-bold text-ink-soft">
              <span>{data.xp} XP</span>
              <span>
                {data.tokensEarned * TOKENS_PER_LEVEL + TOKENS_PER_LEVEL - data.xp} XP to the next token
              </span>
            </div>
            <Meter value={((data.xp % TOKENS_PER_LEVEL) / TOKENS_PER_LEVEL) * 100} tone="lime" className="mt-2" />
          </div>
        </div>
      </Patch>

      <Patch flat className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-4">
          <span
            className={cx(
              'grid size-16 shrink-0 place-items-center rounded-[16px] border-[3px] text-[30px] font-black leading-none',
              equipped ? FRAME[equipped.tone] : avatar ? TONE[avatar.tone] : 'border-ink/20 bg-paper text-ink',
            )}
          >
            <span aria-hidden>{avatarGlyph(data.avatar)}</span>
          </span>
          <div>
            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">Wearing now</p>
            <p className={cx('text-[20px] font-black leading-tight', nameStyleClass(data.nameStyle))}>
              {data.profile.explorer}
            </p>
            <p className="text-[12px] font-semibold text-ink-soft">
              {[equipped?.name, avatar?.name, typeStyle?.name].filter(Boolean).join(' + ') || 'Default spark and academy type'}
            </p>
          </div>
        </div>
        {equipped && (
          <Button variant="paper" size="sm" onClick={() => equipReward(null)}>
            Take it off
          </Button>
        )}
      </Patch>

      <div>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <SectionTitle>Field Kit</SectionTitle>
          <div className="flex flex-wrap items-center gap-1.5">
            {REWARD_KINDS.map((kind) => (
              <button
                key={kind.id}
                type="button"
                onClick={() => setFilter(kind.id)}
                aria-pressed={filter === kind.id}
                className={cx(
                  'rounded-[9px] border-2 border-ink px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.06em]',
                  filter === kind.id ? 'bg-ink text-paper' : 'bg-card text-ink hover:bg-paper',
                )}
              >
                {kind.label}
              </button>
            ))}
            <span className="ml-1 text-[11px] font-bold text-ink-faint">
              {data.unlocked.length} of {REWARDS.length} owned
            </span>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((reward) => {
            const owned = data.unlocked.includes(reward.id)
            const worn =
              reward.kind === 'avatar'
                ? data.avatar === reward.id
                : reward.kind === 'type'
                  ? data.nameStyle === reward.id
                  : data.equipped === reward.id
            const affordable = data.tokens >= reward.cost
            const Icon =
              reward.kind === 'badge'
                ? Award
                : reward.kind === 'pennant'
                  ? Star
                  : reward.kind === 'gear'
                    ? Sparkles
                    : reward.kind === 'type'
                      ? TypeIcon
                      : Gift
            return (
              <article key={reward.id} className="overflow-hidden rounded-[18px] border-[2.5px] border-ink bg-card shadow-[4px_4px_0_var(--color-ink)]">
                <div className={cx('flex items-center justify-between border-b-[2.5px] border-ink px-3 py-2', TONE[reward.tone])}>
                  <span className="flex items-center gap-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.12em]">
                    <Icon className="size-3.5" strokeWidth={3} />
                    {KIND_LABEL[reward.kind]}
                  </span>
                  <span className="text-[9.5px] font-extrabold uppercase tracking-[0.12em] opacity-80">
                    {reward.cost} token{reward.cost === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="flex h-[calc(100%-42px)] flex-col p-3">
                  {reward.kind === 'avatar' ? (
                    <span className={cx('mb-2 grid size-11 place-items-center rounded-[12px] border-2 border-ink text-[22px] leading-none', TONE[reward.tone])} aria-hidden>
                      {reward.glyph}
                    </span>
                  ) : null}
                  {reward.kind === 'type' ? (
                    <p className={cx('mb-2 text-[22px] leading-none', nameStyleClass(reward.id))}>ada</p>
                  ) : null}
                  <h2 className="text-[15px] font-black leading-tight">{reward.name}</h2>
                  <p className="mt-1 flex-1 text-[11.5px] font-semibold leading-relaxed text-ink-soft">{reward.blurb}</p>
                  <div className="mt-3">
                    {worn ? (
                      <span className="inline-flex items-center gap-1 rounded-[8px] border-2 border-ink bg-lime px-2 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.08em]">
                        <Check className="size-3" strokeWidth={4} /> In use
                      </span>
                    ) : owned ? (
                      <Button size="sm" variant="paper" onClick={() => equipReward(reward.id)}>
                        Use it
                      </Button>
                    ) : (
                      <Button size="sm" variant={affordable ? 'ink' : 'ghost'} disabled={!affordable} onClick={() => unlockReward(reward.id)}>
                        {affordable ? 'Unlock' : <><Lock className="size-3" strokeWidth={3} /> Need {reward.cost - data.tokens} more</>}
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      <Patch flat className="p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <SectionTitle>The rank ladder</SectionTitle>
          <span className="text-[11.5px] font-bold text-ink-faint">
            {rank.next ? `${rank.toNext} XP to ${rank.next.title}` : 'Top of the ladder'}
          </span>
        </div>
        <div className="mt-3 grid max-h-[560px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {RANKS.map((step, index) => {
            const reached = data.xp >= step.threshold
            const current = index === rank.index
            return (
              <div
                key={step.title}
                className={cx(
                  'flex items-center gap-3 rounded-[13px] border-2 px-3 py-2',
                  current ? 'border-ink bg-lime' : reached ? 'border-ink/25 bg-paper' : 'border-ink/10 bg-card',
                )}
              >
                <span
                  className={cx(
                    'grid size-8 shrink-0 place-items-center rounded-[9px] border-2 border-ink text-[11px] font-black tabular-nums',
                    reached ? 'bg-ink text-paper' : 'bg-card text-ink-faint',
                  )}
                >
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cx('truncate text-[13px] font-black', !reached && 'text-ink-faint')}>{step.title}</p>
                  <p className="truncate text-[11px] font-semibold text-ink-soft">{step.note}</p>
                </div>
                <span className="shrink-0 text-[11px] font-extrabold tabular-nums text-ink-soft">{step.threshold} XP</span>
              </div>
            )
          })}
        </div>
        <p className="mt-3 text-[11px] font-semibold text-ink-faint">
          XP is lifetime: it never drops and buying a reward does not lower a rank. There are no purchases, no timers
          and no loot boxes.
        </p>
      </Patch>

      <div className="flex flex-wrap gap-2">
        <Link to="/play" className={buttonClass('lime', 'md')}>
          Earn more XP
        </Link>
        <Link to="/coach" className={buttonClass('paper', 'md')}>
          Ask Kip Coach
        </Link>
      </div>
    </div>
  )
}
