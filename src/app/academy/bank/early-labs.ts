// Real K-2 content for the labs that open in kindergarten.
//
// The other generators are written for grades 3-12; their easiest quartile is
// still middle-school work. These sets are hand-banded and deliberately small:
// short prompts, concrete nouns, no formulas, no grouped arithmetic. Money is
// the only set that uses numbers, and it stays at or below 25 cents.

import { draft, type Draft } from './core'

type Row = { ask: string; answer: string; pool?: string[] }

function make(
  key: string,
  prompt: (ask: string) => string,
  rows: Row[],
  pool: string[],
  explain: (row: Row) => string,
): Draft[] {
  return rows.map((row, index) => ({
    ...draft(`${key}:${index}`, prompt(row.ask), row.answer, row.pool ?? pool, explain(row)),
    band: 'K-2' as const,
  }))
}

const SOUNDS = ['Moo', 'Woof', 'Meow', 'Quack', 'Baa', 'Oink', 'Neigh', 'Tweet', 'Roar', 'Ribbit']

export function earlyScience(): Draft[] {
  return [
    ...make(
      'k2-animal-sound',
      (animal) => `What sound does ${animal} make?`,
      [
        { ask: 'a cow', answer: 'Moo' },
        { ask: 'a dog', answer: 'Woof' },
        { ask: 'a cat', answer: 'Meow' },
        { ask: 'a duck', answer: 'Quack' },
        { ask: 'a sheep', answer: 'Baa' },
        { ask: 'a pig', answer: 'Oink' },
        { ask: 'a horse', answer: 'Neigh' },
        { ask: 'a bird', answer: 'Tweet' },
        { ask: 'a lion', answer: 'Roar' },
        { ask: 'a frog', answer: 'Ribbit' },
      ],
      SOUNDS,
      (row) => `${row.answer} is the sound ${row.ask} makes.`,
    ),
    ...make(
      'k2-animal-home',
      (animal) => `Where does ${animal} live?`,
      [
        { ask: 'a fish', answer: 'In water' },
        { ask: 'a bird', answer: 'In a nest' },
        { ask: 'a bee', answer: 'In a hive' },
        { ask: 'a spider', answer: 'In a web' },
        { ask: 'a cow', answer: 'In a barn' },
        { ask: 'a bear', answer: 'In a cave' },
        { ask: 'a rabbit', answer: 'In a burrow' },
        { ask: 'a dog', answer: 'In a doghouse' },
      ],
      ['In water', 'In a nest', 'In a hive', 'In a web', 'In a barn', 'In a cave', 'In a burrow', 'In a doghouse'],
      (row) => `${row.ask[0].toUpperCase()}${row.ask.slice(1)} lives ${row.answer.toLowerCase()}.`,
    ),
    ...make(
      'k2-baby-animal',
      (animal) => `What is a baby ${animal} called?`,
      [
        { ask: 'cow', answer: 'A calf' },
        { ask: 'sheep', answer: 'A lamb' },
        { ask: 'cat', answer: 'A kitten' },
        { ask: 'dog', answer: 'A puppy' },
        { ask: 'hen', answer: 'A chick' },
        { ask: 'horse', answer: 'A foal' },
        { ask: 'pig', answer: 'A piglet' },
        { ask: 'duck', answer: 'A duckling' },
      ],
      ['A calf', 'A lamb', 'A kitten', 'A puppy', 'A chick', 'A foal', 'A piglet', 'A duckling'],
      (row) => `A young ${row.ask} is ${row.answer.toLowerCase()}.`,
    ),
    ...make(
      'k2-senses',
      (verb) => `Which body part do you use to ${verb}?`,
      [
        { ask: 'see', answer: 'Your eyes' },
        { ask: 'hear', answer: 'Your ears' },
        { ask: 'smell', answer: 'Your nose' },
        { ask: 'taste', answer: 'Your tongue' },
        { ask: 'touch', answer: 'Your hands' },
      ],
      ['Your eyes', 'Your ears', 'Your nose', 'Your tongue', 'Your hands'],
      (row) => `You ${row.ask} with ${row.answer.toLowerCase()}.`,
    ),
    ...[
      ['rain', 'Which item is designed to keep your clothes dry in the rain?', 'A raincoat', ['A sun hat', 'Sandals', 'A scarf']],
      ['snow', 'Which pair of items helps keep your feet and body warm in snow?', 'Boots and a coat', ['Sandals and shorts', 'A swimsuit and goggles', 'A sun hat and sandals']],
      ['sun', 'Which item shades your face from the sun?', 'A hat', ['Boots', 'Mittens', 'Socks']],
      ['cold', 'Which item covers your body to keep it warm outside?', 'A warm coat', ['Sandals', 'Goggles', 'A sun hat']],
      ['wind', 'Which item covers your arms and body on a windy day?', 'A jacket', ['Sandals', 'A belt', 'Sunglasses']],
    ].map(([key, prompt, answer, wrong]) => ({ ...draft('k2-weather-wear:' + key, prompt as string, answer as string, wrong as string[], answer + ' fits the clue.'), band: 'K-2' as const })),
    ...make(
      'k2-seasons',
      (season) => `Which season comes after ${season}?`,
      [
        { ask: 'winter', answer: 'Spring' },
        { ask: 'spring', answer: 'Summer' },
        { ask: 'summer', answer: 'Fall' },
        { ask: 'fall', answer: 'Winter' },
      ],
      ['Spring', 'Summer', 'Fall', 'Winter'],
      (row) => `After ${row.ask} comes ${row.answer.toLowerCase()}.`,
    ),
    ...make(
      'k2-seasons-before',
      (season) => `Which season comes before ${season}?`,
      [
        { ask: 'spring', answer: 'Winter' },
        { ask: 'summer', answer: 'Spring' },
        { ask: 'fall', answer: 'Summer' },
        { ask: 'winter', answer: 'Fall' },
      ],
      ['Spring', 'Summer', 'Fall', 'Winter'],
      (row) => `Before ${row.ask} comes ${row.answer.toLowerCase()}.`,
    ),
    ...make(
      'k2-sky',
      (thing) => `What gives us ${thing}?`,
      [
        { ask: 'light during the day', answer: 'The sun' },
        { ask: 'light at night', answer: 'The moon' },
      ],
      ['The sun', 'The moon', 'A cloud', 'A rainbow'],
      (row) => `${row.answer} gives us ${row.ask}.`,
    ),
    ...make(
      'k2-hot-cold',
      (thing) => `${thing}`,
      [
        { ask: 'Which one is hot?', answer: 'The sun' },
        { ask: 'Which one is cold?', answer: 'Ice' },
        { ask: 'Which one melts in the sun?', answer: 'Ice' },
        { ask: 'What do we use to stay warm?', answer: 'A coat' },
      ],
      ['The sun', 'Ice', 'A coat', 'A fan'],
      (row) => (row.ask.includes('stay warm') ? 'A coat holds in body heat.' : `${row.answer} fits that clue.`),
    ),
    ...[
      draft('k2-float:float', 'Which object usually floats in water?', 'A cork', ['A solid steel coin', 'A solid glass marble', 'A solid steel spoon'], 'Cork is less dense than water, so it usually floats.'),
      draft('k2-float:sink', 'Which object usually sinks in water?', 'A solid steel coin', ['A cork', 'A dry leaf', 'A wooden craft stick'], 'A solid steel coin is denser than water, so it sinks.'),
      draft('k2-float:pond', 'Which object can float on a pond?', 'A dry leaf', ['A solid steel coin', 'A solid glass marble', 'A solid steel spoon'], 'A dry leaf can rest on the water surface.'),
    ].map((row) => ({ ...row, band: 'K-2' as const })),
    ...make(
      'k2-plant',
      (part) => `In a flowering plant, which part ${part}?`,
      [
        { ask: 'takes in water', answer: 'The roots' },
        { ask: 'makes food from light', answer: 'The leaves' },
        { ask: 'holds the plant up', answer: 'The stem' },
        { ask: 'develops into a fruit with seeds', answer: 'The flower' },
      ],
      ['The roots', 'The leaves', 'The stem', 'The flower'],
      (row) =>
        row.answer === 'The roots'
          ? 'Roots take in water from the soil.'
          : row.answer === 'The leaves'
            ? 'Leaves make food using light.'
            : row.answer === 'The stem'
              ? 'The stem holds the plant up.'
              : 'Part of the flower develops into a fruit that holds seeds.',
    ),
    ...make(
      'k2-seed',
      () => 'What does a young green plant need to keep growing?',
      [{ ask: 'seed', answer: 'Water and light' }],
      ['Water and light', 'Only darkness', 'Only sand', 'Nothing at all'],
      () => 'A young green plant needs water and light to keep growing. Many seeds can sprout before they receive light.',
    ),
  ]
}

