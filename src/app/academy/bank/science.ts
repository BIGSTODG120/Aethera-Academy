// Science: motion, density, force, circuits, energy, weather, earth science,
// cells, body systems, ecosystems and the scientific method.

import { draft, numeric, type Draft } from './core'

const RANGE = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)

type Fact = { prompt: string; answer: string; category: string }

function fromFacts(
  facts: Fact[],
  pools: Record<string, string[]>,
  prefix: string,
  band: Draft['band'] = '3-5',
): Draft[] {
  return facts.map((fact, index) => ({
    ...draft(
      `${prefix}:${index}`,
      fact.prompt,
      fact.answer,
      pools[fact.category] ?? [],
      `The correct answer is ${fact.answer}.`,
    ),
    band,
  }))
}

const PLANETS = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune']
const BODY_SYSTEMS = [
  'Circulatory system',
  'Respiratory system',
  'Digestive system',
  'Nervous system',
  'Skeletal system',
  'Muscular system',
  'Immune system',
  'Endocrine system',
]
const ANIMAL_GROUPS = ['Mammals', 'Birds', 'Reptiles', 'Amphibians', 'Fish', 'Insects', 'Arachnids', 'Mollusks']
const ENERGY_FORMS = ['Kinetic energy', 'Potential energy', 'Thermal energy', 'Chemical energy', 'Electrical energy', 'Light energy', 'Sound energy', 'Nuclear energy']
const MACHINES = ['Lever', 'Pulley', 'Wheel and axle', 'Inclined plane', 'Wedge', 'Screw']
const CLOUDS = ['Cumulus', 'Stratus', 'Cirrus', 'Cumulonimbus', 'Nimbostratus', 'Altocumulus']
const ROCK_TYPES = ['Igneous', 'Sedimentary', 'Metamorphic']
const ORGANS = ['Heart', 'Lungs', 'Stomach', 'Liver', 'Kidneys', 'Brain', 'Small intestine', 'Bladder']
const BIOMES = ['Tundra', 'Desert', 'Grassland', 'Tropical rainforest', 'Temperate forest', 'Taiga', 'Savanna', 'Coral reef']

