import { futureBands } from './future-bands'
// Second expansion wave. Parameters are derived from the item index rather
// than drawn at random, so every combination is used exactly once and the
// supply is predictable.

import { numeric, numericUsd, usd, type Draft } from './core'

const at = (index: number, span: number, offset: number, step: number) => offset + (index % span) * step
const tier = (index: number, span: number, size: number) => Math.floor(index / span) % size

export function mathExtras2(): Draft[] {
  const out: Draft[] = []
  // 3-digit addition, 80 × 16 = 1,280 distinct pairs.
  for (let i = 0; i < 1280; i += 1) {
    const a = at(i, 80, 118, 7)
    const b = 205 + tier(i, 80, 16) * 13
    out.push(numeric(`y-add:${i}`, `What is ${a} + ${b}?`, a + b, [10, -10, 100], `${a} + ${b} = ${a + b}.`))
  }
  // Two-step word problems, 300 distinct.
  for (let i = 0; i < 300; i += 1) {
    const packs = at(i, 30, 3, 2)
    const each = 4 + tier(i, 30, 10)
    const used = 1 + (i % 7)
    const total = packs * each
    const answer = total - used
    out.push(
      numeric(
        `y-two:${i}`,
        `You buy ${packs} packs of ${each} stickers and give away ${used}. How many stickers are left?`,
        answer,
        [1, -1, each],
        `${packs} × ${each} = ${total}; ${total} − ${used} = ${answer}.`,
      ),
    )
  }
  return out
}

export function scienceExtras2(): Draft[] {
  const out: Draft[] = []
  // Speed, 60 × 15 = 900 distinct.
  for (let i = 0; i < 900; i += 1) {
    const time = 2 + tier(i, 60, 15)
    const speed = at(i, 60, 6, 3)
    const distance = speed * time
    out.push(
      numeric(
        `y-speed:${i}`,
        `A train covers ${distance} km in ${time} hours. What is its average speed?`,
        speed,
        [time, -time, 4],
        `${distance} ÷ ${time} = ${speed} km/h.`,
      ),
    )
  }
  return out
}

export function moneyExtras2(): Draft[] {
  const out: Draft[] = []
  // Simple interest, 40 × 10 × 2 = 800 distinct.
  for (let i = 0; i < 800; i += 1) {
    const principal = at(i, 40, 300, 50)
    const rate = 3 + tier(i, 40, 10)
    const years = 2 + tier(i, 400, 2)
    const answer = (principal * rate * years) / 100
    out.push(
      numericUsd(
        `y-interest:${i}`,
        `What is the simple interest on ${usd(principal)} at ${rate}% per year for ${years} years?`,
        answer,
        [principal, -rate, 10],
        `Interest = ${usd(principal)} × ${rate / 100} × ${years} = ${usd(answer)}.`,
      ),
    )
  }
  return out
}

export function constructionExtras2(): Draft[] {
  const out: Draft[] = []
  // Concrete volume, 12 × 10 × 5 = 600 distinct.
  for (let i = 0; i < 600; i += 1) {
    const length = 2 + (i % 12)
    const width = 2 + tier(i, 12, 10)
    const depthIndex = tier(i, 120, 5)
    const depth = Math.round((0.1 + depthIndex * 0.05) * 100) / 100
    const answer = Math.round(length * width * depth * 100) / 100
    out.push(
      numeric(
        `y-concrete:${i}`,
        `A slab is ${length} m by ${width} m and ${depth} m deep. How many cubic meters of concrete does it need?`,
        answer,
        [1, -1, 2],
        `Volume = ${length} × ${width} × ${depth} = ${answer} m³.`,
      ),
    )
  }
  return futureBands('construction', out)
}

