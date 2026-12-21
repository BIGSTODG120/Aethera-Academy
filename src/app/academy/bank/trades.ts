import { futureBands } from './future-bands'
// Trades & repair: measurement, materials, tools and the hands-on work that
// does not disappear when software gets smarter.

import { draft, numeric, numericUsd, usd, type Draft } from './core'

const TOOLS: [string, string][] = [
  ['Which tool drives a screw into wood?', 'A screwdriver'],
  ['Which tool measures an angle?', 'A protractor'],
  ['Which tool checks whether a surface is level?', 'A spirit level'],
  ['Which tool cuts a straight line across a board?', 'A hand saw'],
  ['Which tool holds a board still while you cut it?', 'A clamp'],
  ['Which tool measures the width of a gap?', 'Calipers'],
  ['Which tool makes a hole in concrete?', 'A hammer drill'],
  ['Which tool strips insulation from a wire?', 'Wire strippers'],
  ['Which tool tightens a bolt?', 'A wrench'],
  ['Which tool marks a line before cutting?', 'A pencil and square'],
]

const SAFETY: [string, string][] = [
  ['What should you wear when cutting or drilling?', 'Safety glasses'],
  ['Where should your hands stay while using a saw?', 'Behind the blade'],
  ['What must you do before changing a drill bit?', 'Disconnect the cord or remove the battery'],
  ['How do you pass a sharp tool to someone?', 'Handle first, blade down'],
  ['What should be on the floor of a work area?', 'Nothing — keep it clear'],
  ['What do you do before using a ladder?', 'Check the feet and lock the hinges'],
  ['Why clamp your work before cutting?', 'So it cannot slip'],
  ['What should you check on a power cord?', 'That it is not cut or frayed'],
  ['What belongs over long hair near a drill?', 'A tie or cap'],
  ['What do you do with a tool that sparks?', 'Stop and tell an adult'],
]

const FASTENERS: [string, string][] = [
  ['Which fastener holds best in wood and can be removed?', 'A screw'],
  ['Which fastener is driven with a hammer?', 'A nail'],
  ['Which fastener holds two metal parts with a nut?', 'A bolt'],
  ['Which fastener is best for hanging a heavy shelf in drywall?', 'A toggle bolt'],
  ['Which component is designed to help resist fastener loosening?', 'A lock washer'],
  ['Which fastener joins two pieces without a visible head?', 'A dowel'],
]

const MATERIALS: [string, string][] = [
  ['Which material is best for a water pipe?', 'Copper'],
  ['Which material is best for an outdoor deck?', 'Pressure-treated wood'],
  ['Which material insulates an electrical wire?', 'Plastic'],
  ['Which material is best for a window pane?', 'Glass'],
  ['Which material is best for a hammer head?', 'Steel'],
  ['Which material is best for a bathroom tile?', 'Ceramic'],
  ['Which material is best for a garden hose?', 'Rubber'],
  ['Which material is best for a roof covering?', 'Asphalt shingle'],
  ['Which material is best for a kitchen counter?', 'Quartz'],
  ['Which material is best for a sanding block?', 'Cork'],
]

const TRADES: [string, string][] = [
  ['Who installs and repairs water pipes?', 'A plumber'],
  ['Who wires a house for electricity?', 'An electrician'],
  ['Who builds the wooden frame of a house?', 'A carpenter'],
  ['Who welds metal structures together?', 'A welder'],
  ['Who lays bricks and blocks?', 'A mason'],
  ['Who installs heating and cooling systems?', 'An HVAC technician'],
  ['Who paints and finishes walls?', 'A painter'],
  ['Who fixes a car engine?', 'A mechanic'],
  ['Who installs roof shingles?', 'A roofer'],
  ['Who cuts and fits stone counters?', 'A stone fabricator'],
]

const MAINTENANCE: [string, string][] = [
  ['A compression faucet drips because its washer is worn. After an adult shuts off the water, what part needs replacing?', 'The worn washer'],
  ['What should you do before painting a wall?', 'Clean and patch it'],
  ['What keeps a door from squeaking?', 'A drop of oil on the hinge'],
  ['What should you check on a smoke alarm monthly?', 'Press the test button'],
  ['What should you do with a clogged drain first?', 'Try a plunger before chemicals'],
  ['Why change a furnace filter?', 'So air can flow freely'],
  ['What does a circuit breaker do when overloaded?', 'It trips and cuts the power'],
  ['What should you do before drilling into a wall?', 'Check for pipes and wires'],
]

const ESTIMATES: [string, string][] = [
  ['Which length is closest to a doorway?', '2 meters'],
  ['Which weight is closest to a bag of cement?', '25 kilograms'],
  ['Which length is closest to a sheet of plywood?', '2.4 meters'],
  ['Which temperature is right for indoor comfort?', '21 °C'],
  ['Which volume is closest to a bucket of paint?', '4 liters'],
  ['Which length is closest to a pencil?', '18 centimeters'],
]

const FRACTIONS: [string, string][] = [
  ['Which is longer: 3/8 inch or 1/4 inch?', '3/8 inch'],
  ['Which is longer: 5/16 inch or 7/16 inch?', '7/16 inch'],
  ['Which is longer: 1/2 inch or 9/16 inch?', '9/16 inch'],
  ['Which is longer: 3/4 inch or 5/8 inch?', '3/4 inch'],
  ['Which is longer: 1/8 inch or 3/16 inch?', '3/16 inch'],
  ['Which is longer: 7/8 inch or 15/16 inch?', '15/16 inch'],
]

