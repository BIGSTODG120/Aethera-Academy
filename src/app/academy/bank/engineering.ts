import { futureBands } from './future-bands'
// Engineering & making: gears, levers, circuits, measurement, materials and the
// design loop that turns an idea into a tested build.

import { draft, numeric, type Draft } from './core'

const MACHINES = ['Lever', 'Pulley', 'Wedge', 'Screw', 'Inclined plane', 'Wheel and axle']

const MACHINE_EXAMPLES: [string, string][] = [
  ['a seesaw', 'Lever'],
  ['a crowbar', 'Lever'],
  ['the pivoting handles of scissors', 'Lever'],
  ['the lifting arms of a wheelbarrow', 'Lever'],
  ['a bottle opener', 'Lever'],
  ["a flagpole's rope-and-wheel system", 'Pulley'],
  ["a crane's rope-and-wheel lifting system", 'Pulley'],
  ['the cord-and-pulley system in window blinds', 'Pulley'],
  ['a grooved wheel with a rope running over it', 'Pulley'],
  ['an axe', 'Wedge'],
  ['a knife', 'Wedge'],
  ['a chisel', 'Wedge'],
  ['a nail tip', 'Wedge'],
  ['a screw-on jar lid', 'Screw'],
  ['a bolt', 'Screw'],
  ['a screw-on bottle cap', 'Screw'],
  ['a threaded wood screw', 'Screw'],
  ['a playground slide', 'Inclined plane'],
  ['a wheelchair ramp', 'Inclined plane'],
  ['a loading ramp', 'Inclined plane'],
  ['a doorknob', 'Wheel and axle'],
  ['a steering wheel', 'Wheel and axle'],
  ['a bicycle wheel', 'Wheel and axle'],
  ['a screwdriver handle', 'Wheel and axle'],
]

const MATERIALS = ['Glass', 'Steel', 'Wood', 'Copper', 'Rubber', 'Ceramic', 'Aluminum', 'Nylon', 'Foam', 'Graphite']

const MATERIAL_USES: [string, string][] = [
  ['a window pane', 'Glass'],
  ['bridge cables', 'Steel'],
  ['a house frame', 'Wood'],
  ['electrical wire', 'Copper'],
  ['a bicycle tire', 'Rubber'],
  ['a coffee mug', 'Ceramic'],
  ['a drink can', 'Aluminum'],
  ['a climbing rope', 'Nylon'],
  ['a cushion', 'Foam'],
  ['a pencil lead', 'Graphite'],
  ['a camera lens', 'Glass'],
  ['a hammer head', 'Steel'],
]

const BRIDGES: [string, string][] = [
  ['Which bridge type carries the load with a curved shape that pushes outward into the banks?', 'Arch bridge'],
  ['Which bridge type hangs its deck from cables strung between towers?', 'Suspension bridge'],
  ['Which bridge type uses a framework of triangles?', 'Truss bridge'],
  ['Which bridge type is the simplest: a deck resting on piers?', 'Beam bridge'],
  ['Which bridge type has cables running straight from towers to the deck?', 'Cable-stayed bridge'],
  ['Which three-sided shape is commonly used to brace a bridge frame?', 'Triangle'],
]

const BLUEPRINTS: [string, string][] = [
  ['On a floor plan, what does a gap in a wall with a quarter-circle arc show?', 'A door swing'],
  ['On a floor plan, what does a thin double line inside a wall show?', 'A window'],
  ['On a floor plan, what do parallel lines with an arrow at each end show?', 'A dimension'],
  ['On an electrical plan, what does a circle with two short lines show?', 'An outlet'],
  ['On a plan, what does a rectangle with a small circle inside often show?', 'A sink'],
  ['On a plan, what do a series of short parallel lines show?', 'Stairs'],
]

const TOOL_SAFETY: [string, string][] = [
  ['What should you wear when drilling or sawing?', 'Safety glasses'],
  ['Where should your hands stay when using a saw?', 'Behind the blade, never in its path'],
  ['What should you do before changing a drill bit?', 'Disconnect the cord or remove the battery'],
  ['How should a sharp knife be passed to someone?', 'Handle first, blade down'],
  ['What should you check before using a glue gun?', 'That the cord is not damaged'],
  ['What should you do with a tool that sparks or smells hot?', 'Stop and tell an adult'],
  ['Why clamp your work before cutting?', 'So it cannot slip'],
  ['What belongs on the floor of a workshop?', 'Nothing — keep it clear'],
]

const DESIGN_STEPS: [string, string][] = [
  ['What is the first step of the engineering design loop?', 'Ask what problem needs solving'],
  ['After asking, what do engineers do next?', 'Imagine possible solutions'],
  ['What comes after imagining ideas?', 'Plan and draw the best one'],
  ['What do you do after planning?', 'Create a prototype'],
  ['What do you do with a prototype?', 'Test it against the requirements'],
  ['What comes after testing reveals a weakness?', 'Improve the design and test again'],
]

