import { futureBands } from './future-bands'
// Deterministic expansion sets. Every value comes from a fixed seed, so the
// same questions exist on every device. These templates widen each lab's
// supply toward the published bank without repeating a prompt.

import { draft, mulberry32, numeric, numericUsd, usd, type Draft } from './core'

type Rng = () => number

const int = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1))
const pick = <T,>(rng: Rng, items: T[]) => items[Math.floor(rng() * items.length)]

function series(count: number, seed: number, build: (rng: Rng, index: number) => Draft | null): Draft[] {
  const rng = mulberry32(seed)
  const out: Draft[] = []
  for (let index = 0; index < count; index += 1) {
    const item = build(rng, index)
    if (item) out.push(item)
  }
  return out
}

// ---------------------------------------------------------------- math

const FRACTIONS: [number, number][] = [
  [1, 2],
  [1, 3],
  [2, 3],
  [1, 4],
  [3, 4],
  [1, 5],
  [2, 5],
  [3, 5],
  [4, 5],
  [1, 6],
  [5, 6],
  [3, 8],
  [5, 8],
  [7, 8],
]

export function mathExtras(): Draft[] {
  return [
    ...series(420, 1101, (rng, i) => {
      const a = int(rng, 104, 489)
      const b = int(rng, 106, 398)
      return numeric(`x-add:${i}`, `What is ${a} + ${b}?`, a + b, [10, -10, 100], `${a} + ${b} = ${a + b}.`)
    }),
    ...series(340, 1102, (rng, i) => {
      const a = int(rng, 420, 960)
      const b = int(rng, 105, a - 60)
      return numeric(`x-sub:${i}`, `What is ${a} − ${b}?`, a - b, [10, -10, 100], `${a} − ${b} = ${a - b}.`)
    }),
    ...series(300, 1103, (rng, i) => {
      const a = int(rng, 12, 48)
      const b = int(rng, 3, 12)
      return numeric(`x-mul:${i}`, `What is ${a} × ${b}?`, a * b, [b, -b, 10], `${a} × ${b} = ${a * b}.`)
    }),
    ...series(260, 1104, (rng, i) => {
      const b = int(rng, 3, 12)
      const q = int(rng, 4, 24)
      const a = b * q
      return numeric(`x-div:${i}`, `What is ${a} ÷ ${b}?`, q, [1, -1, 2], `${a} ÷ ${b} = ${q}, because ${q} × ${b} = ${a}.`)
    }),
    ...series(300, 1105, (rng, i) => {
      const percent = pick(rng, [5, 10, 15, 20, 25, 40, 50, 75])
      const whole = int(rng, 1, 20) * 20
      return numeric(
        `x-pct:${i}`,
        `What is ${percent}% of ${whole}?`,
        (percent * whole) / 100,
        [1, -1, 10],
        `${percent}% of ${whole} = ${percent} ÷ 100 × ${whole} = ${(percent * whole) / 100}.`,
      )
    }),
    ...series(260, 1106, (rng, i) => {
      const [num, den] = pick(rng, FRACTIONS)
      const whole = den * int(rng, 2, 12)
      const answer = (num * whole) / den
      return numeric(
        `x-frac:${i}`,
        `What is ${num}/${den} of ${whole}?`,
        answer,
        [1, -1, den],
        `Divide ${whole} into ${den} equal parts, then take ${num}: ${whole} ÷ ${den} × ${num} = ${answer}.`,
      )
    }),
    ...series(200, 1107, (rng, i) => {
      const n = int(rng, 120, 980)
      const to = pick(rng, [10, 100])
      const answer = Math.round(n / to) * to
      return numeric(`x-round:${i}`, `Round ${n} to the nearest ${to}.`, answer, [to, -to, 10], `${n} is closest to ${answer}.`)
    }),
    ...series(240, 1108, (rng, i) => {
      const w = int(rng, 4, 28)
      const h = int(rng, 3, 22)
      return numeric(
        `x-area:${i}`,
        `A rectangle is ${w} cm wide and ${h} cm tall. What is its area?`,
        w * h,
        [w + h, -(w + h), 10],
        `Area = width × height = ${w} × ${h} = ${w * h} cm².`,
      )
    }),
    ...series(220, 1109, (rng, i) => {
      const w = int(rng, 3, 25)
      const h = int(rng, 3, 20)
      return numeric(
        `x-perim:${i}`,
        `What is the perimeter of a rectangle ${w} m by ${h} m?`,
        2 * (w + h),
        [w * h, -(w + h), 4],
        `Perimeter = 2 × (${w} + ${h}) = ${2 * (w + h)} m.`,
      )
    }),
    ...series(220, 1110, (rng, i) => {
      const count = int(rng, 4, 12)
      const each = int(rng, 2, 20)
      const total = count * each
      return numeric(
        `x-unit:${i}`,
        `${count} notebooks cost $${total}. What does 1 notebook cost?`,
        each,
        [count, -1, 2],
        `$${total} ÷ ${count} = $${each} each.`,
      )
    }),
    ...series(200, 1111, (rng, i) => {
      const a = int(rng, 12, 60)
      const b = int(rng, 12, 60)
      const c = int(rng, 12, 60)
      const sum = a + b + c
      const answer = Math.round((sum / 3) * 10) / 10
      return numeric(
        `x-mean:${i}`,
        `What is the mean of ${a}, ${b} and ${c}?`,
        answer,
        [1, -1, 5],
        `Add them (${sum}) then divide by 3: ${answer}.`,
      )
    }),
  ]
}