const JOBS = [
  'A firefighter',
  'A doctor',
  'A teacher',
  'A mail carrier',
  'A farmer',
  'A pilot',
  'A librarian',
  'A police officer',
  'A cook',
  'A plumber',
]

export function earlySocial(): Draft[] {
  return [
    ...make(
      'k2-helper',
      (job) => `Who ${job}?`,
      [
        { ask: 'puts out fires', answer: 'A firefighter' },
        { ask: 'helps you when you are sick', answer: 'A doctor' },
        { ask: 'teaches a class', answer: 'A teacher' },
        { ask: 'brings the mail', answer: 'A mail carrier' },
        { ask: 'grows our food', answer: 'A farmer' },
        { ask: 'flies an airplane', answer: 'A pilot' },
        { ask: 'keeps the library in order', answer: 'A librarian' },
        { ask: 'keeps a neighborhood safe', answer: 'A police officer' },
        { ask: 'cooks food in a restaurant', answer: 'A cook' },
        { ask: 'fixes a broken pipe', answer: 'A plumber' },
      ],
      JOBS,
      (row) => `${row.answer} ${row.ask}.`,
    ),
    ...make(
      'k2-need',
      (thing) => `${thing}`,
      [
        { ask: 'Which one is a need?', answer: 'Water', pool: ['Water', 'A toy', 'A video game', 'Candy'] },
        { ask: 'Which one do we need to live?', answer: 'Food', pool: ['Food', 'A game', 'A kite', 'A sticker'] },
        { ask: 'Which one is a need for a baby?', answer: 'Milk', pool: ['Milk', 'A phone', 'A ball', 'A book'] },
        {
          ask: 'Which one is a want, not a need?',
          answer: 'A video game',
          pool: ['A video game', 'Water', 'Food', 'A coat'],
        },
        { ask: 'Which one can we live without?', answer: 'Candy', pool: ['Candy', 'Water', 'Air', 'Food'] },
        { ask: 'Which one keeps us warm?', answer: 'A coat', pool: ['A coat', 'A toy', 'A game', 'A kite'] },
      ],
      [],
      (row) => (row.ask.includes('want') || row.ask.includes('without') ? `${row.answer} is a want, not a need.` : `${row.answer} is something people need.`),
    ),
    ...make(
      'k2-place',
      (place) => `Where do you ${place}?`,
      [
        { ask: 'borrow books', answer: 'A library' },
        { ask: 'learn with a teacher', answer: 'A school' },
        { ask: 'buy food', answer: 'A grocery store' },
        { ask: 'see a doctor', answer: 'A clinic' },
        { ask: 'play outside', answer: 'A park' },
        { ask: 'see firefighters', answer: 'A fire station' },
      ],
      ['A library', 'A school', 'A grocery store', 'A clinic', 'A park', 'A fire station'],
      (row) => `You ${row.ask} at ${row.answer.toLowerCase()}.`,
    ),
    ...make(
      'k2-map',
      (thing) => `${thing}`,
      [
        { ask: 'What tool helps you find north?', answer: 'A compass', pool: ['A compass', 'A spoon', 'A ruler', 'A clock'] },
        { ask: 'What shows the shape of land and water?', answer: 'A map', pool: ['A map', 'A menu', 'A list', 'A letter'] },
        { ask: 'Which one is water on a map?', answer: 'A river', pool: ['A river', 'A road', 'A house', 'A park'] },
        { ask: 'Which one is land on a map?', answer: 'A mountain', pool: ['A mountain', 'An ocean', 'A lake', 'A river'] },
      ],
      [],
      (row) => `${row.answer} is the right map answer.`,
    ),
    ...make(
      'k2-rules',
      (rule) => `${rule}`,
      [
        { ask: 'Why do we take turns?', answer: 'So everyone gets a chance' },
        { ask: 'Why do we raise a hand?', answer: 'So one person talks at a time' },
        { ask: 'What should you do before crossing a street?', answer: 'Look both ways' },
        { ask: 'Why do we wear a seat belt?', answer: 'To stay safe in a car' },
        { ask: 'What do we do with trash?', answer: 'Put it in a trash can' },
        { ask: 'Why do we wash our hands?', answer: 'To keep germs away' },
      ],
      [
        'So everyone gets a chance',
        'So one person talks at a time',
        'Look both ways',
        'To stay safe in a car',
        'Put it in a trash can',
        'To keep germs away',
      ],
      (row) => `${row.answer} is the habit that keeps everyone safe and fair.`,
    ),
    ...make(
      'k2-land-water',
      (thing) => `${thing}`,
      [
        { ask: 'Which one is land?', answer: 'A mountain', pool: ['A mountain', 'An ocean', 'A river', 'A lake'] },
        { ask: 'Which one is water?', answer: 'An ocean', pool: ['An ocean', 'A hill', 'A forest', 'A street'] },
        { ask: 'Which one is smaller, a pond or an ocean?', answer: 'A pond', pool: ['A pond', 'An ocean', 'A sea', 'A gulf'] },
      ],
      [],
      (row) => `${row.answer} is the right choice there.`,
    ),
    ...make(
      'k2-transport',
      (thing) => `${thing}`,
      [
        { ask: 'Which one travels on water?', answer: 'A boat' },
        { ask: 'Which one flies in the sky?', answer: 'A plane' },
        { ask: 'Which one runs on rails?', answer: 'A train' },
        { ask: 'Which one has two wheels?', answer: 'A bicycle' },
        { ask: 'Which one carries many people on a road?', answer: 'A bus' },
        { ask: 'Which one is pulled by a horse?', answer: 'A wagon' },
      ],
      ['A boat', 'A plane', 'A train', 'A bicycle', 'A bus', 'A wagon'],
      (row) => `${row.answer} is the vehicle that fits.`,
    ),
  ]
}