export function buildScience(): Draft[] {
  const out: Draft[] = []

  // Speed = distance ÷ time.
  for (const distance of [20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 150, 180, 200, 240, 270, 300, 330, 360, 420, 480, 540, 600, 660, 720]) {
    for (const time of [2, 3, 4, 5, 6, 8, 9, 10, 12]) {
      if (distance % time !== 0) continue
      const answer = distance / time
      out.push(
        numeric(
          `spd:${distance}/${time}`,
          `A toy robot travels ${distance} cm in ${time} seconds. What is its average speed?`,
          answer,
          [time, -time, 10, -5],
          `Speed = distance ÷ time = ${distance} ÷ ${time} = ${answer} cm/s.`,
        ),
      )
    }
  }

  // Distance = speed × time.
  for (const speed of [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 70, 80, 90, 100, 110, 120, 140, 150]) {
    for (const time of [2, 3, 4, 5, 6, 7, 8, 10]) {
      out.push(
        numeric(
          `dist:${speed}x${time}`,
          `A train moves at ${speed} km/h for ${time} hours. How far does it travel?`,
          speed * time,
          [speed + time, -speed, 10, time],
          `Distance = speed × time = ${speed} × ${time} = ${speed * time} km.`,
        ),
      )
    }
  }

  // Density = mass ÷ volume.
  for (const mass of [20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 150, 160, 180, 200, 240, 250, 300]) {
    for (const volume of [2, 4, 5, 8, 10, 20, 25, 40]) {
      if (mass % volume !== 0) continue
      const answer = mass / volume
      out.push(
        numeric(
          `den:${mass}/${volume}`,
          `A block has a mass of ${mass} g and a volume of ${volume} cm³. What is its density?`,
          answer,
          [1, -1, volume, 2],
          `Density = mass ÷ volume = ${mass} ÷ ${volume} = ${answer} g/cm³.`,
        ),
      )
    }
  }

  // Force = mass × acceleration.
  for (const mass of [2, 4, 5, 10, 20, 25, 40, 50]) {
    for (const acceleration of [2, 3, 5, 10]) {
      out.push(
        numeric(
          `force:${mass}x${acceleration}`,
          `What net force gives a ${mass} kg cart an acceleration of ${acceleration} m/s²? (F = m × a)`,
          mass * acceleration,
          [mass, -mass, acceleration, 10],
          `F = ${mass} × ${acceleration} = ${mass * acceleration} newtons.`,
        ),
      )
    }
  }

  // Work = force × distance.
  for (const force of [5, 10, 15, 20, 25, 30, 40, 50]) {
    for (const distance of [2, 3, 4, 5, 8]) {
      out.push(
        numeric(
          `work:${force}x${distance}`,
          `How much work is done by a ${force} N force acting in the direction of motion over ${distance} m? (W = F × d)`,
          force * distance,
          [force, -force, distance, 10],
          `Work = ${force} × ${distance} = ${force * distance} joules.`,
        ),
      )
    }
  }

  // Ohm's law.
  for (const current of [1, 2, 3, 4, 5, 6, 8, 10]) {
    for (const resistance of [2, 3, 4, 5, 6, 10]) {
      out.push(
        numeric(
          `ohm:${current}x${resistance}`,
          `What voltage drives ${current} A through ${resistance} Ω? (V = I × R)`,
          current * resistance,
          [current, -current, resistance, 10],
          `V = ${current} × ${resistance} = ${current * resistance} volts.`,
        ),
      )
    }
  }

  // Celsius to Fahrenheit.
  for (const celsius of RANGE(-20, 100)) {
    const scaled = Math.round(((celsius * 9) / 5) * 10) / 10
    const fahrenheit = Math.round((scaled + 32) * 10) / 10
    out.push(
      numeric(
        `c2f:${celsius}`,
        `Convert ${celsius} °C to Fahrenheit. (°F = °C × 9/5 + 32)`,
        fahrenheit,
        [10, -10, 32, 5],
        `${celsius} × 9/5 = ${scaled}, plus 32 = ${fahrenheit} °F.`,
      ),
    )
  }

  // Fahrenheit to Celsius.
  for (const fahrenheit of RANGE(0, 212).filter((value) => value % 5 === 0)) {
    const celsius = Math.round(((fahrenheit - 32) * 5) / 9)
    out.push(
      numeric(
        `f2c:${fahrenheit}`,
        `Convert ${fahrenheit} °F to Celsius, rounded to the nearest whole degree. (°C = (°F − 32) × 5/9)`,
        celsius,
        [10, -10, 32, 5],
        `(${fahrenheit} − 32) = ${fahrenheit - 32}; × 5/9 ≈ ${celsius} °C, rounded to the nearest whole degree.`,
      ),
    )
  }

  // Unit conversions.
  const conversions: [string, string, number, string][] = [
    ['meters', 'centimeters', 100, 'cm'],
    ['kilometers', 'meters', 1000, 'm'],
    ['kilograms', 'grams', 1000, 'g'],
    ['liters', 'milliliters', 1000, 'mL'],
    ['hours', 'minutes', 60, 'min'],
    ['minutes', 'seconds', 60, 's'],
  ]
  for (const [from, to, factor, symbol] of conversions) {
    for (const value of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 24, 25, 28, 30, 32, 35, 36, 40, 42, 45, 48, 50, 55, 60, 65, 70, 75, 80, 90, 100, 120, 150, 200]) {
      out.push(
        numeric(
          `conv:${from}:${value}`,
          `How many ${to} are in ${value} ${from}?`,
          value * factor,
          [factor, -factor, 10, 100],
          `1 ${from.replace(/s$/, '')} = ${factor} ${to}, so ${value} × ${factor} = ${value * factor} ${symbol}.`,
        ),
      )
    }
  }

  // Average of measurements.
  for (const a of [10, 20, 30, 40, 50]) {
    for (const b of [2, 4, 6, 8]) {
      for (const c of [1, 3, 5]) {
        const values = [a, a + b, a + b + c, a + b + c + 2]
        const sum = values.reduce((x, y) => x + y, 0)
        if (sum % 4 !== 0) continue
        const answer = sum / 4
        out.push(
          numeric(
            `avg4:${values.join(',')}`,
            `Four trials measured ${values.join(', ')} mL. What is the average?`,
            answer,
            [1, -1, 2, -2],
            `Sum = ${sum}; ÷ 4 = ${answer} mL.`,
          ),
        )
      }
    }
  }

  // Heart rate.
  for (const bpm of [55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120]) {
    for (const minutes of [2, 3, 4, 5, 6, 10, 12, 15]) {
      out.push(
        numeric(
          `heart:${bpm}x${minutes}`,
          `A heart beats ${bpm} times per minute. How many beats in ${minutes} minutes?`,
          bpm * minutes,
          [bpm, -bpm, 10, minutes],
          `${bpm} × ${minutes} = ${bpm * minutes} beats.`,
        ),
      )
    }
  }

  // Plant growth rate.
  for (const growth of [4, 6, 8, 10, 12, 14, 15, 16, 18, 20, 21, 24, 28, 30, 36]) {
    for (const days of [2, 3, 4, 5, 6, 7, 8, 10, 12]) {
      if (growth % days !== 0) continue
      const answer = growth / days
      out.push(
        numeric(
          `plant:${growth}/${days}`,
          `A seedling grows ${growth} cm in ${days} days. What is its average growth per day?`,
          answer,
          [1, -1, days, 2],
          `${growth} ÷ ${days} = ${answer} cm per day.`,
        ),
      )
    }
  }

  // Mass conversions (kg to lb).
  for (const kg of [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25]) {
    const pounds = Math.round(kg * 2.2 * 10) / 10
    out.push(
      numeric(
        `kg:${kg}`,
        `About how many pounds is ${kg} kg? (1 kg ≈ 2.2 lb)`,
        pounds,
        [1, -1, 5, 2],
        `${kg} × 2.2 = ${pounds} lb.`,
      ),
    )
  }

  // Moon phase cycle.
  for (const cycles of [1, 2, 3, 4, 5, 6, 8]) {
    const days = Math.round(cycles * 29.5 * 10) / 10
    out.push(
      numeric(
        `moon:${cycles}`,
        `One lunar cycle is about 29.5 days. How long is ${cycles} cycle${cycles > 1 ? 's' : ''}?`,
        days,
        [1, -1, 29.5, 5],
        `${cycles} × 29.5 = ${days} days.`,
      ),
    )
  }

  // Population doubling.
  for (const start of [10, 20, 50, 100, 200, 500]) {
    for (const doublings of [2, 3, 4]) {
      const answer = start * 2 ** doublings
      out.push(
        numeric(
          `pop:${start}x${doublings}`,
          `A bacteria colony starts with ${start} cells and doubles ${doublings} times. How many cells are there?`,
          answer,
          [start, -start, 2, 100],
          `Double ${doublings} times: ${start} → ${answer}.`,
        ),
      )
    }
  }

  // Solution concentration.
  for (const solute of [5, 10, 15, 20, 25, 30, 40, 50]) {
    for (const solvent of [100, 200, 250, 500]) {
      if ((solute * 100) % solvent !== 0) continue
      const percent = (solute * 100) / solvent
      out.push(
        numeric(
          `conc:${solute}/${solvent}`,
          `${solute} g of salt is dissolved to make ${solvent} mL of solution. What is the concentration in g per 100 mL?`,
          percent,
          [1, -1, 10, 5],
          `${solute} ÷ ${solvent} × 100 = ${percent} g per 100 mL.`,
        ),
      )
    }
  }

  // ------------------------------------------------------------- fact banks
  out.push(
    ...fromFacts(
      [
        { prompt: 'Which planet is closest to the Sun?', answer: 'Mercury', category: 'planet' },
        { prompt: 'Which planet is the largest in our solar system?', answer: 'Jupiter', category: 'planet' },
        { prompt: 'Which planet is known as the Red Planet?', answer: 'Mars', category: 'planet' },
        { prompt: 'Which planet has the most visible ring system?', answer: 'Saturn', category: 'planet' },
        { prompt: 'Which planet do we live on?', answer: 'Earth', category: 'planet' },
        { prompt: 'Which planet is the hottest?', answer: 'Venus', category: 'planet' },
        { prompt: 'Which planet is farthest from the Sun?', answer: 'Neptune', category: 'planet' },
        { prompt: 'Which planet rotates on its side?', answer: 'Uranus', category: 'planet' },
        { prompt: 'What is the closest star to Earth?', answer: 'The Sun', category: 'planet' },
        { prompt: 'What force keeps planets in orbit?', answer: 'Gravity', category: 'force' },
        { prompt: 'What is the name of our galaxy?', answer: 'The Milky Way', category: 'planet' },
        { prompt: 'What causes the seasons on Earth?', answer: "Earth's tilted axis", category: 'force' },
      ],
      { planet: PLANETS, force: ['Friction', 'Magnetism', 'Gravity', 'Air pressure', 'Inertia'] },
      'space',
    ),
  )

  out.push(
    ...fromFacts(
      [
        { prompt: 'Which body system pumps blood around the body?', answer: 'Circulatory system', category: 'system' },
        { prompt: 'Which body system takes in oxygen?', answer: 'Respiratory system', category: 'system' },
        { prompt: 'Which body system breaks down food?', answer: 'Digestive system', category: 'system' },
        { prompt: 'Which body system sends signals with nerves?', answer: 'Nervous system', category: 'system' },
        { prompt: 'Which body system supports and protects organs?', answer: 'Skeletal system', category: 'system' },
        { prompt: 'Which body system fights infection?', answer: 'Immune system', category: 'system' },
        { prompt: 'Which body system moves bones?', answer: 'Muscular system', category: 'system' },
        { prompt: 'Which body system releases hormones?', answer: 'Endocrine system', category: 'system' },
        { prompt: 'Which organ pumps blood?', answer: 'Heart', category: 'organ' },
        { prompt: 'Which organ filters waste from blood?', answer: 'Kidneys', category: 'organ' },
        { prompt: 'Which organ controls the body?', answer: 'Brain', category: 'organ' },
        { prompt: 'Where does most nutrient absorption happen?', answer: 'Small intestine', category: 'organ' },
        { prompt: 'Which organ produces bile?', answer: 'Liver', category: 'organ' },
        { prompt: 'Which organs exchange oxygen for carbon dioxide?', answer: 'Lungs', category: 'organ' },
      ],
      { system: BODY_SYSTEMS, organ: ORGANS },
      'body',
    ),
  )

  out.push(
    ...fromFacts(
      [
        { prompt: 'Which animal group has feathers?', answer: 'Birds', category: 'animal' },
        { prompt: 'Which animal group feeds milk to its young?', answer: 'Mammals', category: 'animal' },
        { prompt: 'Which animal group includes snakes, lizards and crocodiles?', answer: 'Reptiles', category: 'animal' },
        { prompt: 'Which animal group includes frogs, toads and salamanders?', answer: 'Amphibians', category: 'animal' },
        { prompt: 'Which animal group includes salmon, tuna and goldfish?', answer: 'Fish', category: 'animal' },
        { prompt: 'Which animal group has six legs?', answer: 'Insects', category: 'animal' },
        { prompt: 'Which animal group has eight legs?', answer: 'Arachnids', category: 'animal' },
        { prompt: 'Which animal group has a soft body and often a shell?', answer: 'Mollusks', category: 'animal' },
        { prompt: 'What process do plants use to make food from sunlight?', answer: 'Photosynthesis', category: 'process' },
        { prompt: 'What gas do plants release during photosynthesis?', answer: 'Oxygen', category: 'gas' },
        { prompt: 'What gas do animals breathe out?', answer: 'Carbon dioxide', category: 'gas' },
        { prompt: 'What part of a plant absorbs water from the soil?', answer: 'Roots', category: 'plant' },
        { prompt: 'What part of a plant carries water to the leaves?', answer: 'Stem', category: 'plant' },
        { prompt: 'In a flowering plant, which part develops seeds?', answer: 'Flower', category: 'plant' },
        { prompt: 'What is the green pigment in leaves called?', answer: 'Chlorophyll', category: 'plant' },
      ],
      {
        animal: ANIMAL_GROUPS,
        process: ['Respiration', 'Photosynthesis', 'Digestion', 'Evaporation'],
        gas: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'],
        plant: ['Roots', 'Stem', 'Leaves', 'Flower', 'Seed'],
      },
      'life',
    ),
  )

  out.push(
    ...fromFacts(
      [
        { prompt: 'What are the three common states of matter taught in this lesson?', answer: 'Solid, liquid, gas', category: 'matter' },
        { prompt: 'What happens to water when it freezes?', answer: 'It becomes a solid', category: 'matter' },
        { prompt: 'What is it called when a liquid turns into a gas?', answer: 'Evaporation', category: 'matter' },
        { prompt: 'What is it called when a gas turns into a liquid?', answer: 'Condensation', category: 'matter' },
        { prompt: 'What is the chemical formula for water?', answer: 'H₂O', category: 'symbol' },
        { prompt: 'What is the chemical symbol for oxygen?', answer: 'O', category: 'symbol' },
        { prompt: 'What is the chemical formula for carbon dioxide?', answer: 'CO₂', category: 'symbol' },
        { prompt: 'What is the chemical symbol for gold?', answer: 'Au', category: 'symbol' },
        { prompt: 'What is the chemical symbol for iron?', answer: 'Fe', category: 'symbol' },
        { prompt: 'What is the chemical symbol for sodium?', answer: 'Na', category: 'symbol' },
        { prompt: 'What is the smallest unit of an element?', answer: 'Atom', category: 'matter' },
        { prompt: 'What is a mixture of two or more metals called?', answer: 'Alloy', category: 'matter' },
      ],
      {
        matter: ['Solid, liquid, gas', 'Solid, plasma, gas', 'Liquid, gas, energy', 'Solid, liquid, electricity'],
        symbol: ['H₂O', 'O', 'CO₂', 'Au', 'Fe', 'Na', 'C', 'N', 'Ag', 'Cu'],
      },
      'chem',
    ),
  )

  out.push(
    ...fromFacts(
      [
        { prompt: 'What energy does a moving object have?', answer: 'Kinetic energy', category: 'energy' },
        { prompt: 'What energy is stored in an object held high?', answer: 'Potential energy', category: 'energy' },
        { prompt: 'What energy travels as waves we can see?', answer: 'Light energy', category: 'energy' },
        { prompt: 'What energy is stored in food and batteries?', answer: 'Chemical energy', category: 'energy' },
        { prompt: 'What energy flows through wires?', answer: 'Electrical energy', category: 'energy' },
        { prompt: 'What energy comes from vibrating air?', answer: 'Sound energy', category: 'energy' },
        { prompt: 'Which energy is associated with microscopic particle motion and interactions?', answer: 'Thermal energy', category: 'energy' },
        { prompt: 'What energy is released by splitting atoms?', answer: 'Nuclear energy', category: 'energy' },
        { prompt: 'Which simple machine is a ramp?', answer: 'Inclined plane', category: 'machine' },
        { prompt: 'Which simple machine uses a rope over a wheel?', answer: 'Pulley', category: 'machine' },
        { prompt: 'Which simple machine is a seesaw?', answer: 'Lever', category: 'machine' },
        { prompt: 'Which simple machine has a spiral thread and can fasten wood together?', answer: 'Screw', category: 'machine' },
      ],
      { energy: ENERGY_FORMS, machine: MACHINES },
      'phys',
    ),
  )

  out.push(
    ...fromFacts(
      [
        { prompt: 'What cloud is tall, dark and brings thunderstorms?', answer: 'Cumulonimbus', category: 'cloud' },
        { prompt: 'What cloud is thin, wispy and high in the sky?', answer: 'Cirrus', category: 'cloud' },
        { prompt: 'What cloud is flat and gray and covers the sky?', answer: 'Stratus', category: 'cloud' },
        { prompt: 'What cloud looks like a fluffy cotton ball?', answer: 'Cumulus', category: 'cloud' },
        { prompt: 'What is the water cycle step where water vapor becomes droplets?', answer: 'Condensation', category: 'cycle' },
        { prompt: 'What is the water cycle step where the sun heats water into vapor?', answer: 'Evaporation', category: 'cycle' },
        { prompt: 'What is rain, snow or hail called?', answer: 'Precipitation', category: 'cycle' },
        { prompt: 'What instrument measures temperature?', answer: 'Thermometer', category: 'tool' },
        { prompt: 'What instrument measures wind speed?', answer: 'Anemometer', category: 'tool' },
        { prompt: 'What instrument measures air pressure?', answer: 'Barometer', category: 'tool' },
        { prompt: 'What instrument measures rainfall?', answer: 'Rain gauge', category: 'tool' },
        { prompt: 'What is molten rock below the surface called?', answer: 'Magma', category: 'rock' },
        { prompt: 'What is molten rock above the surface called?', answer: 'Lava', category: 'rock' },
        { prompt: 'Which rock type forms from cooled lava?', answer: 'Igneous', category: 'rock' },
        { prompt: 'Which rock type forms in layers of sand and mud?', answer: 'Sedimentary', category: 'rock' },
        { prompt: 'Which rock type forms under heat and pressure?', answer: 'Metamorphic', category: 'rock' },
        { prompt: 'What is the outer layer of Earth called?', answer: 'Crust', category: 'earth' },
        { prompt: 'What is the largest ocean on Earth?', answer: 'Pacific Ocean', category: 'earth' },
        { prompt: 'What is the largest desert on Earth?', answer: 'Antarctic Desert', category: 'earth' },
        { prompt: 'What is a large area of flat land called?', answer: 'Plain', category: 'land' },
        { prompt: 'What is a very dry biome called?', answer: 'Desert', category: 'biome' },
        { prompt: 'Which biome is frozen most of the year?', answer: 'Tundra', category: 'biome' },
        { prompt: 'Which biome is warm, wet and has the most species?', answer: 'Tropical rainforest', category: 'biome' },
      ],
      {
        cloud: CLOUDS,
        cycle: ['Evaporation', 'Condensation', 'Precipitation', 'Collection'],
        tool: ['Thermometer', 'Anemometer', 'Barometer', 'Rain gauge', 'Hygrometer'],
        rock: ROCK_TYPES,
        earth: ['Crust', 'Mantle', 'Outer core', 'Inner core'],
        land: ['Plain', 'Plateau', 'Valley', 'Delta', 'Peninsula'],
        biome: BIOMES,
      },
      'earth',
    ),
  )

  out.push(
    ...fromFacts(
      [
        { prompt: 'Which step turns an observation into something you can investigate?', answer: 'Ask a question', category: 'method' },
        { prompt: 'What is a testable explanation for an observation called?', answer: 'Hypothesis', category: 'method' },
        { prompt: 'What do you change on purpose in an experiment?', answer: 'Independent variable', category: 'method' },
        { prompt: 'What do you measure in an experiment?', answer: 'Dependent variable', category: 'method' },
        { prompt: 'What stays the same in an experiment?', answer: 'Control variable', category: 'method' },
        { prompt: 'What is the basic unit of life?', answer: 'Cell', category: 'cell' },
        { prompt: 'What part of the cell controls what enters and leaves?', answer: 'Cell membrane', category: 'cell' },
        { prompt: 'Which organelle holds most of the DNA in a plant or animal cell?', answer: 'Nucleus', category: 'cell' },
        { prompt: 'Which cell type has a nucleus?', answer: 'Eukaryotic', category: 'cell' },
        { prompt: 'What tool do scientists use to see cells?', answer: 'Microscope', category: 'tool2' },
        { prompt: 'What is the passing of traits from parents to offspring called?', answer: 'Heredity', category: 'gene' },
        { prompt: 'What carries genetic information?', answer: 'DNA', category: 'gene' },
        { prompt: 'What is an inherited feature that helps survival or reproduction in an environment called?', answer: 'Adaptation', category: 'eco' },
        { prompt: 'What is a living thing called?', answer: 'Organism', category: 'eco' },
        { prompt: 'What is the role of a plant in a food chain?', answer: 'Producer', category: 'eco' },
        { prompt: 'What is an animal that eats only plants called?', answer: 'Herbivore', category: 'eco' },
        { prompt: 'What is an animal that eats only meat called?', answer: 'Carnivore', category: 'eco' },
        { prompt: 'What is an animal that eats both plants and meat called?', answer: 'Omnivore', category: 'eco' },
      ],
      {
        method: ['Ask a question', 'Form a hypothesis', 'Run an experiment', 'Analyze data', 'Draw a conclusion'],
        cell: ['Cell membrane', 'Nucleus', 'Cytoplasm', 'Mitochondria', 'Cell wall'],
        tool2: ['Microscope', 'Telescope', 'Barometer', 'Thermometer'],
        gene: ['Heredity', 'DNA', 'Mutation', 'Evolution', 'Gene'],
        eco: ['Adaptation', 'Organism', 'Producer', 'Consumer', 'Herbivore', 'Carnivore', 'Omnivore'],
      },
      'sci',
    ),
  )

  // Unit-matching drills.
  const unitFacts: [string, string, string][] = [
    ['Which unit measures mass?', 'Kilogram', 'mass'],
    ['Which unit measures length?', 'Meter', 'length'],
    ['Which unit measures time?', 'Second', 'time'],
    ['Which unit measures temperature?', 'Kelvin', 'temp'],
    ['Which unit measures electric current?', 'Ampere', 'current'],
    ['Which unit measures force?', 'Newton', 'force'],
    ['Which unit measures energy?', 'Joule', 'energy'],
    ['Which unit measures power?', 'Watt', 'power'],
    ['Which unit measures volume?', 'Liter', 'volume'],
    ['Which unit measures frequency?', 'Hertz', 'freq'],
  ]
  const unitPools: Record<string, string[]> = {
    mass: ['Kilogram', 'Meter', 'Second', 'Kelvin', 'Newton'],
    length: ['Meter', 'Kilogram', 'Liter', 'Joule', 'Ampere'],
    time: ['Second', 'Meter', 'Kilogram', 'Watt', 'Hertz'],
    temp: ['Kelvin', 'Joule', 'Newton', 'Liter', 'Ampere'],
    current: ['Ampere', 'Watt', 'Newton', 'Kelvin', 'Hertz'],
    force: ['Newton', 'Joule', 'Watt', 'Ampere', 'Meter'],
    energy: ['Joule', 'Newton', 'Watt', 'Kelvin', 'Liter'],
    power: ['Watt', 'Joule', 'Newton', 'Ampere', 'Hertz'],
    volume: ['Liter', 'Kilogram', 'Meter', 'Second', 'Joule'],
    freq: ['Hertz', 'Watt', 'Joule', 'Newton', 'Kelvin'],
  }
  out.push(...fromFacts(unitFacts.map(([prompt, answer, category]) => ({ prompt, answer, category })), unitPools, 'unit', '6-8'))

  // Momentum, power, pressure and acceleration.
  for (const mass of [2, 4, 5, 8, 10, 12, 20, 25]) {
    for (const velocity of [2, 3, 4, 5, 6, 8, 10, 12]) {
      out.push(
        numeric(
          `mom:${mass}x${velocity}`,
          `What is the momentum of a ${mass} kg ball moving at ${velocity} m/s? (p = m × v)`,
          mass * velocity,
          [mass, -mass, velocity, 10],
          `p = ${mass} × ${velocity} = ${mass * velocity} kg·m/s.`,
        ),
      )
    }
  }

  for (const work of [20, 30, 40, 50, 60, 80, 100, 120]) {
    for (const time of [2, 3, 4, 5, 6, 8, 10, 12]) {
      if (work % time !== 0) continue
      out.push(
        numeric(
          `power:${work}/${time}`,
          `${work} joules of work are done in ${time} seconds. What is the power? (P = W ÷ t)`,
          work / time,
          [1, -1, time, 10],
          `P = ${work} ÷ ${time} = ${work / time} watts.`,
        ),
      )
    }
  }

  for (const force of [20, 30, 40, 50, 60, 80, 100, 120]) {
    for (const area of [2, 3, 4, 5, 6, 8, 10, 12]) {
      out.push(
        numeric(
          `press:${force}/${area}`,
          `A force of ${force} N acts on an area of ${area} m². What is the pressure, rounded to the nearest hundredth? (P = F ÷ A)`,
          Math.round((force / area) * 100) / 100,
          [1, -1, area, 10],
          `P = ${force} ÷ ${area} = ${Math.round((force / area) * 100) / 100} pascals.`,
        ),
      )
    }
  }

  for (const change of [6, 9, 12, 15, 20, 24, 30, 36]) {
    for (const time of [2, 3, 4, 5, 6, 8, 10, 12]) {
      if (change % time !== 0) continue
      out.push(
        numeric(
          `acc:${change}/${time}`,
          `Moving in a straight line, a cart’s speed rises by ${change} m/s in ${time} seconds. What is its acceleration?`,
          change / time,
          [1, -1, time, 5],
          `Acceleration = ${change} ÷ ${time} = ${change / time} m/s².`,
        ),
      )
    }
  }

  // Wave speed and travel time.
  for (const frequency of [2, 3, 4, 5, 6, 8, 10, 12]) {
    for (const wavelength of [2, 3, 4, 5, 6, 8, 10, 12]) {
      out.push(
        numeric(
          `wave:${frequency}x${wavelength}`,
          `A wave has a frequency of ${frequency} Hz and a wavelength of ${wavelength} m. What is its speed? (v = f × λ)`,
          frequency * wavelength,
          [frequency, -frequency, wavelength, 10],
          `v = ${frequency} × ${wavelength} = ${frequency * wavelength} m/s.`,
        ),
      )
    }
  }

  for (const speed of [10, 20, 30, 40, 50, 60, 80, 100]) {
    for (const distance of [20, 40, 60, 90, 120, 150, 200, 240]) {
      if (distance % speed !== 0) continue
      out.push(
        numeric(
          `time:${distance}/${speed}`,
          `How long does it take to travel ${distance} km at ${speed} km/h?`,
          distance / speed,
          [1, -1, speed, 10],
          `Time = distance ÷ speed = ${distance} ÷ ${speed} = ${distance / speed} hours.`,
        ),
      )
    }
  }

  for (const servings of [2, 3, 4, 5, 6, 8]) {
    for (const calories of [80, 120, 150, 200, 250, 300]) {
      out.push(
        numeric(
          `cal:${servings}x${calories}`,
          `One serving has ${calories} calories. How many calories are in ${servings} servings?`,
          servings * calories,
          [calories, -calories, 10, servings],
          `${calories} × ${servings} = ${servings * calories} calories.`,
        ),
      )
    }
  }

  // Temperature change.
  for (const start of [-10, 0, 5, 10, 15, 20, 25, 30]) {
    for (const end of [35, 40, 45, 50, 60, 70, 80, 90, 100]) {
      out.push(
        numeric(
          `tempdiff:${start}:${end}`,
          `A sample warms from ${start} °C to ${end} °C. How many degrees did it rise?`,
          end - start,
          [10, -10, 5, -5],
          `${end} − (${start}) = ${end - start} °C.`,
        ),
      )
    }
  }

  // Volume by displacement.
  for (const before of [20, 30, 40, 50, 60, 80]) {
    for (const after of [55, 65, 75, 85, 95, 110]) {
      if (after <= before) continue
      out.push(
        numeric(
          `disp:${before}:${after}`,
          `A graduated cylinder reads ${before} mL. After a stone is added it reads ${after} mL. What is the stone's volume?`,
          after - before,
          [5, -5, before, 10],
          `${after} − ${before} = ${after - before} mL.`,
        ),
      )
    }
  }

  // Average speed over two legs.
  for (const legA of [10, 20, 30, 40, 50, 60]) {
    for (const legB of [10, 20, 30, 40, 50, 60]) {
      if (legA === legB) continue
      const answer = Math.round(((legA + legB) / 2) * 100) / 100
      out.push(
        numeric(
          `avgspeed:${legA}:${legB}`,
          `A bus travels ${legA} km/h for part of a trip and ${legB} km/h for the rest, each for the same time. What is the average speed?`,
          answer,
          [10, -10, 5, -5],
          `Average speed = (${legA} + ${legB}) ÷ 2 = ${answer} km/h.`,
        ),
      )
    }
  }

  // Circumference using 3.14.
  for (const radius of [1, 2, 3, 4, 5, 6, 8, 10]) {
    const answer = Math.round(2 * 3.14 * radius * 100) / 100
    out.push(
      numeric(
        `circ:${radius}`,
        `What is the circumference of a circle with radius ${radius} cm? (use π = 3.14)`,
        answer,
        [3.14, -3.14, radius, 2],
        `C = 2 × 3.14 × ${radius} = ${answer} cm.`,
      ),
    )
  }

  // Explicit content floors replace ranking a simple fact into high school.
  return out.map((row) => {
    const family = row.key.split(':')[0]
    const senior = ['ohm', 'mom'].includes(family)
    const middle = ['spd', 'dist', 'den', 'force', 'work', 'c2f', 'f2c', 'avg4', 'plant', 'pop', 'conc', 'power', 'press', 'acc', 'wave', 'time', 'avgspeed', 'chem', 'sci', 'unit'].includes(family) || /Nuclear energy/.test(row.answer)
    return { ...row, band: senior ? '9-12' as const : middle ? '6-8' as const : row.band ?? '3-5' as const }
  })
}