// ---------------------------------------------------------------- science

export function scienceExtras(): Draft[] {
  return [
    ...series(300, 2201, (rng, i) => {
      const time = int(rng, 2, 12)
      const speed = int(rng, 4, 40)
      const distance = speed * time
      return numeric(
        `x-speed:${i}`,
        `A cyclist rides ${distance} km in ${time} hours. What is the average speed?`,
        speed,
        [time, -time, 5],
        `Speed = distance ÷ time = ${distance} ÷ ${time} = ${speed} km/h.`,
      )
    }),
    ...series(240, 2202, (rng, i) => {
      const volume = int(rng, 2, 20)
      const density = int(rng, 2, 12)
      const mass = volume * density
      return numeric(
        `x-density:${i}`,
        `A block has a mass of ${mass} g and a volume of ${volume} cm³. What is its density?`,
        density,
        [volume, -volume, 2],
        `Density = mass ÷ volume = ${mass} ÷ ${volume} = ${density} g/cm³.`,
      )
    }),
    ...series(200, 2203, (rng, i) => {
      const mass = int(rng, 2, 20)
      const accel = int(rng, 2, 10)
      return numeric(
        `x-force:${i}`,
        `What force moves a ${mass} kg mass at ${accel} m/s²?`,
        mass * accel,
        [mass + accel, -(mass + accel), 10],
        `Force = mass × acceleration = ${mass} × ${accel} = ${mass * accel} N.`,
      )
    }),
    ...series(180, 2204, (rng, i) => {
      const force = int(rng, 5, 60)
      const distance = int(rng, 2, 12)
      return numeric(
        `x-work:${i}`,
        `How much work is done pushing with ${force} N over ${distance} m?`,
        force * distance,
        [force + distance, -(force + distance), 10],
        `Work = force × distance = ${force} × ${distance} = ${force * distance} J.`,
      )
    }),
    ...series(200, 2205, (rng, i) => {
      const current = int(rng, 1, 10)
      const resistance = int(rng, 2, 20)
      return numeric(
        `x-ohm:${i}`,
        `A ${resistance} Ω resistor carries ${current} A. What is the voltage?`,
        current * resistance,
        [current + resistance, -(current + resistance), 10],
        `V = I × R = ${current} × ${resistance} = ${current * resistance} V.`,
      )
    }),
    ...series(180, 2206, (rng, i) => {
      const work = int(rng, 2, 40) * 10
      const time = int(rng, 2, 10)
      return numeric(
        `x-power:${i}`,
        `${work} J of work is done in ${time} s. What is the power?`,
        work / time,
        [time, -time, 5],
        `Power = work ÷ time = ${work} ÷ ${time} ≈ ${Math.round(work / time * 100) / 100} W, rounded to two decimal places.`,
      )
    }),
    ...series(160, 2207, (rng, i) => {
      const frequency = int(rng, 2, 20)
      const wavelength = int(rng, 2, 12)
      return numeric(
        `x-wave:${i}`,
        `A wave has frequency ${frequency} Hz and wavelength ${wavelength} m. What is its speed?`,
        frequency * wavelength,
        [frequency + wavelength, -(frequency + wavelength), 10],
        `Speed = frequency × wavelength = ${frequency} × ${wavelength} = ${frequency * wavelength} m/s.`,
      )
    }),
    ...series(160, 2208, (rng, i) => {
      const area = int(rng, 2, 10)
      const force = area * int(rng, 5, 40)
      return numeric(
        `x-pressure:${i}`,
        `A force of ${force} N acts on ${area} m². What is the pressure?`,
        force / area,
        [area, -area, 5],
        `Pressure = force ÷ area = ${force} ÷ ${area} = ${force / area} Pa.`,
      )
    }),
    ...series(140, 2209, (rng, i) => {
      const mass = int(rng, 2, 30)
      const velocity = int(rng, 2, 20)
      return numeric(
        `x-momentum:${i}`,
        `What is the momentum of a ${mass} kg object moving at ${velocity} m/s?`,
        mass * velocity,
        [mass + velocity, -(mass + velocity), 10],
        `Momentum = mass × velocity = ${mass} × ${velocity} = ${mass * velocity} kg·m/s.`,
      )
    }),
    ...series(140, 2210, (rng, i) => {
      const time = int(rng, 2, 8)
      const start = int(rng, 2, 20)
      const end = start + int(rng, 2, 15) * time
      return numeric(
        `x-accel:${i}`,
        `A car speeds up from ${start} m/s to ${end} m/s in ${time} s. What is its acceleration?`,
        (end - start) / time,
        [1, -1, 2],
        `Acceleration = change in speed ÷ time = (${end} − ${start}) ÷ ${time} = ${(end - start) / time} m/s².`,
      )
    }),
  ]
}