export function logisticsExtras2(): Draft[] {
  const out: Draft[] = []
  // Pallets per load, 40 × 10 = 400.
  for (let i = 0; i < 400; i += 1) {
    const boxes = at(i, 40, 240, 24)
    const perPallet = 24 + tier(i, 40, 10) * 6
    if (boxes % perPallet !== 0) continue
    const pallets = boxes / perPallet
    out.push(
      numeric(
        `y-pallet:${i}`,
        `${boxes} boxes stack ${perPallet} to a pallet. How many pallets is that?`,
        pallets,
        [1, -1, 2],
        `${boxes} ÷ ${perPallet} = ${pallets} pallets.`,
      ),
    )
  }
  // Delivery windows, 200 distinct.
  for (let i = 0; i < 200; i += 1) {
    const ordered = 1 + (i % 20)
    const days = 2 + tier(i, 20, 10)
    out.push(
      numeric(
        `y-lead:${i}`,
        `A parcel is ordered on day ${ordered} and takes ${days} days. Which day does it arrive?`,
        ordered + days,
        [days, -days, 1],
        `Day ${ordered} + ${days} = day ${ordered + days}.`,
      ),
    )
  }
  return futureBands('logistics', out)
}

export function healthExtras2(): Draft[] {
  const out: Draft[] = []
  // Water, 8 × 15 = 120.
  for (let i = 0; i < 120; i += 1) {
    const glasses = 2 + (i % 8)
    const days = 3 + tier(i, 8, 15)
    out.push(
      numeric(
        `y-water:${i}`,
        `You drink ${glasses} glasses of water a day for ${days} days. How many glasses?`,
        glasses * days,
        [glasses, -glasses, 5],
        `${glasses} × ${days} = ${glasses * days} glasses.`,
      ),
    )
  }
  // Movement minutes, 6 × 12 = 72.
  for (let i = 0; i < 72; i += 1) {
    const perDay = 15 + (i % 6) * 5
    const days = 3 + tier(i, 6, 12)
    out.push(
      numeric(
        `y-move:${i}`,
        `You move for ${perDay} minutes a day for ${days} days. How many minutes is that?`,
        perDay * days,
        [perDay, -perDay, 10],
        `${perDay} × ${days} = ${perDay * days} minutes.`,
      ),
    )
  }
  // Sleep, 5 × 12 = 60.
  for (let i = 0; i < 60; i += 1) {
    const hours = 7 + (i % 5)
    const nights = 2 + tier(i, 5, 12) * 2
    out.push(
      numeric(
        `y-sleep:${i}`,
        `You sleep ${hours} hours a night for ${nights} nights. How many hours is that?`,
        hours * nights,
        [hours, -hours, 5],
        `${hours} × ${nights} = ${hours * nights} hours.`,
      ),
    )
  }
  return out
}

export function engineeringExtras2(): Draft[] {
  const out: Draft[] = []
  // Gear trains, 17 × 10 = 170.
  for (let i = 0; i < 170; i += 1) {
    const teethA = 8 + (i % 17) * 2
    const teethB = 10 + tier(i, 17, 10) * 3
    const turns = 2 + (i % 4)
    const answer = Math.round(((turns * teethA) / teethB) * 100) / 100
    out.push(
      numeric(
        `y-gear:${i}`,
        `A ${teethA}-tooth gear turns ${turns} times and drives a ${teethB}-tooth gear. How many turns does the driven gear make, rounded to the nearest hundredth?`,
        answer,
        [1, -1, 2],
        `Turns = ${turns} × ${teethA} ÷ ${teethB} = ${answer}.`,
      ),
    )
  }
  // Series resistance, 12 × 12 = 144.
  for (let i = 0; i < 144; i += 1) {
    const first = at(i, 12, 5, 5)
    const second = 5 + tier(i, 12, 12) * 5
    out.push(
      numeric(
        `y-series:${i}`,
        `Two resistors of ${first} Ω and ${second} Ω are in series. What is the total resistance?`,
        first + second,
        [first, -first, 5],
        `In series, resistances add: ${first} + ${second} = ${first + second} Ω.`,
      ),
    )
  }
  return futureBands('engineering', out)
}