const TILE_SIZES = [
  [30, 30, 10],
  [40, 30, 10],
  [40, 40, 20],
  [60, 30, 10],
  [60, 60, 20],
] as const

export function buildTrades(): Draft[] {
  const out: Draft[] = []

  // Cutting a board into equal pieces.
  for (const board of [120, 180, 240, 300, 360, 420, 480]) {
    for (const piece of [20, 30, 40, 60]) {
      if (board % piece !== 0) continue
      out.push(
        numeric(
          `cut:${board}:${piece}`,
          `A board is ${board} cm long. How many ${piece} cm pieces can you cut from it?`,
          board / piece,
          [1, -1, 2, piece],
          `${board} ÷ ${piece} = ${board / piece} pieces.`,
        ),
      )
    }
  }

  // Paint coverage.
  for (const area of [20, 30, 40, 50, 60, 72, 90, 100, 120]) {
    for (const coverage of [8, 10, 12]) {
      if (area % coverage !== 0) continue
      out.push(
        numeric(
          `paint:${area}:${coverage}`,
          `One liter of paint covers ${coverage} m². How many liters cover ${area} m²?`,
          area / coverage,
          [1, -1, 2, coverage],
          `${area} ÷ ${coverage} = ${area / coverage} liters.`,
        ),
      )
    }
  }

  // Clips along a run of cable.
  for (const meters of [6, 8, 10, 12, 15, 18, 20]) {
    for (const perMetre of [2, 3, 4]) {
      out.push(
        numeric(
          `clips:${meters}:${perMetre}`,
          `A cable run is ${meters} m long and needs ${perMetre} clips per meter. How many clips?`,
          meters * perMetre,
          [meters, -meters, perMetre, 5],
          `${meters} × ${perMetre} = ${meters * perMetre} clips.`,
        ),
      )
    }
  }

  // Pipe length conversion.
  for (const cm of [150, 200, 250, 300, 450, 600, 750, 900]) {
    out.push(
      numeric(
        `pipe:${cm}`,
        `A pipe is ${cm} cm long. How many meters is that?`,
        cm / 100,
        [1, -1, 10, -0.5],
        `${cm} ÷ 100 = ${cm / 100} m.`,
      ),
    )
  }

  // Tiles for a floor.
  for (const [roomW, roomD, tile] of TILE_SIZES) {
    const count = Math.ceil((roomW * roomD) / (tile / 100))
    out.push(
      numeric(
        `tile:${roomW}:${roomD}:${tile}`,
        `A floor is ${roomW} m by ${roomD} m. Each tile covers ${tile / 100} m². How many tiles are needed?`,
        Math.ceil(count),
        [1, -1, 2, -2],
        `Floor area ${roomW} × ${roomD} = ${roomW * roomD} m²; ÷ ${tile / 100} m² = ${Math.ceil(count)} tiles.`,
      ),
    )
  }

  // Lumber cost.
  for (const boards of [4, 6, 8, 10, 12]) {
    for (const price of [6, 8, 12, 15]) {
      out.push(
        numericUsd(
          `lumber:${boards}:${price}`,
          `You buy ${boards} boards at ${usd(price)} each. What is the total cost?`,
          boards * price,
          [price, -price, 10, boards],
          `${boards} × ${usd(price)} = ${usd(boards * price)}.`,
        ),
      )
    }
  }

  // Labor cost.
  for (const hours of [2, 3, 4, 5, 6, 8]) {
    for (const rate of [25, 35, 45, 60]) {
      out.push(
        numericUsd(
          `labor:${hours}:${rate}`,
          `A repair takes ${hours} hours at ${usd(rate)} an hour. What is the labor cost?`,
          hours * rate,
          [rate, -rate, hours, 25],
          `${hours} × ${usd(rate)} = ${usd(hours * rate)}.`,
        ),
      )
    }
  }

  // Perimeter for trim.
  for (const width of [3, 4, 5, 6, 8]) {
    for (const depth of [2, 3, 4, 5]) {
      out.push(
        numeric(
          `trim:${width}:${depth}`,
          `A room is ${width} m by ${depth} m. How many meters of baseboard trim go around the walls?`,
          2 * (width + depth),
          [width * depth, width + depth, 4, -4],
          `Perimeter = 2 × (${width} + ${depth}) = ${2 * (width + depth)} m.`,
        ),
      )
    }
  }

  const groups: [string, [string, string][], string][] = [
    ['tool', TOOLS, 'This is the tool that does that job.'],
    ['safety', SAFETY, 'This is the safe way to work.'],
    ['fastener', FASTENERS, 'This fastener is designed for that joint.'],
    ['material', MATERIALS, 'This material is chosen for that job.'],
    ['trade', TRADES, 'This is the trade that does that work.'],
    ['maintenance', MAINTENANCE, 'This is the correct maintenance step.'],
    ['estimate', ESTIMATES, 'That is the closest real-world measurement.'],
    ['fraction', FRACTIONS, 'Compare the fractions on a ruler.'],
  ]

  for (const [kind, facts, why] of groups) {
    const pool = facts.map(([, value]) => value)
    for (const [prompt, answer] of facts) {
      out.push(draft(`${kind}:${prompt}`, prompt, answer, pool, why))
    }
  }

  return futureBands('trades', out)
}