// ---------------------------------------------------------------- money

export function moneyExtras(): Draft[] {
  return [
    ...series(360, 3301, (rng, i) => {
      const principal = int(rng, 2, 24) * 250
      const rate = pick(rng, [3, 4, 5, 6, 8, 9])
      const years = int(rng, 1, 4)
      const answer = (principal * rate * years) / 100
      return numericUsd(
        `x-interest:${i}`,
        `What is the simple interest on ${usd(principal)} at ${rate}% per year for ${years} year${years > 1 ? 's' : ''}?`,
        answer,
        [principal, -rate, 10],
        `Interest = principal × rate × time = ${usd(principal)} × ${rate / 100} × ${years} = ${usd(answer)}.`,
      )
    }),
    ...series(300, 3302, (rng, i) => {
      const price = int(rng, 3, 40) * 5
      const off = pick(rng, [5, 10, 15, 20, 25, 30, 40, 50])
      const answer = (price * (100 - off)) / 100
      return numericUsd(
        `x-discount:${i}`,
        `A ${usd(price)} jacket is ${off}% off. What is the sale price?`,
        answer,
        [price, -off, 10],
        `Discount = ${usd((price * off) / 100)}; ${usd(price)} − ${usd((price * off) / 100)} = ${usd(answer)}.`,
      )
    }),
    ...series(200, 3303, (rng, i) => {
      const price = int(rng, 4, 40) * 5
      const tax = pick(rng, [4, 5, 6, 7, 8])
      const answer = Math.round(price * (1 + tax / 100) * 100) / 100
      return numericUsd(
        `x-tax:${i}`,
        `A ${usd(price)} item has ${tax}% sales tax. What is the total?`,
        answer,
        [tax, -tax, 5],
        `Tax = ${usd((price * tax) / 100)}; total = ${usd(price)} + ${usd((price * tax) / 100)} = ${usd(answer)}.`,
      )
    }),
    ...series(200, 3304, (rng, i) => {
      const weeks = int(rng, 4, 20)
      const saved = int(rng, 5, 30)
      return numericUsd(
        `x-savings:${i}`,
        `You save ${usd(saved)} a week for ${weeks} weeks. How much is saved?`,
        saved * weeks,
        [saved, -saved, 10],
        `${usd(saved)} × ${weeks} = ${usd(saved * weeks)}.`,
      )
    }),
    ...series(160, 3305, (rng, i) => {
      const packs = int(rng, 3, 12)
      const price = pick(rng, [1.5, 2, 2.5, 3, 4, 5])
      const answer = Math.round(packs * price * 100) / 100
      return numericUsd(
        `x-bulk:${i}`,
        `${packs} packs cost ${usd(price)} each. What is the total?`,
        answer,
        [packs, -packs, 1],
        `${packs} × ${usd(price)} = ${usd(answer)}.`,
      )
    }),
  ]
}