const TOOLS = ['Scissors', 'A hammer', 'A ruler', 'A shovel', 'A screwdriver', 'A brush']

export function earlyEngineering(): Draft[] {
  return [
    ...make(
      'k2-shape',
      (thing) => `${thing}`,
      [
        { ask: 'Which shape is strongest for a tower?', answer: 'A triangle', pool: ['A triangle', 'A circle', 'An oval', 'A star'] },
        { ask: 'Which shape has three sides?', answer: 'A triangle', pool: ['A triangle', 'A square', 'A circle', 'A star'] },
        { ask: 'Which shape rolls easily?', answer: 'A circle', pool: ['A circle', 'A square', 'A triangle', 'A star'] },
        { ask: 'Which shape has four equal sides?', answer: 'A square', pool: ['A square', 'A triangle', 'A circle', 'An oval'] },
      ],
      [],
      (row) => `${row.answer} is the shape that matches.`,
    ),
    ...make(
      'k2-tool',
      (job) => `Which tool is best for ${job}?`,
      [
        { ask: 'cutting paper', answer: 'Scissors' },
        { ask: 'tapping a nail', answer: 'A hammer' },
        { ask: 'measuring length', answer: 'A ruler' },
        { ask: 'digging a hole', answer: 'A shovel' },
        { ask: 'turning a screw', answer: 'A screwdriver' },
        { ask: 'painting a wall', answer: 'A brush' },
      ],
      TOOLS,
      (row) => `${row.answer} ${row.answer === 'Scissors' ? 'are' : 'is'} made for ${row.ask}.`,
    ),
    ...make(
      'k2-material',
      (use) => `Which material is best for ${use}?`,
      [
        { ask: 'a raincoat', answer: 'Plastic' },
        { ask: 'a window', answer: 'Glass' },
        { ask: 'a soft bed', answer: 'Cotton' },
        { ask: 'a strong bridge', answer: 'Steel' },
        { ask: 'a shelf', answer: 'Wood' },
        { ask: 'a bouncy ball', answer: 'Rubber' },
      ],
      ['Plastic', 'Glass', 'Cotton', 'Steel', 'Wood', 'Rubber'],
      (row) => `${row.answer} has the right properties for ${row.ask}.`,
    ),
    ...make(
      'k2-wheel',
      (thing) => `${thing}`,
      [
        { ask: 'What does a wheel help a cart do?', answer: 'Roll', pool: ['Roll', 'Fly', 'Float', 'Climb'] },
        { ask: 'What shape is a wheel?', answer: 'A circle', pool: ['A circle', 'A square', 'A triangle', 'A star'] },
        { ask: 'How many wheels does a bicycle have?', answer: 'Two', pool: ['Two', 'One', 'Three', 'Four'] },
      ],
      [],
      (row) => `${row.answer} is the right answer about wheels.`,
    ),
    ...make(
      'k2-ramp',
      (thing) => `${thing}`,
      [
        { ask: 'What happens when a ramp is steeper?', answer: 'Things roll faster' },
        { ask: 'Which ramp needs less force?', answer: 'A gentle ramp' },
        { ask: 'Which ramp is easier to roll up?', answer: 'A gentle ramp' },
      ],
      ['Things roll faster', 'A gentle ramp', 'It stops working', 'It floats away'],
      (row) =>
        row.ask.includes('steeper') ? 'A steeper ramp makes things roll faster.' : 'A gentle ramp needs less force.',
    ),
    ...make(
      'k2-tower',
      (thing) => `${thing}`,
      [
        { ask: 'Which base makes a tower stand better?', answer: 'A wide base' },
        { ask: 'What happens to a tower that is too tall and thin?', answer: 'It tips over' },
        { ask: 'Where should the heaviest blocks go?', answer: 'At the bottom' },
      ],
      ['A wide base', 'It tips over', 'At the bottom', 'A narrow top'],
      (row) => `${row.answer} is the stable choice.`,
    ),
    ...make(
      'k2-build-steps',
      (step) => `${step}`,
      [
        { ask: 'What should you do first before you build?', answer: 'Draw a plan' },
        { ask: 'What should you do after you build?', answer: 'Test it' },
        { ask: 'What do you do if your build falls down?', answer: 'Try a stronger design' },
        { ask: 'Why do we measure before we cut?', answer: 'So the pieces fit' },
      ],
      ['Draw a plan', 'Test it', 'Try a stronger design', 'So the pieces fit'],
      (row) => `${row.answer} — that is the right step.`,
    ),
    ...make(
      'k2-fasten',
      (thing) => `${thing}`,
      [
        { ask: 'Which one joins paper without tape?', answer: 'Glue' },
        { ask: 'Which one holds two boards together?', answer: 'A screw' },
        { ask: 'Which one do you use with a hammer?', answer: 'A nail' },
        { ask: 'Which one is sticky on one side?', answer: 'Tape' },
      ],
      ['Glue', 'A screw', 'A nail', 'Tape'],
      (row) => `${row.answer} is the fastener described.`,
    ),
    ...make(
      'k2-simple-machine',
      (thing) => `${thing}`,
      [
        { ask: 'Which one uses a battery?', answer: 'A flashlight', pool: ['A flashlight', 'A book', 'A spoon', 'A sock'] },
        { ask: 'Which one is a simple tool?', answer: 'A lever', pool: ['A lever', 'A cloud', 'A song', 'A story'] },
        { ask: 'What does a lever help you do?', answer: 'Lift heavy things', pool: ['Lift heavy things', 'Paint a wall', 'Read a book', 'Write a letter'] },
        { ask: 'Which one is a wheel and axle?', answer: 'A cart', pool: ['A cart', 'A cup', 'A mat', 'A box'] },
        { ask: 'Which one is a ramp?', answer: 'A slide', pool: ['A slide', 'A swing', 'A seesaw', 'A sandbox'] },
      ],
      [],
      (row) => `${row.answer} is the machine that fits.`,
    ),
    ...make(
      'k2-build-word',
      (thing) => `${thing}`,
      [
        { ask: 'What holds a wheel on a cart?', answer: 'An axle', pool: ['An axle', 'A handle', 'A lid', 'A seat'] },
        { ask: 'Which shape makes a strong roof?', answer: 'A triangle', pool: ['A triangle', 'A circle', 'An oval', 'A star'] },
        { ask: 'What should a tall tower have?', answer: 'A wide base', pool: ['A wide base', 'A narrow top', 'A round door', 'A flag'] },
        { ask: 'Which one is a machine?', answer: 'A wheelbarrow', pool: ['A wheelbarrow', 'A rock', 'A leaf', 'A cup'] },
        { ask: 'What do we call a plan for a build?', answer: 'A design', pool: ['A design', 'A snack', 'A song', 'A story'] },
      ],
      [],
      (row) => `${row.answer} is the building word you need.`,
    ),
  ]
}