const STRUCTURE_FACTS: [string, string][] = [
  ['Why do bridges use triangles?', 'A triangle cannot change shape without bending a side'],
  ['Why are wide bases used on towers?', 'They spread the load and resist tipping'],
  ['What does cross-bracing stop?', 'A frame from racking sideways'],
  ['What is a prototype?', 'A first build used to test an idea'],
  ['What does a factor of safety mean?', 'The ratio of load capacity to the design load'],
  ['Which joint uses a metal angle to reinforce two pieces at a corner?', 'A bracket with screws on both faces'],
]

const GEAR_DIRECTION: [string, string][] = [
  ['Two external gears mesh together. If one turns clockwise, what does the other do?', 'Turn counterclockwise'],
  ['Three gears in a row: the first turns clockwise. What does the third do?', 'Turn clockwise'],
  ['What does a larger driven gear do to speed?', 'Slows it down and increases turning force'],
]

const CAPACITY = [
  [400, 25],
  [600, 50],
  [800, 40],
  [900, 30],
  [1200, 60],
  [1500, 50],
  [2000, 40],
] as const

export function buildEngineering(): Draft[] {
  const out: Draft[] = []

  // Gear trains: driven turns = driver teeth × driver turns ÷ driven teeth.
  for (const a of [8, 10, 12, 15, 16, 20, 24, 30]) {
    for (const b of [8, 10, 12, 15, 16, 20, 24, 30, 36, 40]) {
      if (a === b) continue
      for (let turns = 1; turns <= 12; turns += 1) {
        if ((a * turns) % b !== 0) continue
        const outTurns = (a * turns) / b
        out.push(
          numeric(
            `gear:${a}:${b}:${turns}`,
            `Gear A has ${a} teeth and turns ${turns} times. It drives gear B, which has ${b} teeth. How many times does gear B turn?`,
            outTurns,
            [1, -1, 2, -2],
            `Gear B turns ${a} × ${turns} ÷ ${b} = ${outTurns} times. A bigger gear turns fewer times.`,
          ),
        )
      }
    }
  }

  // Levers: mechanical advantage = load ÷ effort.
  for (const load of [200, 300, 400, 500, 600, 800, 1000]) {
    for (const effort of [50, 100, 150, 200]) {
      if (load % effort !== 0 || load / effort < 2) continue
      out.push(
        numeric(
          `lever:${load}:${effort}`,
          `A lever lifts a ${load} N load with ${effort} N of effort. What is the mechanical advantage?`,
          load / effort,
          [1, -1, 2, -2],
          `Mechanical advantage = ${load} ÷ ${effort} = ${load / effort}.`,
        ),
      )
    }
  }

  // Ramps.
  for (const rise of [1, 2, 3, 4]) {
    for (const length of [4, 6, 8, 9, 10, 12]) {
      if (length <= rise || length % rise !== 0) continue
      out.push(
        numeric(
          `ramp:${length}:${rise}`,
          `A ramp is ${length} m long and lifts a cart ${rise} m high. Ignoring friction, what is its ideal mechanical advantage?`,
          length / rise,
          [1, -1, 2, -2],
          `Mechanical advantage = ${length} ÷ ${rise} = ${length / rise}.`,
        ),
      )
    }
  }

  // Pulleys: effort = load ÷ supporting ropes.
  for (const ropes of [2, 3, 4, 5]) {
    for (const load of [200, 300, 400, 500, 600, 800]) {
      if (load % ropes !== 0) continue
      out.push(
        numeric(
          `pulley:${ropes}:${load}`,
          `An ideal pulley system has ${ropes} rope segments supporting a ${load} N load. Ignoring friction and pulley weight, how much effort is needed?`,
          load / ropes,
          [ropes, -ropes, 50, -50],
          `Effort = ${load} ÷ ${ropes} = ${load / ropes} N.`,
        ),
      )
    }
  }

  // Series resistance.
  for (const r1 of [5, 10, 15, 20, 25, 30, 40, 50]) {
    for (const r2 of [5, 10, 15, 20, 25, 30, 40, 50]) {
      if (r1 >= r2) continue
      out.push(
        numeric(
          `series:${r1}:${r2}`,
          `Two resistors of ${r1} Ω and ${r2} Ω are wired in series. What is the total resistance?`,
          r1 + r2,
          [r1, r2, -r1, 10],
          `In series, resistances add: ${r1} + ${r2} = ${r1 + r2} Ω.`,
        ),
      )
    }
  }

  // Metric conversions.
  for (const value of [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20]) {
    out.push(
      numeric(
        `cm-mm:${value}`,
        `A bolt is ${value} cm long. How many millimeters is that?`,
        value * 10,
        [value, -value, 100, -100],
        `1 cm = 10 mm, so ${value} × 10 = ${value * 10} mm.`,
      ),
    )
    out.push(
      numeric(
        `m-cm:${value}`,
        `A plank is ${value} m long. How many centimeters is that?`,
        value * 100,
        [value * 10, -value * 10, 10, -10],
        `1 m = 100 cm, so ${value} × 100 = ${value * 100} cm.`,
      ),
    )
  }
  for (const value of [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25]) {
    out.push(
      numeric(
        `km-m:${value}`,
        `A trail is ${value} km long. How many meters is that?`,
        value * 1000,
        [value * 100, -value * 100, 100, -100],
        `1 km = 1000 m, so ${value} × 1000 = ${value * 1000} m.`,
      ),
    )
  }
  for (const value of [10, 20, 30, 45, 60, 75, 90, 120, 150, 250]) {
    out.push(
      numeric(
        `mm-cm:${value}`,
        `A screw is ${value} mm long. How many centimeters is that?`,
        value / 10,
        [value, -value, 10, -10],
        `10 mm = 1 cm, so ${value} ÷ 10 = ${value / 10} cm.`,
      ),
    )
  }

  // Scale drawings.
  for (const scale of [2, 3, 4, 5, 10]) {
    for (const length of [3, 4, 5, 6, 7, 8]) {
      out.push(
        numeric(
          `scale:${scale}:${length}`,
          `On a plan, 1 cm stands for ${scale} m. A wall measures ${length} cm on the plan. How long is the real wall in meters?`,
          scale * length,
          [scale, length, -scale, 10],
          `${length} × ${scale} = ${scale * length} m.`,
        ),
      )
    }
  }

  // Areas.
  for (const width of [3, 4, 5, 6, 7, 8, 9, 10, 12]) {
    for (const depth of [2, 3, 4, 5, 6]) {
      out.push(
        numeric(
          `area:${width}:${depth}`,
          `A robot needs a rectangular deck ${width} m by ${depth} m. What is its area in square meters?`,
          width * depth,
          [2 * (width + depth), width + depth, -width, 10],
          `Area = ${width} × ${depth} = ${width * depth} m².`,
        ),
      )
    }
  }

  // Fencing.
  for (const width of [4, 5, 6, 8, 10, 12]) {
    for (const depth of [3, 4, 5, 6, 7]) {
      out.push(
        numeric(
          `fence:${width}:${depth}`,
          `A garden is ${width} m by ${depth} m. How many meters of fence go around the edge?`,
          2 * (width + depth),
          [width * depth, width + depth, 4, -4],
          `Perimeter = 2 × (${width} + ${depth}) = ${2 * (width + depth)} m.`,
        ),
      )
    }
  }

  // Robot loops.
  for (const stepLength of [2, 3, 4, 5, 6, 8, 10]) {
    for (const repeats of [2, 3, 4, 5, 6, 8, 9]) {
      out.push(
        numeric(
          `loop:${stepLength}:${repeats}`,
          `A robot repeats "move forward ${stepLength} cm" ${repeats} times. How far does it travel?`,
          stepLength * repeats,
          [stepLength, -stepLength, repeats, 10],
          `${repeats} × ${stepLength} = ${stepLength * repeats} cm.`,
        ),
      )
    }
  }
  for (const turn of [45, 60, 90]) {
    for (const times of [2, 3, 4]) {
      out.push(
        numeric(
          `turn:${turn}:${times}`,
          `A robot turns ${turn}° and repeats that ${times} times. How many degrees has it turned in total?`,
          turn * times,
          [turn, -turn, 90, -90],
          `${turn} × ${times} = ${turn * times}°.`,
        ),
      )
    }
  }

  // Load capacity.
  for (const [capacity, box] of CAPACITY) {
    out.push(
      numeric(
        `load:${capacity}:${box}`,
        `A shelf is rated for ${capacity} kg. Each crate weighs ${box} kg. How many crates can it hold?`,
        capacity / box,
        [1, -1, 2, -2],
        `${capacity} ÷ ${box} = ${capacity / box} crates.`,
      ),
    )
  }

  // Simple machines.
  for (const [object, machine] of MACHINE_EXAMPLES) {
    out.push(draft(`machine:${object}`, `${object.charAt(0).toUpperCase()}${object.slice(1)} is an example of which simple machine?`, machine, MACHINES, `A ${machine.toLowerCase()} changes the direction or size of a force.`))
  }

  // Materials.
  for (const [use, material] of MATERIAL_USES) {
    out.push(
      draft(
        `material:${use}`,
        `Which material is the best choice for ${use}?`,
        material,
        MATERIALS,
        `${material} is chosen for ${use} because it has the right strength, weight or conductivity.`,
      ),
    )
  }

  // Bridges, blueprints, tools, design loop, structures, gears direction.
  const groups: [string, [string, string][]][] = [
    ['bridge', BRIDGES],
    ['blueprint', BLUEPRINTS],
    ['tool', TOOL_SAFETY],
    ['design', DESIGN_STEPS],
    ['structure', STRUCTURE_FACTS],
    ['gears', GEAR_DIRECTION],
  ]

  for (const [kind, facts] of groups) {
    const pool = facts.map(([, value]) => value)
    for (const [prompt, answer] of facts) {
      out.push(draft(`${kind}:${prompt}`, prompt, answer, pool, `${answer} is the engineering answer here.`))
    }
  }

  return futureBands('engineering', out)
}