// ---------------------------------------------------------------- trades

export function tradesExtras(): Draft[] {
  return futureBands('trades', [
    ...series(200, 4401, (rng, i) => {
      const piece = pick(rng, [10, 15, 20, 25, 30, 40, 50, 60])
      const count = int(rng, 3, 18)
      const board = piece * count
      return numeric(
        `x-cut:${i}`,
        `A board is ${board} cm long. How many ${piece} cm pieces can you cut from it?`,
        count,
        [1, -1, 2],
        `${board} ÷ ${piece} = ${count} pieces.`,
      )
    }),
    ...series(180, 4402, (rng, i) => {
      const coverage = pick(rng, [6, 8, 10, 12, 14])
      const liters = int(rng, 2, 14)
      const area = coverage * liters
      return numeric(
        `x-paint:${i}`,
        `One liter covers ${coverage} m². How many liters cover ${area} m²?`,
        liters,
        [1, -1, 2],
        `${area} ÷ ${coverage} = ${liters} liters.`,
      )
    }),
    ...series(150, 4403, (rng, i) => {
      const meters = int(rng, 4, 30)
      const perMetre = int(rng, 2, 5)
      return numeric(
        `x-clips:${i}`,
        `A ${meters} m cable run needs ${perMetre} clips per meter. How many clips?`,
        meters * perMetre,
        [meters, -meters, perMetre],
        `${meters} × ${perMetre} = ${meters * perMetre} clips.`,
      )
    }),
    ...series(160, 4404, (rng, i) => {
      const hours = int(rng, 2, 9)
      const rate = pick(rng, [25, 30, 35, 40, 45, 55, 60, 75])
      return numericUsd(
        `x-labor:${i}`,
        `A repair takes ${hours} hours at ${usd(rate)} an hour. What is the labor cost?`,
        hours * rate,
        [rate, -rate, hours],
        `${hours} × ${usd(rate)} = ${usd(hours * rate)}.`,
      )
    }),
    ...series(140, 4405, (rng, i) => {
      const width = int(rng, 2, 12)
      const depth = int(rng, 2, 12)
      return numeric(
        `x-trim:${i}`,
        `A room is ${width} m by ${depth} m. How many meters of trim go around the walls?`,
        2 * (width + depth),
        [width * depth, width + depth, 4],
        `Perimeter = 2 × (${width} + ${depth}) = ${2 * (width + depth)} m.`,
      )
    }),
  ])
}

// ---------------------------------------------------------------- engineering