export function earlyMoney(): Draft[] {
  return [
    ...make(
      'k2-coin-value',
      (coin) => `How much is ${coin} worth?`,
      [
        { ask: 'a penny', answer: '1 cent' },
        { ask: 'a nickel', answer: '5 cents' },
        { ask: 'a dime', answer: '10 cents' },
      ],
      ['1 cent', '5 cents', '10 cents', '25 cents'],
      (row) => `${row.ask[0].toUpperCase()}${row.ask.slice(1)} is worth ${row.answer.toLowerCase()}.`,
    ),
    ...make(
      'k2-coin-name',
      (value) => `Which coin is worth ${value}?`,
      [
        { ask: '1 cent', answer: 'A penny' },
        { ask: '5 cents', answer: 'A nickel' },
        { ask: '10 cents', answer: 'A dime' },
        { ask: '25 cents', answer: 'A quarter' },
      ],
      ['A penny', 'A nickel', 'A dime', 'A quarter'],
      (row) => `${row.answer} is worth ${row.ask}.`,
    ),
    ...make(
      'k2-pennies',
      (value) => `How many pennies make ${value}?`,
      [
        { ask: '5 cents', answer: '5' },
        { ask: '10 cents', answer: '10' },
        { ask: '4 cents', answer: '4' },
      ],
      ['4', '5', '10', '20'],
      (row) => `A penny is 1 cent, so you need ${row.answer} of them.`,
    ),
    ...make(
      'k2-save',
      (story) => `${story}`,
      [
        { ask: 'You have 5 cents and save 3 more. How much do you have?', answer: '8 cents' },
        { ask: 'You have 10 cents and spend 4. How much is left?', answer: '6 cents' },
        { ask: 'You have 8 cents and spend 3. How much is left?', answer: '5 cents' },
        { ask: 'You have 4 cents and find 1 cent. How much do you have?', answer: '5 cents' },
        { ask: 'You have 6 cents and spend 2. How much is left?', answer: '4 cents' },
        { ask: 'You have 7 cents and save 2 more. How much do you have?', answer: '9 cents' },
        { ask: 'You have 9 cents and spend 5. How much is left?', answer: '4 cents' },
        { ask: 'You have 10 cents and spend 3. How much is left?', answer: '7 cents' },
      ],
      ['4 cents', '5 cents', '6 cents', '7 cents', '8 cents', '9 cents', '10 cents'],
      (row) => `Count on or back one cent at a time: the answer is ${row.answer.toLowerCase()}.`,
    ),
    ...make(
      'k2-coin-sum',
      (pair) => `How many cents are ${pair} worth together?`,
      [
        { ask: 'a nickel and a penny', answer: '6 cents' },
        { ask: 'a dime and a nickel', answer: '15 cents' },
        { ask: 'two nickels', answer: '10 cents' },
        { ask: 'a dime and a penny', answer: '11 cents' },
      ],
      ['6 cents', '10 cents', '11 cents', '15 cents'],
      (row) => `${row.ask[0].toUpperCase()}${row.ask.slice(1)} add up to ${row.answer.toLowerCase()}.`,
    ),
    ...make(
      'k2-two-items',
      (story) => `${story}`,
      [
        { ask: 'A pencil costs 5 cents. How much do two pencils cost?', answer: '10 cents' },
        { ask: 'A sticker costs 2 cents. How much do three stickers cost?', answer: '6 cents' },
        { ask: 'A cookie costs 3 cents. How much do two cookies cost?', answer: '6 cents' },
        { ask: 'A card costs 4 cents. How much do two cards cost?', answer: '8 cents' },
      ],
      ['6 cents', '8 cents', '10 cents', '12 cents'],
      (row) => `Add the price once for each item: ${row.answer.toLowerCase()}.`,
    ),
    ...make(
      'k2-more-coins',
      (value) => `How many nickels make ${value}?`,
      [
        { ask: '10 cents', answer: '2' },
        { ask: '5 cents', answer: '1' },
      ],
      ['1', '2', '5', '10'],
      (row) => `A nickel is 5 cents, so ${row.answer} of them make ${row.ask}.`,
    ),
    ...make(
      'k2-dimes',
      (value) => `How many dimes make ${value}?`,
      [
        { ask: '20 cents', answer: '2' },
        { ask: '10 cents', answer: '1' },
      ],
      ['1', '2', '4', '10'],
      (row) => `A dime is 10 cents, so ${row.answer} of them make ${row.ask}.`,
    ),
    ...make(
      'k2-compare-coins',
      (thing) => `${thing}`,
      [
        { ask: 'Which coin is worth more, a penny or a nickel?', answer: 'A nickel', pool: ['A nickel', 'A penny', 'A dime', 'A quarter'] },
        { ask: 'Which coin is worth less, a nickel or a dime?', answer: 'A nickel', pool: ['A nickel', 'A dime', 'A quarter', 'A penny'] },
        { ask: 'How many cents is a quarter worth?', answer: '25 cents', pool: ['25 cents', '10 cents', '5 cents', '1 cent'] },
      ],
      [],
      (row) => `${row.answer} is the right comparison.`,
    ),
    ...make(
      'k2-more-saving',
      (story) => `${story}`,
      [
        { ask: 'You have 15 cents and spend 5. How much is left?', answer: '10 cents' },
        { ask: 'You have 12 cents and spend 2. How much is left?', answer: '10 cents' },
        { ask: 'You have 3 cents and find 2 cents. How much do you have?', answer: '5 cents' },
        { ask: 'You have 11 cents and spend 1. How much is left?', answer: '10 cents' },
      ],
      ['5 cents', '9 cents', '10 cents', '12 cents'],
      (row) => `Count on or back one cent at a time: ${row.answer.toLowerCase()}.`,
    ),
    ...make(
      'k2-change',
      () => 'A card costs 6 cents. You pay 10 cents. How much change do you get?',
      [{ ask: 'change', answer: '4 cents' }],
      ['4 cents', '5 cents', '6 cents', '16 cents'],
      () => '10 cents minus 6 cents leaves 4 cents.',
    ),
    ...make(
      'k2-money-word',
      (thing) => `${thing}`,
      [
        { ask: 'What do we call money we keep for later?', answer: 'Savings', pool: ['Savings', 'A price', 'Change', 'A bill'] },
        { ask: 'Where is a safe place to keep money?', answer: 'A piggy bank', pool: ['A piggy bank', 'A shoe', 'A garden', 'A puddle'] },
        { ask: 'What do we call the money a shop gives back?', answer: 'Change', pool: ['Change', 'Savings', 'A price', 'A coin'] },
        { ask: 'What does a price tell you?', answer: 'How much something costs', pool: ['How much something costs', 'Who made it', 'Where it is', 'When it was made'] },
        { ask: 'Which one is a coin?', answer: 'A penny', pool: ['A penny', 'A dollar bill', 'A card', 'A receipt'] },
        { ask: 'Which one is paper money?', answer: 'A dollar bill', pool: ['A dollar bill', 'A penny', 'A nickel', 'A dime'] },
      ],
      [],
      (row) => `${row.answer} — that is the money word you need.`,
    ),
  ]
}