export function engineeringExtras(): Draft[] {
  return futureBands('engineering', [
    ...series(180, 5501, (rng, i) => {
      const teethA = pick(rng, [8, 10, 12, 15, 16, 20, 24, 30, 36, 40])
      const teethB = pick(rng, [8, 10, 12, 15, 16, 20, 24, 30, 36, 40])
      const turns = int(rng, 2, 10)
      const answer = Math.round(((turns * teethA) / teethB) * 100) / 100
      return numeric(
        `x-gear:${i}`,
        `A ${teethA}-tooth gear turns ${turns} times and drives a ${teethB}-tooth gear. How many turns does the driven gear make, rounded to the nearest hundredth?`,
        answer,
        [1, -1, 2],
        `Turns = ${turns} × ${teethA} ÷ ${teethB} = ${answer}.`,
      )
    }),
    ...series(160, 5502, (rng, i) => {
      const first = pick(rng, [5, 10, 15, 20, 25, 30, 40, 50])
      const second = pick(rng, [5, 10, 15, 20, 25, 30, 40, 50])
      return numeric(
        `x-series:${i}`,
        `Two resistors of ${first} Ω and ${second} Ω are in series. What is the total resistance?`,
        first + second,
        [first, -first, 5],
        `In series, resistances add: ${first} + ${second} = ${first + second} Ω.`,
      )
    }),
    ...series(140, 5503, (rng, i) => {
      const load = pick(rng, [200, 300, 400, 500, 600, 800, 1000])
      // Only pulley counts that divide the load, so effort stays a whole number.
      const ropes = pick(rng, [2, 4, 5])
      return numeric(
        `x-pulley:${i}`,
        `An ideal pulley system with ${ropes} supporting rope segments lifts a ${load} N load. Ignoring friction and pulley weight, what effort is needed?`,
        load / ropes,
        [ropes, -ropes, 10],
        `Effort = load ÷ ropes = ${load} ÷ ${ropes} = ${load / ropes} N.`,
      )
    }),
    ...series(140, 5504, (rng, i) => {
      const scale = pick(rng, [2, 3, 4, 5, 10, 20])
      const drawn = int(rng, 3, 18)
      return numeric(
        `x-scale:${i}`,
        `A drawing uses a scale of 1:${scale}. A line is ${drawn} cm on paper. What is the real length in cm?`,
        drawn * scale,
        [drawn, -drawn, scale],
        `Real length = ${drawn} × ${scale} = ${drawn * scale} cm.`,
      )
    }),
  ])
}

// ---------------------------------------------------------------- health

export function healthExtras(): Draft[] {
  return [
    ...series(120, 6601, (rng, i) => {
      const bpm = pick(rng, [60, 70, 75, 80, 90, 100, 110, 120])
      const minutes = pick(rng, [2, 5, 10, 15, 20, 30, 45])
      return numeric(
        `x-beats:${i}`,
        `A heart beats ${bpm} times a minute. How many beats in ${minutes} minutes?`,
        bpm * minutes,
        [bpm, -bpm, 10],
        `${bpm} × ${minutes} = ${bpm * minutes} beats.`,
      )
    }),
    ...series(100, 6602, (rng, i) => {
      const rate = pick(rng, [12, 14, 16, 18, 20])
      const minutes = pick(rng, [2, 5, 10, 15, 20])
      return numeric(
        `x-breaths:${i}`,
        `You breathe ${rate} times a minute. How many breaths in ${minutes} minutes?`,
        rate * minutes,
        [rate, -rate, 10],
        `${rate} × ${minutes} = ${rate * minutes} breaths.`,
      )
    }),
    ...series(100, 6603, (rng, i) => {
      const hours = pick(rng, [7, 8, 9, 10])
      const nights = pick(rng, [2, 3, 5, 7, 10, 14])
      return numeric(
        `x-sleep:${i}`,
        `You sleep ${hours} hours a night for ${nights} nights. How many hours of sleep is that?`,
        hours * nights,
        [hours, -hours, 5],
        `${hours} × ${nights} = ${hours * nights} hours.`,
      )
    }),
    ...series(90, 6604, (rng, i) => {
      const glasses = pick(rng, [2, 3, 4, 5, 6, 7, 8])
      const days = pick(rng, [3, 5, 7, 10, 14])
      return numeric(
        `x-water:${i}`,
        `You drink ${glasses} glasses of water a day for ${days} days. How many glasses?`,
        glasses * days,
        [glasses, -glasses, 5],
        `${glasses} × ${days} = ${glasses * days} glasses.`,
      )
    }),
  ]
}

// ---------------------------------------------------------------- debate

export function debateExtras(): Draft[] {
  return futureBands('debate', [
    ...series(120, 7701, (rng, i) => {
      const rate = pick(rng, [100, 110, 120, 130, 140, 150, 160])
      const minutes = pick(rng, [1, 2, 3, 4, 5, 6])
      return numeric(
        `x-pace:${i}`,
        `A speaker talks at ${rate} words per minute. How many words in ${minutes} minute${minutes > 1 ? 's' : ''}?`,
        rate * minutes,
        [rate, -rate, 60],
        `${rate} × ${minutes} = ${rate * minutes} words.`,
      )
    }),
    ...series(80, 7702, (rng, i) => {
      const words = pick(rng, [180, 240, 300, 360, 420, 480, 540, 600, 720])
      const rate = pick(rng, [120, 150])
      const answer = Math.round((words / rate) * 10) / 10
      return numeric(
        `x-fit:${i}`,
        `Your speech is ${words} words. At ${rate} words per minute, how many minutes does it take?`,
        answer,
        [1, -1, 2],
        `${words} ÷ ${rate} = ${answer} minutes.`,
      )
    }),
    ...series(60, 7703, (rng, i) => {
      const rows = pick(rng, [6, 8, 10, 12, 15])
      const seats = pick(rng, [8, 10, 12, 15, 20])
      return numeric(
        `x-audience:${i}`,
        `A hall has ${rows} rows of ${seats} seats. How many people can watch a talk there?`,
        rows * seats,
        [rows, seats, 10],
        `${rows} × ${seats} = ${rows * seats} seats.`,
      )
    }),
  ])
}

// ---------------------------------------------------------------- construction

const CONSTRUCTION_FACTS: [string, string][] = [
  ['Which head protection belongs on a construction site?', 'A hard hat'],
  ['Which is part of an appropriate site fall-protection plan?', 'A guardrail or properly designed fall-protection system'],
  ['What does a spirit level check?', 'Whether a surface is level'],
  ['What does a plumb line check?', 'Whether something is vertical'],
  ['What is a stud in a wall?', 'A vertical framing member'],
  ['What is a joist?', 'A horizontal floor or ceiling support'],
  ['What is a lintel?', 'A beam over a door or window opening'],
  ['What does a foundation transfer to the ground?', 'The weight of the building'],
  ['What is concrete made from?', 'Cement, sand, gravel and water'],
  ['What does rebar do in concrete?', 'It carries tension'],
  ['What is a footing?', 'The widened base under a foundation wall'],
  ['What is a blueprint?', 'A scaled drawing of a build'],
  ['What does a scale of 1:50 mean?', 'One unit on paper is 50 real units'],
  ['What is a punch list?', 'The leftover fixes before handover'],
  ['What does PPE stand for?', 'Personal protective equipment'],
  ['Why is properly designed temporary bracing used?', 'To reduce the risk of collapse'],
  ['Before moving a long board, what should a worker plan?', 'A clear route and suitable handling help'],
  ['What must be checked before digging?', 'Buried pipes and cables'],
  ['Which trade pours and finishes concrete?', 'A concrete finisher'],
  ['Which trade builds the timber frame?', 'A carpenter'],
  ['Which trade hangs drywall?', 'A drywaller'],
  ['Which trade installs roof covering?', 'A roofer'],
  ['Which trade lays brick and block?', 'A mason'],
  ['Which trade fits windows and doors?', 'A carpenter'],
  ['What is a load-bearing wall?', 'A wall that carries weight from above'],
  ['What is the first step of a build project?', 'Read the drawings and check the site'],
  ['What is an inspection for?', 'To confirm the work meets code'],
  ['What should you do with a damaged scaffold?', 'Tag it out and report it'],
  ['What is a hard limit of a ladder?', 'Its maximum safe load'],
  ['What does a cut list tell you?', 'Which pieces to cut and how long'],
  ['What is a subfloor?', 'The surface laid over the joists'],
  ['What does a vapor retarder reduce?', 'Water-vapor diffusion through materials'],
]