export function earlyDebate(): Draft[] {
  return [
    ...make(
      'k2-listen',
      (thing) => `${thing}`,
      [
        { ask: 'What should you do while a friend is talking?', answer: 'Listen' },
        { ask: 'What shows someone you are listening?', answer: 'Looking at them' },
        { ask: 'What should you do before you answer?', answer: 'Wait until they finish' },
        { ask: 'What do you do if you did not hear?', answer: 'Ask them to say it again' },
        { ask: 'What is a good way to remember what someone said?', answer: 'Repeat it back' },
        { ask: 'Why do we listen to others?', answer: 'To understand them' },
      ],
      ['Listen', 'Looking at them', 'Wait until they finish', 'Ask them to say it again', 'Repeat it back', 'To understand them'],
      (row) => `${row.answer} — that is what good listening looks like.`,
    ),
    ...make(
      'k2-ask',
      (thing) => `How do you ${thing}?`,
      [
        { ask: 'ask for a turn', answer: 'May I have a turn, please?' },
        { ask: 'ask for help', answer: 'Can you help me, please?' },
        { ask: 'ask a friend to play', answer: 'Do you want to play with me?' },
        { ask: 'ask for more water', answer: 'May I have more water, please?' },
        { ask: "ask someone's name", answer: 'What is your name?' },
        { ask: 'ask to borrow a pencil', answer: 'May I borrow a pencil, please?' },
      ],
      [
        'May I have a turn, please?',
        'Can you help me, please?',
        'Do you want to play with me?',
        'May I have more water, please?',
        'What is your name?',
        'May I borrow a pencil, please?',
      ],
      (row) => `"${row.answer}" is a kind way to ${row.ask}.`,
    ),
    ...make(
      'k2-apology',
      (thing) => `${thing}`,
      [
        { ask: 'You bump into someone. What do you say?', answer: 'I am sorry' },
        { ask: "You break a friend's toy. What do you say?", answer: 'I am sorry, and I will help fix it' },
        { ask: 'You forget your promise. What do you say?', answer: 'I am sorry I forgot' },
        { ask: 'Why do we apologize?', answer: 'To make things right' },
      ],
      ['I am sorry', 'I am sorry, and I will help fix it', 'I am sorry I forgot', 'To make things right'],
      (row) => `${row.answer} — that is the right thing to say.`,
    ),
    ...make(
      'k2-fair',
      (thing) => `${thing}`,
      [
        { ask: 'Two children want the same book. What is fair?', answer: 'Take turns' },
        { ask: 'Two children want the same swing. What is fair?', answer: 'Count to ten, then swap' },
        { ask: 'You win a game. What do you say?', answer: 'Good game' },
        { ask: 'You lose a game. What do you say?', answer: 'Good game, let us play again' },
        { ask: 'How do you split four cookies between two children?', answer: 'Two each' },
        { ask: 'What does fair mean?', answer: 'Everyone gets a chance' },
      ],
      ['Take turns', 'Count to ten, then swap', 'Good game', 'Good game, let us play again', 'Two each', 'Everyone gets a chance'],
      (row) => `${row.answer} — that keeps it fair.`,
    ),
    ...make(
      'k2-feelings',
      (thing) => `${thing}`,
      [
        { ask: 'Your friend is crying. What helps?', answer: 'Ask what is wrong' },
        { ask: 'Your friend is angry. What helps?', answer: 'Stay calm and listen' },
        { ask: 'How can you tell how someone feels?', answer: 'Look at their face' },
        { ask: 'What can you say when a friend is sad?', answer: 'I am here for you' },
        { ask: 'What should you do when you feel angry?', answer: 'Take a deep breath' },
        { ask: 'Who can you talk to when you feel worried?', answer: 'A trusted adult' },
      ],
      ['Ask what is wrong', 'Stay calm and listen', 'Look at their face', 'I am here for you', 'Take a deep breath', 'A trusted adult'],
      (row) => `${row.answer} — that is a kind, safe response.`,
    ),
    ...make(
      'k2-calm',
      (thing) => `${thing}`,
      [
        { ask: 'Why do we use a calm voice?', answer: 'So people can hear and understand us' },
        { ask: 'What should you do instead of shouting?', answer: 'Talk slowly and calmly' },
        { ask: 'What do you do if a disagreement starts?', answer: 'Stop and listen to each other' },
        { ask: 'What helps a group decide fairly?', answer: 'Let everyone speak' },
        { ask: 'What should you do when someone disagrees?', answer: 'Say your idea calmly' },
      ],
      [
        'So people can hear and understand us',
        'Talk slowly and calmly',
        'Stop and listen to each other',
        'Let everyone speak',
        'Say your idea calmly',
      ],
      (row) => `${row.answer} — that keeps the conversation calm.`,
    ),
    ...make(
      'k2-question',
      (thing) => `${thing}`,
      [
        { ask: 'What is a question?', answer: 'A sentence that asks something', pool: ['A sentence that asks something', 'A sentence that tells something', 'A single word', 'A drawing'] },
        { ask: 'Which sentence is a question?', answer: 'Can we play outside?', pool: ['Can we play outside?', 'We played outside.', 'The ball is red.', 'I like the park.'] },
        { ask: 'Why do we ask questions?', answer: 'To learn', pool: ['To learn', 'To be loud', 'To win', 'To hide'] },
        { ask: 'What do you do after you ask a question?', answer: 'Listen to the answer', pool: ['Listen to the answer', 'Walk away', 'Talk louder', 'Change the subject'] },
      ],
      [],
      (row) => `${row.answer} is the right idea about questions.`,
    ),
    ...make(
      'k2-kindness',
      (thing) => `${thing}`,
      [
        { ask: 'What should you do if someone is left out?', answer: 'Invite them to join' },
        { ask: 'What should you do if you see someone being unkind?', answer: 'Tell a trusted adult' },
        { ask: 'How do you show respect?', answer: 'Listen and use kind words' },
        { ask: 'What is a compliment?', answer: 'A kind thing you say about someone' },
      ],
      ['Invite them to join', 'Tell a trusted adult', 'Listen and use kind words', 'A kind thing you say about someone'],
      (row) => `${row.answer} — that is the kind choice.`,
    ),
  ]
}