const LOGISTICS_FACTS: [string, string][] = [
  ['What is a pallet?', 'A flat base that lets goods move as one load'],
  ['What is a SKU?', 'A unique code for one product'],
  ['What does lead time mean?', 'The time from order to delivery'],
  ['What is a warehouse pick?', 'Collecting an item for an order'],
  ['What is a pack station?', 'Where orders are boxed for shipping'],
  ['What is a backorder?', 'An order held until stock arrives'],
  ['What is safety stock?', 'Extra stock kept against delays'],
  ['What is a carrier?', 'The company that moves the goods'],
  ['What is a bill of lading?', 'The document listing a shipment'],
  ['What is a customs declaration?', 'The form listing goods entering a country'],
  ['What does FOB mean?', 'Free on board — the seller delivers to the ship'],
  ['What is a distribution center?', 'A hub that sorts goods to many stores'],
  ['What is cross-docking?', 'Moving goods from inbound to outbound without storage'],
  ['What is last-mile delivery?', 'The final leg to the customer'],
  ['What is a manifest?', 'A list of everything on a vehicle'],
  ['What is inventory turnover?', 'How often stock is sold and replaced'],
  ['What is a stockout?', 'Running out of an item'],
  ['What is a return to origin?', 'Sending a shipment back where it came from'],
  ['What does a forklift need before use?', 'A pre-use check'],
  ['What should a worker check before attempting to lift a box?', 'Whether the load can be handled safely or needs help'],
  ['Which mode suits heavy, slow freight?', 'Ship'],
  ['Which mode is fastest for a small parcel?', 'Air'],
  ['What is a tracking number for?', 'Following a shipment'],
  ['What is a warehouse management system?', 'Software that tracks stock and picks'],
  ['What is a cycle count?', 'Counting part of the stock to check records'],
  ['What is a dock door?', 'The opening where trucks load'],
  ['What is a route plan?', 'The order and path for deliveries'],
  ['What is a consolidation?', 'Combining small shipments into one'],
  ['What is a container?', 'A steel box that moves between ship, rail and truck'],
  ['What is a cold chain?', 'Temperature-controlled transport'],
  ['What is a freight forwarder?', 'A company that arranges international shipping'],
  ['What is a delivery window?', 'The time slot promised to the customer'],
]

export function constructionExtras(): Draft[] {
  const facts: Draft[] = []
  CONSTRUCTION_FACTS.forEach(([prompt, answer]) => {
    facts.push(draft(`construction:${prompt}`, prompt, answer, CONSTRUCTION_FACTS.map(([, value]) => value), 'Site work follows drawings, codes and a safety plan.'))
  })

  return futureBands('construction', [
    ...series(220, 8801, (rng, i) => {
      const length = int(rng, 2, 10)
      const width = int(rng, 2, 8)
      const depth = pick(rng, [0.1, 0.15, 0.2, 0.25, 0.3])
      const answer = Math.round(length * width * depth * 100) / 100
      return numeric(
        `x-concrete:${i}`,
        `A slab is ${length} m long, ${width} m wide and ${depth} m deep. How many cubic meters of concrete does it need?`,
        answer,
        [1, -1, 2],
        `Volume = ${length} × ${width} × ${depth} = ${answer} m³.`,
      )
    }),
    ...series(180, 8802, (rng, i) => {
      const wall = int(rng, 3, 15)
      const spacing = pick(rng, [0.4, 0.45, 0.6])
      const answer = Math.ceil(wall / spacing) + 1
      return numeric(
        `x-studs:${i}`,
        `A wall is ${wall} m long. Place a stud at both ends and keep gaps no larger than ${spacing} m. What is the minimum number of studs?`,
        answer,
        [1, -1, 2],
        `Round ${wall} ÷ ${spacing} up to ${Math.ceil(wall / spacing)} gaps, then add one stud: ${answer}.`,
      )
    }),
    ...series(140, 8803, (rng, i) => {
      const length = int(rng, 3, 12)
      const height = int(rng, 2, 4)
      const area = length * height
      const sheets = Math.ceil(area / 3)
      return numeric(
        `x-drywall:${i}`,
        `A wall is ${length} m by ${height} m. One sheet covers 3 m². How many sheets are needed?`,
        sheets,
        [1, -1, 2],
        `Area ${area} m² ÷ 3 m² per sheet = ${Math.ceil(area / 3)} sheets.`,
      )
    }),
    ...series(140, 8804, (rng, i) => {
      const area = int(rng, 2, 20) * 10
      return numeric(
        `x-roof:${i}`,
        `A roof covers ${area} m². A package of shingles covers 10 m². How many packages are needed?`,
        area / 10,
        [1, -1, 10],
        `${area} ÷ 10 = ${area / 10} packages.`,
      )
    }),
    ...series(140, 8805, (rng, i) => {
      const count = int(rng, 3, 20)
      const price = pick(rng, [4, 6, 8, 12, 15, 20])
      return numericUsd(
        `x-material:${i}`,
        `${count} sheets of plywood cost ${usd(price)} each. What is the total?`,
        count * price,
        [price, -price, 10],
        `${count} × ${usd(price)} = ${usd(count * price)}.`,
      )
    }),
    ...series(120, 8806, (rng, i) => {
      const meters = int(rng, 2, 15) * 10
      const perBar = pick(rng, [3, 4, 5, 6])
      return numeric(
        `x-rebar:${i}`,
        `A straight run is ${meters} m long. Each reinforcing bar is ${perBar} m. Ignoring overlap and cutting loss, what minimum whole number of bars covers the run?`,
        Math.ceil(meters / perBar),
        [1, -1, 2],
        `Divide ${meters} by ${perBar}, then round up: ${Math.ceil(meters / perBar)} whole bars are needed. This simplified count ignores overlap and cutting loss.`,
      )
    }),
    ...facts,
  ])
}

export function logisticsExtras(): Draft[] {
  const facts: Draft[] = []
  LOGISTICS_FACTS.forEach(([prompt, answer]) => {
    facts.push(draft(`logistics:${prompt}`, prompt, answer, LOGISTICS_FACTS.map(([, value]) => value), 'Supply chains move goods through hubs, documents and time windows.'))
  })

  return futureBands('logistics', [
    ...series(200, 9901, (rng, i) => {
      const perPallet = pick(rng, [24, 30, 36, 40, 48, 60])
      const pallets = int(rng, 2, 20)
      const boxes = perPallet * pallets
      return numeric(
        `x-pallet:${i}`,
        `${boxes} boxes stack ${perPallet} to a pallet. How many pallets?`,
        pallets,
        [1, -1, 2],
        `${boxes} ÷ ${perPallet} = ${pallets} pallets.`,
      )
    }),
    ...series(160, 9902, (rng, i) => {
      const perTruck = pick(rng, [20, 24, 26, 30, 33])
      const trucks = int(rng, 2, 8)
      return numeric(
        `x-truck:${i}`,
        `A truck takes ${perTruck} pallets. How many pallets do ${trucks} trucks take?`,
        perTruck * trucks,
        [perTruck, -perTruck, 10],
        `${perTruck} × ${trucks} = ${perTruck * trucks} pallets.`,
      )
    }),
    ...series(140, 9903, (rng, i) => {
      const days = pick(rng, [2, 3, 4, 5, 7, 10])
      const ordered = int(rng, 2, 9) * 10
      return numeric(
        `x-lead:${i}`,
        `An order is placed on day ${ordered} and takes ${days} days. On which day does it arrive?`,
        ordered + days,
        [days, -days, 1],
        `Day ${ordered} + ${days} = day ${ordered + days}.`,
      )
    }),
    ...series(140, 9904, (rng, i) => {
      const kg = int(rng, 2, 40) * 5
      const rate = pick(rng, [2, 3, 4, 5, 6])
      return numericUsd(
        `x-shipcost:${i}`,
        `Shipping costs ${usd(rate)} per kg. What does a ${kg} kg parcel cost?`,
        kg * rate,
        [kg, -kg, 10],
        `${kg} × ${usd(rate)} = ${usd(kg * rate)}.`,
      )
    }),
    ...series(120, 9905, (rng, i) => {
      const distance = int(rng, 4, 40) * 25
      const mpg = pick(rng, [10, 12, 15, 18, 20])
      return numeric(
        `x-fuel:${i}`,
        `A van travels ${distance} km on ${mpg} km per liter. How many liters does it use, rounded to the nearest tenth?`,
        Math.round((distance / mpg) * 10) / 10,
        [mpg, -mpg, 5],
        `${distance} ÷ ${mpg} = ${Math.round((distance / mpg) * 10) / 10} liters.`,
      )
    }),
    ...series(120, 9906, (rng, i) => {
      const perHour = pick(rng, [30, 40, 45, 50, 60, 75])
      const hours = int(rng, 3, 10)
      return numeric(
        `x-pick:${i}`,
        `A picker handles ${perHour} items an hour for ${hours} hours. How many items?`,
        perHour * hours,
        [perHour, -perHour, 10],
        `${perHour} × ${hours} = ${perHour * hours} items.`,
      )
    }),
    ...facts,
  ])
}
