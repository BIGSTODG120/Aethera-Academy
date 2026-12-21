// K-2 content, written for K-2. The band used to be whatever was left after
// ranking raised the rest, which left early math with six families and social
// studies with forty-one questions. Every item here is hand-banded, uses words
// a five-to-eight-year-old reads, and asks something a five-to-eight-year-old
// is actually taught: counting, comparing, community, weather, sounds, safety.
//
// Nothing here uses arithmetic symbols, fractions, decimals or measurement
// units, because the K-2 band rules refuse them (see band-rules.ts).

import { draft, type Draft, type SubjectId } from './core'

const BAND = 'K-2' as const

/** Build a family from a table: [prompt, answer, distractors]. */
function family(key: string, rows: Array<[string, string, string[]]>, explanation: (answer: string, prompt: string) => string): Draft[] {
  return rows.map(([prompt, answer, wrong]) => ({
    ...draft(`${key}:${prompt}`, prompt, answer, wrong, explanation(answer, prompt)),
    band: BAND,
  }))
}

const NUMERALS: Array<[string, number]> = [
  ['one', 1],
  ['two', 2],
  ['three', 3],
  ['four', 4],
  ['five', 5],
  ['six', 6],
  ['seven', 7],
  ['eight', 8],
  ['nine', 9],
  ['ten', 10],
]
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]
const ANIMALS: Array<[string, string]> = [
  ['cow', 'moo'],
  ['dog', 'woof'],
  ['cat', 'meow'],
  ['duck', 'quack'],
  ['sheep', 'baa'],
  ['horse', 'neigh'],
  ['pig', 'oink'],
  ['frog', 'ribbit'],
]
const HOMES: Array<[string, string]> = [
  ['fish', 'water'],
  ['bird', 'a nest'],
  ['bee', 'a hive'],
  ['dog', 'a kennel'],
  ['cow', 'a barn'],
  ['ant', 'a hill'],
  ['spider', 'a web'],
  ['bear', 'a cave'],
]
const HELPERS: Array<[string, string]> = [
  ['puts out fires', 'a firefighter'],
  ['teaches a class', 'a teacher'],
  ['brings the mail', 'a mail carrier'],
  ['helps you when you are sick', 'a doctor'],
  ['keeps a town safe', 'a police officer'],
  ['drives a bus', 'a bus driver'],
  ['fixes a broken pipe', 'a plumber'],
  ['grows food', 'a farmer'],
]
const PLACES: Array<[string, string]> = [
  ['borrow a book', 'the library'],
  ['buy food', 'the grocery store'],
  ['see a doctor', 'the clinic'],
  ['mail a letter', 'the post office'],
  ['play on swings', 'the playground'],
  ['learn with a class', 'school'],
]
const SENSES: Array<[string, string]> = [
  ['smell a flower', 'your nose'],
  ['hear a bell', 'your ears'],
  ['taste a lemon', 'your tongue'],
  ['see the moon', 'your eyes'],
  ['feel a soft blanket', 'your skin'],
]
const WEATHER: Array<[string, string]> = [
  ['rainy', 'an umbrella'],
  ['snowy', 'a warm coat'],
  ['sunny', 'a hat'],
  ['windy', 'a jacket'],
]
const RHYMES: Array<[string, string, string[]]> = [
  ['cat', 'hat', ['dog', 'sun', 'cup']],
  ['sun', 'run', ['map', 'bed', 'hat']],
  ['bed', 'red', ['cup', 'pig', 'log']],
  ['pig', 'big', ['cat', 'sun', 'net']],
  ['map', 'cap', ['dog', 'hen', 'mud']],
  ['hen', 'pen', ['bat', 'cup', 'fig']],
  ['log', 'dog', ['pan', 'bed', 'sun']],
  ['cake', 'lake', ['bike', 'tree', 'moon']],
  ['star', 'car', ['fish', 'bell', 'drum']],
  ['moon', 'spoon', ['hand', 'tree', 'sock']],
]
const OPPOSITES: Array<[string, string, string[]]> = [
  ['up', 'down', ['over', 'left', 'near']],
  ['big', 'small', ['tall', 'wide', 'round']],
  ['hot', 'cold', ['warm', 'soft', 'wet']],
  ['happy', 'sad', ['tired', 'loud', 'fast']],
  ['open', 'closed', ['wide', 'full', 'slow']],
  ['old', 'new', ['big', 'clean', 'tall']],
  ['fast', 'slow', ['near', 'hard', 'loud']],
  ['day', 'night', ['noon', 'week', 'sun']],
  ['wet', 'dry', ['cold', 'soft', 'full']],
  ['loud', 'quiet', ['fast', 'tall', 'bright']],
]
const STARTS: Array<[string, string, string[]]> = [
  ['ball', 'b', ['d', 'm', 's']],
  ['cat', 'c', ['b', 'f', 't']],
  ['dog', 'd', ['g', 'p', 'b']],
  ['fish', 'f', ['v', 'h', 's']],
  ['goat', 'g', ['k', 'j', 'c']],
  ['hat', 'h', ['n', 'b', 'w']],
  ['jam', 'j', ['g', 'y', 'l']],
  ['kite', 'k', ['c', 'q', 't']],
  ['leaf', 'l', ['r', 'n', 'y']],
  ['moon', 'm', ['n', 'w', 'b']],
]
const SAVING: Array<[string, string, string[]]> = [
  ['What does it mean to save money?', 'To keep it for later', ['To spend it right away', 'To lose it', 'To lend it forever']],
  ['Why do people save money?', 'To buy something later', ['To make it disappear', 'To throw it away', 'To hide it from everyone']],
  ['Which is a need, not a want?', 'Food', ['A toy', 'A game', 'Stickers']],
  ['Which is a want, not a need?', 'A comic book', ['Water', 'A coat', 'A meal']],
]
const INSTRUMENTS: Array<[string, string, string[]]> = [
  ['Which instrument has strings?', 'Guitar', ['Drum', 'Flute', 'Trumpet']],
  ['Which instrument do you hit?', 'Drum', ['Violin', 'Flute', 'Piano keys']],
  ['Which instrument do you blow into?', 'Flute', ['Drum', 'Guitar', 'Cello']],
  ['Which instrument has keys?', 'Piano', ['Drum', 'Flute', 'Tambourine']],
]
const SAFETY: Array<[string, string, string[]]> = [
  ['What do you put on before riding a bike?', 'A helmet', ['A scarf', 'Sunglasses', 'A backpack']],
  ['What do you do before you eat?', 'Wash your hands', ['Run outside', 'Brush your hair', 'Put on shoes']],
  ['How often should you brush your teeth?', 'Twice a day', ['Once a month', 'Never', 'Once a week']],
  ['What should you do if you see a stranger offer you a ride?', 'Say no and tell a grown-up you trust', ['Get in the car', 'Ignore it and walk away alone', 'Ask them for candy']],
  ['What do you wear to stay safe on a skateboard?', 'A helmet and pads', ['Sandals', 'A hat only', 'Nothing special']],
]
const LIVING: Array<[string, string, string[]]> = [
  ['Which of these is living?', 'A tree', ['A rock', 'A chair', 'A cup']],
  ['Which of these is not living?', 'A stone', ['A dog', 'A flower', 'A bird']],
  ['What do plants need to grow?', 'Water and light', ['Only darkness', 'Plastic', 'Salt only']],
  ['What do animals need to live?', 'Food and water', ['Only toys', 'Paint', 'Books']],
]

export function k2Depth(subject: SubjectId): Draft[] {
  switch (subject) {
    case 'math':
      return [
        ...family(
          'k2-more',
          [1, 2, 3, 5, 7, 9, 11, 13, 15, 17, 19].map((n) => [
            `What number comes just after ${n}?`,
            String(n + 1),
            [String(Math.max(0, n - 1)), String(n + 2), String(n + 3)],
          ]),
          (answer) => `Counting on from that number gives ${answer}.`,
        ),
        ...family(
          'k2-less',
          [2, 4, 6, 8, 10, 12, 14, 16, 18, 20].map((n) => [
            `What number comes just before ${n}?`,
            String(n - 1),
            [String(n + 1), String(Math.max(0, n - 2)), String(n)],
          ]),
          (answer) => `Counting back one gives ${answer}.`,
        ),
        ...family(
          'k2-skip2',
          [2, 4, 6, 8, 10, 12].map((n) => [
            `Count by 2s: ${n}, ${n + 2}, ${n + 4}, ___. What comes next?`,
            String(n + 6),
            [String(n + 5), String(n + 7), String(n + 8)],
          ]),
          (answer) => `Each step adds 2, so the next number is ${answer}.`,
        ),
        // Counting-by-10 facts stay verbal: 30 is outside the band's number
        // range, so "how many tens make 80" is grade-1 place value, not K-2.
        ...family(
          'k2-facts',
          [
            ['How many fingers are on two hands?', '10', ['5', '8', '12']],
            ['How many wheels does a bicycle have?', '2', ['1', '3', '4']],
            ['How many days are in a week?', '7', ['5', '6', '10']],
            ['How many legs does a dog have?', '4', ['2', '3', '6']],
            ['How many sides does a stop sign have?', '8', ['4', '6', '10']],
            ['How many months are in a year?', '12', ['7', '10', '20']],
            ['How many toes are on one foot?', '5', ['4', '6', '10']],
            ['How many legs does a spider have?', '8', ['6', '4', '10']],
          ],
          (answer, prompt) => ({
            'How many fingers are on two hands?': 'Five fingers on each hand make ten: five and five.',
            'How many wheels does a bicycle have?': 'A bicycle has a front wheel and a back wheel: two wheels.',
            'How many days are in a week?': 'Count Monday through Sunday: seven days make one week.',
            'How many legs does a dog have?': 'A typical dog has two front legs and two back legs: four legs.',
            'How many sides does a stop sign have?': 'A standard U.S. stop sign is an octagon, a shape with eight sides.',
            'How many months are in a year?': 'Count January through December: twelve months make one year.',
            'How many toes are on one foot?': 'A typical foot has one big toe and four other toes: five toes.',
            'How many legs does a spider have?': 'A spider has four pairs of legs. Counting them gives eight legs.',
          } as Record<string, string>)[prompt] ?? `The count is ${answer}.`,
        ),
        ...family(
          'k2-half',
          [2, 4, 6, 8, 10, 12, 14, 16, 18, 20].map((n) => [
            `What is half of ${n}?`,
            String(n / 2),
            [String(n), String(n / 2 + 1), String(Math.max(1, n / 2 - 1))],
          ]),
          (answer) => `Half means two equal parts, and ${answer} + ${answer} makes the whole.`,
        ),
        ...family(
          'k2-corners',
          [
            ['triangle', '3'],
            ['square', '4'],
            ['rectangle', '4'],
            ['pentagon', '5'],
            ['hexagon', '6'],
            ['octagon', '8'],
          ].map(([shape, corners]) => [
            `How many corners does a ${shape} have?`,
            corners,
            ['1', '2', '7'].filter((value) => value !== corners),
          ]),
          (answer) => `Count each place where two sides meet: ${answer}.`,
        ),
        ...family(
          'k2-coins',
          [
            ['a nickel and a penny', '6'],
            ['a dime and a penny', '11'],
            ['two nickels', '10'],
            ['a dime and a nickel', '15'],
            ['two dimes', '20'],
            ['a quarter and a penny', '26'],
            ['a nickel and two pennies', '7'],
            ['three pennies', '3'],
          ].map(([coins, cents]) => [
            `How many cents are ${coins}?`,
            cents,
            [String(Number(cents) + 1), String(Math.max(1, Number(cents) - 1)), String(Number(cents) + 5)],
          ]),
          (answer) => `Add the coin values: ${answer} cents.`,
        ),
        ...family(
          'k2-pattern',
          ([
            ['red, blue, red, blue', 'red', ['blue', 'green', 'yellow']],
            ['1, 2, 1, 2, 1', '2', ['1', '3', '4']],
            ['big, small, big, small', 'big', ['small', 'tall', 'wide']],
            ['circle, square, circle, square', 'circle', ['square', 'triangle', 'star']],
            ['up, down, up, down', 'up', ['down', 'left', 'right']],
          ] as Array<[string, string, string[]]>).map(([run, next, wrong]) => [
            `Look at the pattern: ${run}. What comes next?`,
            next,
            wrong,
          ]),
          (answer) => `The pattern repeats, so the next one is ${answer}.`,
        ),
        // Ten more genuinely different K-2 math families. None of these repeats
        // a shape early.ts already teaches: number words, counting, ordering,
        // classifying, even and odd, shape recognition, attribute comparison and
        // counting on or back — not another column of sums.
        ...family(
          'k2-numeral',
          NUMERALS.map(([word, value]) => [
            `Which numeral shows ${word}?`,
            String(value),
            [String(Math.max(0, value - 1)), String(value + 1), String(value + 2)],
          ]),
          (answer) => `The numeral for that word is ${answer}.`,
        ),
        ...family(
          'k2-count-dots',
          [3, 5, 2, 4, 6, 8, 7, 9].map((n) => [
            `How many dots? ${'● '.repeat(n).trim()}`,
            String(n),
            [String(n - 1), String(n + 1), String(n + 2)],
          ]),
          (answer) => `Count each dot once: there are ${answer}.`,
        ),
        ...family(
          'k2-order-numbers',
          ([
            ['5, 2, 8', '2, 5, 8', ['5, 8, 2', '8, 2, 5', '2, 8, 5']],
            ['9, 1, 4', '1, 4, 9', ['4, 1, 9', '9, 4, 1', '1, 9, 4']],
            ['6, 10, 3', '3, 6, 10', ['6, 3, 10', '10, 6, 3', '3, 10, 6']],
            ['12, 7, 8', '7, 8, 12', ['8, 7, 12', '12, 8, 7', '7, 12, 8']],
            ['14, 2, 11', '2, 11, 14', ['11, 2, 14', '14, 11, 2', '2, 14, 11']],
            ['13, 5, 9', '5, 9, 13', ['9, 5, 13', '13, 9, 5', '5, 13, 9']],
          ] as Array<[string, string, string[]]>).map(([scrambled, answer, wrong]) => [
            `Which list orders ${scrambled} from smallest to largest?`,
            answer,
            wrong,
          ]),
          (answer) => `In ${answer} every number is bigger than the one before it.`,
        ),
        ...family(
          'k2-odd-one',
          ([
            ['2, 4, 6, 7', '7', ['2', '4', '6']],
            ['1, 3, 5, 8', '8', ['1', '3', '5']],
            ['3, 6, 9, 10', '10', ['3', '6', '9']],
            ['4, 8, 12, 15', '15', ['4', '8', '12']],
            ['5, 10, 15, 16', '16', ['5', '10', '15']],
            ['2, 6, 10, 11', '11', ['2', '6', '10']],
          ] as Array<[string, string, string[]]>).map(([set, answer, wrong]) => [
            `Which number does not belong: ${set}?`,
            answer,
            wrong,
          ]),
          (answer) => `${answer} does not follow the same step as the others.`,
        ),
        ...family(
          'k2-even',
          ([
            ['3, 6, 9, 11', '6', ['3', '9', '11']],
            ['4, 7, 9, 13', '4', ['7', '9', '13']],
            ['5, 8, 11, 15', '8', ['5', '11', '15']],
            ['9, 12, 15, 17', '12', ['9', '15', '17']],
            ['1, 4, 9, 13', '4', ['1', '9', '13']],
            ['3, 7, 11, 14', '14', ['3', '7', '11']],
            ['3, 8, 11, 17', '8', ['3', '11', '17']],
            ['3, 10, 13, 17', '10', ['3', '13', '17']],
            ['2, 7, 9, 13', '2', ['7', '9', '13']],
            ['5, 7, 10, 13', '10', ['5', '7', '13']],
            ['1, 5, 6, 11', '6', ['1', '5', '11']],
            ['11, 13, 15, 16', '16', ['11', '13', '15']],
          ] as Array<[string, string, string[]]>).map(([set, answer, wrong]) => [
            `Which number is even: ${set}?`,
            answer,
            wrong,
          ]),
          (answer) => `${answer} can be split into two equal groups.`,
        ),
        ...family(
          'k2-odd',
          ([
            ['2, 6, 8, 9', '9', ['2', '6', '8']],
            ['4, 7, 10, 14', '7', ['4', '10', '14']],
            ['1, 4, 6, 10', '1', ['4', '6', '10']],
            ['5, 8, 12, 16', '5', ['8', '12', '16']],
            ['2, 10, 14, 17', '17', ['2', '10', '14']],
            ['3, 6, 12, 18', '3', ['6', '12', '18']],
            ['9, 12, 14, 20', '9', ['12', '14', '20']],
            ['7, 10, 18, 20', '7', ['10', '18', '20']],
          ] as Array<[string, string, string[]]>).map(([set, answer, wrong]) => [
            `Which number is odd: ${set}?`,
            answer,
            wrong,
          ]),
          (answer) => `${answer} cannot be split into two equal groups.`,
        ),
        ...family(
          'k2-shape-world',
          ([
            ['a bicycle wheel', 'A circle', ['A triangle', 'A square', 'A star']],
            ['a book cover', 'A rectangle', ['A circle', 'A star', 'A triangle']],
            ['a slice of pizza', 'A triangle', ['A square', 'A circle', 'A rectangle']],
            ['a honeycomb cell', 'A hexagon', ['A circle', 'A square', 'A pentagon']],
            ['a checkerboard square', 'A square', ['A circle', 'A triangle', 'A hexagon']],
            ['a road sign with eight sides', 'An octagon', ['A hexagon', 'A pentagon', 'A square']],
          ] as Array<[string, string, string[]]>).map(([thing, answer, wrong]) => [
            `What shape is ${thing}?`,
            answer,
            wrong,
          ]),
          (answer) => `${answer} is the shape that matches.`,
        ),
        ...family(
          'k2-compare-size',
          ([
            ['Which is longer: a bus or a pencil?', 'A bus', ['A pencil', 'A spoon', 'A key']],
            ['Which is taller: a tree or a flower?', 'A tree', ['A flower', 'A bush', 'A mushroom']],
            ['Which is heavier: a brick or a feather?', 'A brick', ['A feather', 'A leaf', 'A paper cup']],
            ['Which holds more: a cup or a bucket?', 'A bucket', ['A cup', 'A spoon', 'A glass']],
            ['Which is softer: a pillow or a rock?', 'A pillow', ['A rock', 'A brick', 'A table']],
            ['Which is colder: an ice cube or a bowl of soup?', 'An ice cube', ['A bowl of soup', 'A slice of bread', 'A cup of tea']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} is the one that matches that clue.`,
        ),
        // Counting on and back without a symbol: the skill is sequencing, and
        // the prompt never shows an expression the band rules would have to
        // reason about.
        ...family(
          'k2-count-on',
          ([
            [4, 3],
            [6, 2],
            [5, 4],
            [7, 2],
            [3, 5],
            [8, 2],
            [2, 6],
            [9, 1],
          ] as Array<[number, number]>).map(([start, more]) => {
            const answer = start + more
            return [
              `Start at ${start}. Count on ${more}. Where do you land?`,
              String(answer),
              [String(answer - 1), String(answer + 1), String(answer + 2)],
            ]
          }) as Array<[string, string, string[]]>,
          (answer) => `Counting on gives ${answer}.`,
        ),
        ...family(
          'k2-count-back',
          ([
            [9, 3],
            [8, 2],
            [10, 4],
            [7, 3],
            [6, 2],
            [10, 1],
            [5, 4],
            [9, 5],
          ] as Array<[number, number]>).map(([start, back]) => {
            const answer = start - back
            return [
              `Start at ${start}. Count back ${back}. Where do you land?`,
              String(answer),
              [String(answer + 1), String(answer + 2), String(Math.max(0, answer - 1))],
            ]
          }) as Array<[string, string, string[]]>,
          (answer) => `Counting back gives ${answer}.`,
        ),
        ...family(
          'k2-number-line',
          ([
            ['3, 4, ___, 6', '5'],
            ['7, 8, ___, 10', '9'],
            ['11, 12, ___, 14', '13'],
            ['1, 2, ___, 4', '3'],
            ['14, 15, ___, 17', '16'],
            ['8, 9, ___, 11', '10'],
          ] as Array<[string, string]>).map(([run, answer]) => [
            `Which number fills the gap: ${run}?`,
            answer,
            [String(Number(answer) - 1), String(Number(answer) + 1), String(Number(answer) + 2)],
          ]),
          (answer) => `The numbers step by one, so the gap holds ${answer}.`,
        ),
      ]

    case 'science':
      return [
        ...family(
          'k2-animal-sound',
          ANIMALS.map(([animal, sound]) => [
            `What sound does a ${animal} make?`,
            sound,
            ANIMALS.filter(([other]) => other !== animal)
              .map(([, other]) => other)
              .slice(0, 3),
          ]),
          (answer) => `A ${answer} is what that animal says.`,
        ),
        ...family(
          'k2-animal-home',
          HOMES.map(([animal, home]) => [
            `Where does a ${animal} live?`,
            home,
            HOMES.filter(([other]) => other !== animal)
              .map(([, other]) => other)
              .slice(0, 3),
          ]),
          (answer) => `That animal lives in ${answer}.`,
        ),
        ...family(
          'k2-sense',
          SENSES.map(([action, part]) => [
            `Which body part do you use to ${action}?`,
            part,
            SENSES.filter(([, other]) => other !== part)
              .map(([, other]) => other)
              .slice(0, 3),
          ]),
          (answer) => `You use ${answer} for that.`,
        ),
        ...family(
          'k2-weather',
          WEATHER.map(([weather, gear]) => [
            `It is a ${weather} day. What do you need?`,
            gear,
            WEATHER.filter(([other]) => other !== weather)
              .map(([, other]) => other)
              .slice(0, 3),
          ]),
          (answer) => `On a day like that, ${answer} keeps you comfortable.`,
        ),
        ...family('k2-living', LIVING, (answer) => `${answer} is the one that fits.`),
        ...family(
          'k2-seasons',
          [
            ['winter', 'spring'],
            ['spring', 'summer'],
            ['summer', 'fall'],
            ['fall', 'winter'],
          ].map(([season, next]) => [
            `Which season comes after ${season}?`,
            next,
            ['winter', 'spring', 'summer', 'fall'].filter((value) => value !== next).slice(0, 3),
          ]),
          (answer) => `The seasons go in order, so ${answer} comes next.`,
        ),
        ...family(
          'k2-sink',
          [
            ['A small granite rock', 'It sinks'],
            ['A dry leaf placed gently on the surface', 'It floats'],
            ['A coin', 'It sinks'],
            ['A cork', 'It floats'],
            ['A solid steel spoon', 'It sinks'],
          ].map(([thing, result]) => [
            `${thing} is put in water. What happens?`,
            result,
            ['It floats', 'It sinks', 'It melts', 'It grows'],
          ]),
          (answer) => `${answer}. Cork and many dry leaves can float; a granite rock or solid steel spoon sinks. Material, trapped air, and shape matter, not just how big or heavy an object is.`,
        ),
        // More K-2 science, each family a different idea: magnetism, light and
        // shadow, melting and freezing, body coverings, how animals move,
        // science tools, weather signs and where materials come from.
        ...family(
          'k2-magnet',
          ([
            ['A magnet is placed near a plain steel paper clip. What happens?', 'It sticks to the magnet', ['Nothing happens', 'It gets hot', 'It melts']],
            ['A magnet is placed near a steel nail. What happens?', 'It sticks to the magnet', ['Nothing happens', 'It gets hot', 'It melts']],
            ['A magnet is placed near an iron spoon. What happens?', 'It sticks to the magnet', ['Nothing happens', 'It gets hot', 'It melts']],
            ['A magnet is placed near an iron token. What happens?', 'It sticks to the magnet', ['Nothing happens', 'It gets hot', 'It melts']],
            ['A magnet is placed near an iron key. What happens?', 'It sticks to the magnet', ['Nothing happens', 'It gets hot', 'It melts']],
            ['A magnet is placed near a leaf. What happens?', 'Nothing happens', ['It sticks to the magnet', 'It gets hot', 'It melts']],
            ['A magnet is placed near a plastic cup. What happens?', 'Nothing happens', ['It sticks to the magnet', 'It gets hot', 'It melts']],
            ['A magnet is placed near a rubber band. What happens?', 'Nothing happens', ['It sticks to the magnet', 'It gets hot', 'It melts']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer}. A magnet attracts the iron or ordinary steel in these examples. It does not attract every metal: aluminum and copper do not stick like iron. Plastic, rubber, and leaves are not attracted in this test.`,
        ),
        ...family(
          'k2-light',
          ([
            ['What forms when something blocks the light?', 'A shadow', ['A sound', 'A smell', 'A breeze']],
            ['What do you need to make a shadow?', 'A light and something to block it', ['Only a wall', 'Only water', 'Only noise']],
            ['What happens to a shadow when you turn off the light?', 'It goes away', ['It gets darker', 'It turns blue', 'It gets louder']],
            ['What do we call the light that comes from the sun?', 'Sunlight', ['Moonlight', 'A shadow', 'A breeze']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} is the light idea here.`,
        ),
        ...family(
          'k2-melt-freeze',
          ([
            ['What happens to an ice cube left in the sun?', 'It melts', ['It freezes', 'It grows', 'It turns to stone']],
            ['What happens to water left in a freezer?', 'It freezes', ['It melts', 'It boils', 'It disappears']],
            ['What happens to a puddle on a hot day?', 'It dries up', ['It freezes', 'It grows', 'It turns to sand']],
            ['What happens to chocolate held in a warm hand?', 'It melts', ['It freezes', 'It grows', 'It turns white']],
            ['What do we get when ice melts?', 'Water', ['Sand', 'Steam', 'Wood']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} — heat melts and cold freezes.`,
        ),
        ...family(
          'k2-animal-cover',
          ([
            ['What covers the body of a fish?', 'Scales', ['Fur', 'Feathers', 'A shell']],
            ['What covers the body of a bird?', 'Feathers', ['Scales', 'Fur', 'A shell']],
            ['What covers the body of a dog?', 'Fur', ['Scales', 'Feathers', 'A shell']],
            ['What covers the body of a turtle?', 'A shell', ['Fur', 'Feathers', 'Scales']],
            ['What covers the skin of a frog?', 'Smooth, wet skin', ['Fur', 'Feathers', 'A shell']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} is what that animal wears.`,
        ),
        ...family(
          'k2-animal-move',
          ([
            ['How does a rabbit get around?', 'It hops', ['It swims', 'It slithers', 'It flies']],
            ['How does a fish get around?', 'It swims', ['It hops', 'It slithers', 'It flies']],
            ['How does a snake get around?', 'It slithers', ['It hops', 'It swims', 'It flies']],
            ['How does a bird cross the sky?', 'It flies', ['It hops', 'It swims', 'It slithers']],
            ['How does a horse run fast?', 'It gallops', ['It swims', 'It slithers', 'It flies']],
            ['How does a worm get around?', 'It crawls', ['It hops', 'It flies', 'It gallops']],
            ['How does a kangaroo get around?', 'It hops', ['It swims', 'It crawls', 'It flies']],
            ['How does a duck move on water?', 'It paddles', ['It gallops', 'It slithers', 'It crawls']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} is how that animal moves.`,
        ),
        ...family(
          'k2-tool',
          ([
            ['Which tool helps you look at something very small?', 'A magnifier', ['A telescope', 'A ruler', 'A magnet']],
            ['Which tool helps you see far-away stars?', 'A telescope', ['A magnifier', 'A ruler', 'A magnet']],
            ['Which tool tells you how warm the air is?', 'A thermometer', ['A magnifier', 'A ruler', 'A magnet']],
            ['Which tool would you use to pick up a nail?', 'A magnet', ['A magnifier', 'A ruler', 'A telescope']],
            ['Which tool helps a doctor hear a heartbeat?', 'A stethoscope', ['A magnifier', 'A ruler', 'A telescope']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} is the tool for that job.`,
        ),
        ...family(
          'k2-weather-sign',
          ([
            ['Dark clouds and strong wind often mean…', 'Rain is coming', ['The sun is out', 'It is summer', 'The wind stopped']],
            ['What falls from clouds when the air is very cold?', 'Snow', ['Sand', 'Leaves', 'Stones']],
            ['What do we call water falling from the sky?', 'Rain', ['Snow', 'Wind', 'Fog']],
            ['What do we see in the sky after rain and sun?', 'A rainbow', ['A shadow', 'A cloud of dust', 'A star']],
            ['What do we call a day with a lot of wind?', 'A windy day', ['A rainy day', 'A sunny day', 'A snowy day']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} is the weather clue.`,
        ),
        ...family(
          'k2-material-origin',
          ([
            ['Which one comes from a tree?', 'Wood', ['Glass', 'Plastic', 'Steel']],
            ['Which one comes from a sheep?', 'Wool', ['Wood', 'Glass', 'Steel']],
            ['Which one comes from a cow?', 'Milk', ['Wood', 'Glass', 'Steel']],
            ['Which one comes from a bee?', 'Honey', ['Wood', 'Glass', 'Steel']],
            ['Which one comes from a hen?', 'Eggs', ['Wood', 'Glass', 'Steel']],
            ['Which one is made from sand?', 'Glass', ['Wool', 'Milk', 'Honey']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} comes from there.`,
        ),
      ]

    case 'social':
      return [
        ...family(
          'k2-helper',
          HELPERS.map(([job, person]) => [
            `Who ${job}?`,
            person,
            HELPERS.filter(([, other]) => other !== person)
              .map(([, other]) => other)
              .slice(0, 3),
          ]),
          (answer) => `That is the job of ${answer}.`,
        ),
        ...family(
          'k2-place',
          PLACES.map(([action, place]) => [
            `Where do you go to ${action}?`,
            place,
            PLACES.filter(([, other]) => other !== place)
              .map(([, other]) => other)
              .slice(0, 3),
          ]),
          (answer) => `You go to ${answer} for that.`,
        ),
        ...family(
          'k2-needs',
          [
            ['Food', 'A need'],
            ['Water', 'A need'],
            ['A toy car', 'A want'],
            ['A warm coat', 'A need'],
            ['A video game', 'A want'],
            ['A bedtime story', 'A want'],
          ].map(([thing, kind]) => [
            `Is ${thing.toLowerCase()} a need or a want?`,
            kind,
            ['A need', 'A want'],
          ]),
          (answer) => `${answer}s are things we must have to live and be safe.`,
        ),
        ...family(
          'k2-rule',
          [
            ['Why do we wait in line?', 'So everyone gets a turn', ['To make it slower', 'To be first', 'Because lines are fun']],
            ['Why do we raise a hand in class?', 'So one person talks at a time', ['To stretch', 'To be loud', 'To hide']],
            ['Why do we hold a grown-up’s hand near a road?', 'To stay safe from cars', ['To walk faster', 'To keep warm', 'To carry things']],
            ['Why do we put trash in a trash can?', 'To keep places clean', ['To hide it', 'To collect it', 'To make art']],
            ['Why do we share?', 'So everyone gets some', ['To lose our things', 'To be first', 'To make a mess']],
          ],
          (answer) => `The reason is that ${answer.toLowerCase()}.`,
        ),
        ...family(
          'k2-transport',
          [
            ['Which one travels on water?', 'A boat', ['A bus', 'A train', 'A bike']],
            ['Which one flies?', 'A plane', ['A car', 'A boat', 'A train']],
            ['Which one has two wheels?', 'A bike', ['A truck', 'A bus', 'A boat']],
            ['Which one carries many people on tracks?', 'A train', ['A bike', 'A canoe', 'A scooter']],
          ],
          (answer) => `${answer} travels that way.`,
        ),
        ...family(
          'k2-map',
          [
            ['What color usually shows water on a map?', 'Blue', ['Green', 'Brown', 'Yellow']],
            ['What does a map show?', 'Where places are', ['What time it is', 'What the weather will be', 'How tall you are']],
            ['What is a model of a room called?', 'A floor plan', ['A menu', 'A list', 'A letter']],
          ],
          (answer) => `${answer} is the map idea here.`,
        ),
        // K-2 social studies with a real spread: the tools of a job, goods and
        // services, the days and months, town and country, then and now, road
        // signs, voting and map directions.
        ...family(
          'k2-job-tool',
          ([
            ['Which tool does a firefighter need?', 'A hose', ['A whisk', 'A ruler', 'A stapler']],
            ['Which tool does a carpenter need?', 'A saw', ['A hose', 'A whisk', 'A ruler']],
            ['Which tool does a painter need?', 'A brush', ['A saw', 'A hose', 'A stapler']],
            ['Which tool does a cook need?', 'A pan', ['A saw', 'A brush', 'A ruler']],
            ['Which tool does a gardener need?', 'A shovel', ['A whisk', 'A ruler', 'A stapler']],
            ['Which tool does a teacher need?', 'A book', ['A saw', 'A hose', 'A shovel']],
            ['Which tool does a dentist need?', 'A small mirror', ['A saw', 'A hose', 'A brush']],
            ['Which tool does a mail carrier need?', 'A bag', ['A whisk', 'A pan', 'A ruler']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} is the tool for that job.`,
        ),
        ...family(
          'k2-goods-service',
          ([
            ['Is a haircut a good or a service?', 'A service', ['A good', 'A place', 'A rule']],
            ['Is an apple a good or a service?', 'A good', ['A service', 'A place', 'A rule']],
            ['Is a bus ride a good or a service?', 'A service', ['A good', 'A place', 'A rule']],
            ['Is a book a good or a service?', 'A good', ['A service', 'A place', 'A rule']],
            ['Is a doctor visit a good or a service?', 'A service', ['A good', 'A place', 'A rule']],
            ['Is a pair of shoes a good or a service?', 'A good', ['A service', 'A place', 'A rule']],
          ] as Array<[string, string, string[]]>),
          () => `A good is a thing you can hold; a service is work someone does for you.`,
        ),
        ...family(
          'k2-weekday',
          DAYS.map((day, index) => {
            const answer = DAYS[(index + 1) % DAYS.length]
            return [
              `Which day comes after ${day}?`,
              answer,
              DAYS.filter((other) => other !== day && other !== answer).slice(0, 3),
            ]
          }) as Array<[string, string, string[]]>,
          (answer) => `${answer} comes next in the week.`,
        ),
        ...family(
          'k2-month',
          MONTHS.map((month, index) => {
            const answer = MONTHS[(index + 1) % MONTHS.length]
            return [
              `Which month comes after ${month}?`,
              answer,
              MONTHS.filter((other) => other !== month && other !== answer).slice(0, 3),
            ]
          }) as Array<[string, string, string[]]>,
          (answer) => `${answer} comes next in the year.`,
        ),
        ...family(
          'k2-town',
          ([
            ['What do we call a place where many people live and work?', 'A city', ['A farm', 'A forest', 'A lake']],
            ['What do we call land with farms and few buildings?', 'The countryside', ['A city', 'A harbor', 'A highway']],
            ['What do we call the area around your home?', 'Your neighborhood', ['Your classroom', 'Your suitcase', 'Your garden hose']],
            ['Which one is found in a city?', 'A tall building', ['A corn field', 'A barn', 'A forest trail']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} is the community word here.`,
        ),
        ...family(
          'k2-then-now',
          ([
            ['Long ago, people used candles for light. What do we use now?', 'Electric lights', ['Candles only', 'Torches only', 'Lanterns only']],
            ['Long ago, people rode horses. What do most people ride now?', 'Cars', ['Horses only', 'Wagons only', 'Ox carts only']],
            ['Long ago, people wrote with a quill. What do we use now?', 'Pencils and pens', ['Quills only', 'Chalk only', 'Charcoal only']],
            ['Long ago, people washed clothes by hand. What do we use now?', 'A washing machine', ['A washboard only', 'A river stone only', 'A bucket only']],
            ['Long ago, people sent letters. What do we use now to talk fast?', 'A phone', ['A letter only', 'A wagon only', 'A drum only']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} is how we do that today.`,
        ),
        ...family(
          'k2-sign',
          ([
            ['What does a red octagon sign tell you to do?', 'Stop', ['Go faster', 'Turn left', 'Park here']],
            ['What does a green light tell you to do?', 'Go', ['Stop', 'Park here', 'Turn around']],
            ['What does a red light tell you to do?', 'Stop', ['Go', 'Honk', 'Turn left']],
            ['What does a yellow light tell you to do?', 'Slow down', ['Go faster', 'Park here', 'Turn around']],
            ['Where do you look before crossing a street?', 'Both ways', ['Only left', 'Only right', 'Straight up']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} is the safe, correct move.`,
        ),
        ...family(
          'k2-vote',
          ([
            ['A group must choose one snack. What is the fair way?', 'Vote on it', ['Let one person choose', 'Take the biggest', 'Skip the snack']],
            ['What do we call a choice a whole group makes together?', 'A vote', ['A chore', 'A rule book', 'A snack']],
            ['What happens after a class votes?', 'The most votes win', ['The tallest person wins', 'Nobody wins', 'The teacher picks at random']],
            ['What should you do if your idea does not win the vote?', 'Accept it and help', ['Argue until you win', 'Leave the group', 'Refuse to take part']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} keeps the choice fair.`,
        ),
        ...family(
          'k2-map-direction',
          ([
            ['Which direction is at the top of most maps?', 'North', ['South', 'East', 'West']],
            ['Which direction is at the bottom of most maps?', 'South', ['North', 'East', 'West']],
            ['Which direction is on the right of most maps?', 'East', ['North', 'South', 'West']],
            ['Which direction is on the left of most maps?', 'West', ['North', 'South', 'East']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} sits there on a map.`,
        ),
      ]

    case 'reading':
      return [
        ...family('k2-rhyme', RHYMES.map(([word, answer, wrong]) => [`Which word rhymes with “${word}”?`, answer, wrong]), (answer) => `“${answer}” ends with the same sound.`),
        ...family('k2-opposite', OPPOSITES.map(([word, answer, wrong]) => [`Which word means the opposite of “${word}”?`, answer, wrong]), (answer) => `The opposite is “${answer}”.`),
        ...family(
          'k2-start',
          STARTS.map(([word, letter, wrong]) => [
            `Which letter does “${word}” start with?`,
            letter,
            wrong,
          ]),
          (answer) => `Say the word slowly: it begins with “${answer}”.`,
        ),
        ...family(
          'k2-punctuation',
          [
            ['What mark goes at the end of a question?', '?', ['.', '!', ',']],
            ['What mark goes at the end of a telling sentence?', '.', ['?', '!', ':']],
            ['What mark shows excitement?', '!', ['.', '?', ';']],
            ['What mark goes between items in a list?', ',', ['.', '?', '!']],
          ],
          (answer) => `“${answer}” is the mark for that job.`,
        ),
        // Letter order and word boundaries complement the capitalization
        // exercises in the Reading generator.
        ...family(
          'k2-alphabet',
          ([
            ['A', 'B', ['C', 'D', 'E']],
            ['C', 'D', ['B', 'E', 'F']],
            ['E', 'F', ['D', 'G', 'H']],
            ['G', 'H', ['F', 'I', 'J']],
            ['J', 'K', ['I', 'L', 'M']],
            ['L', 'M', ['K', 'N', 'O']],
            ['M', 'N', ['L', 'P', 'Q']],
            ['P', 'Q', ['O', 'R', 'S']],
            ['S', 'T', ['R', 'U', 'V']],
            ['V', 'W', ['U', 'X', 'Y']],
          ] as Array<[string, string, string[]]>).map(([letter, answer, wrong]) => [
            `Which letter comes right after ${letter}?`,
            answer,
            wrong,
          ]),
          (answer) => `The alphabet puts ${answer} next.`,
        ),
        ...family(
          'k2-word-count',
          ([
            ['I like my dog.', '4'],
            ['We can run fast.', '4'],
            ['The sun is hot today.', '5'],
            ['My name is Sam.', '4'],
            ['I see a big red bus.', '6'],
            ['Birds can fly.', '3'],
          ] as Array<[string, string]>).map(([sentence, answer]) => [
            `How many words are in this sentence: ${sentence}`,
            answer,
            [String(Number(answer) - 1), String(Number(answer) + 1), String(Number(answer) + 2)],
          ]),
          (answer) => `Count the words one at a time: there are ${answer}.`,
        ),
        ...family(
          'k2-plural',
          // Wrong forms are spelled out rather than derived: "cat" + "s" is the
          // answer, so a derived pool left only two wrong options and the row
          // was dropped. Four genuinely different spellings keep every row.
          ([
            ['cat', 'cats', ['cates', 'catz', 'cat']],
            ['dog', 'dogs', ['doges', 'dogz', 'dog']],
            ['book', 'books', ['bookes', 'bookz', 'book']],
            ['box', 'boxes', ['boxs', 'boxies', 'box']],
            ['bus', 'buses', ['buss', 'busies', 'bus']],
            ['dish', 'dishes', ['dishs', 'dishies', 'dish']],
            ['baby', 'babies', ['babys', 'babyes', 'baby']],
            ['leaf', 'leaves', ['leafs', 'leafies', 'leaf']],
            ['mouse', 'mice', ['mouses', 'mices', 'mouse']],
            ['child', 'children', ['childs', 'childes', 'child']],
          ] as Array<[string, string, string[]]>).map(([one, many, wrong]) => [
            `What is the plural of “${one}”?`,
            many,
            wrong,
          ]),
          (answer) => `More than one is “${answer}”.`,
        ),
        ...family(
          'k2-sight',
          [
            ['I ___ hello to my friend.', 'said', ['sad', 'sand', 'seed']],
            ['___ are my best friends.', 'They', ['Them', 'Their', 'Then']],
            ['I ___ a red ball right now.', 'have', ['has', 'having', 'haves']],
            ['We came ___ the park.', 'from', ['for', 'form', 'far']],
            ['___ moon is bright tonight.', 'The', ['Them', 'Then', 'They']],
            ['She ___ at school today.', 'was', ['were', 'be', 'been']],
            ['Can ___ help me?', 'you', ['your', 'yours', 'yet']],
            ['The cat licked ___ paws.', 'its', ['it’s', 'it', 'itself']],
          ] as Array<[string, string, string[]]>,
          (answer) => `“${answer}” is the word that fits.`,
        ),
      ]

    case 'health':
      return [
        ...family('k2-safety', SAFETY, (answer) => `${answer} is the safe choice.`),
        // Health used to be the last lab whose K-2 band was mostly ranked work:
        // a five-year-old could be asked what connects bone to bone. Health is
        // now hand-banded only, and these families carry that band.
        ...family(
          'k2-germs',
          ([
            ['What should you do when you sneeze?', 'Sneeze into your elbow', ['Sneeze on your hands', 'Sneeze into a cup', 'Hold your breath']],
            ['Why do we cover a cough?', 'To keep germs from spreading', ['To stay warm', 'To be polite only', 'To hide our voice']],
            ['What should you do with a used tissue?', 'Put it in the trash can', ['Keep it in your pocket', 'Put it on the table', 'Give it to a friend']],
            ['When should you wash your hands?', 'Before eating and after using the bathroom', ['Only in the morning', 'Once a week', 'Only after art']],
            ['What should you use to dry your hands?', 'A clean towel', ['Your shirt', 'A friend’s hands', 'The floor']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} — that is how germs stop spreading.`,
        ),
        ...family(
          'k2-body-parts',
          ([
            ['Which body part helps you kick a ball?', 'Your legs', ['Your ears', 'Your hair', 'Your teeth']],
            ['Which body part helps you clap?', 'Your hands', ['Your knees', 'Your nose', 'Your toes']],
            ['Which body part helps you smell toast?', 'Your nose', ['Your elbows', 'Your heels', 'Your shoulders']],
            ['Which body part helps you chew an apple?', 'Your teeth', ['Your ears', 'Your knees', 'Your hair']],
            ['Which body part helps you blink?', 'Your eyes', ['Your fingers', 'Your toes', 'Your tongue']],
            ['Which body part helps you shrug?', 'Your shoulders', ['Your ankles', 'Your teeth', 'Your ears']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} do that job.`,
        ),
        ...family(
          'k2-move',
          ([
            ['How does running help your body?', 'It makes your heart strong', ['It makes you taller', 'It stops your heart', 'It makes bones soft']],
            ['What should you do before you run and play?', 'Warm up and stretch', ['Go straight to sleep', 'Eat a big meal', 'Hold your breath']],
            ['How much active play do most children need in a day?', 'About an hour', ['About one minute', 'None at all', 'Only at weekends']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} is the healthy answer about movement.`,
        ),
        ...family(
          'k2-first-aid',
          ([
            ['What should you do with a small cut?', 'Wash it and cover it', ['Rub dirt on it', 'Ignore it all day', 'Cover it with a sock']],
            ['Who should you tell if someone is badly hurt?', 'A grown-up', ['A baby', 'Nobody', 'A pet']],
            ['What should you do if you touch something hot?', 'Tell a grown-up right away', ['Hold it tighter', 'Hide your hand', 'Keep playing']],
            ['What should you do if you feel dizzy?', 'Sit down and tell a grown-up', ['Run faster', 'Stand on one foot', 'Skip lunch']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} is the safe first step.`,
        ),
        ...family(
          'k2-sun',
          ([
            ['What should you put on your skin in strong sun?', 'Sunscreen', ['Butter', 'Soap only', 'Glue']],
            ['What should you drink on a hot day?', 'Water', ['Soda', 'Ice cream', 'Candy']],
            ['What should you wear in strong sun?', 'A hat and sunglasses', ['A wool scarf', 'A raincoat', 'Nothing']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} protects you in the sun.`,
        ),
        ...family(
          'k2-food-choice',
          ([
            ['Which is a healthy snack?', 'An apple', ['A candy bar', 'A soda', 'A cookie']],
            ['Which drink is best for your teeth?', 'Water', ['Soda', 'Juice with sugar', 'Sweet tea']],
            ['Which is a healthy breakfast?', 'Oatmeal and fruit', ['Cake and soda', 'Candy only', 'Chips']],
            ['Which one is a sometimes food?', 'Cake', ['Carrots', 'Milk', 'Rice']],
          ] as Array<[string, string, string[]]>),
          (answer) => `${answer} is the right choice there.`,
        ),
        ...family(
          'k2-feelings',
          [
            ['Your stomach feels funny before a test.', 'Nervous'],
            ['You got a gift you wanted.', 'Happy'],
            ['A friend moved away.', 'Sad'],
            ['Someone took your pencil.', 'Angry'],
            ['You heard a loud bang at night.', 'Scared'],
          ].map(([moment, feeling]) => [
            `${moment} What feeling is that?`,
            feeling,
            ['Nervous', 'Happy', 'Sad', 'Angry', 'Scared'].filter((value) => value !== feeling).slice(0, 3),
          ]),
          (answer) => `That situation usually feels ${answer.toLowerCase()}.`,
        ),
        ...family(
          'k2-food-group',
          [
            ['milk', 'Dairy'],
            ['cheese', 'Dairy'],
            ['carrot', 'Vegetable'],
            ['broccoli', 'Vegetable'],
            ['chicken', 'Protein'],
            ['egg', 'Protein'],
            ['bread', 'Grains'],
            ['rice', 'Grains'],
          ].map(([food, group]) => [
            `Which food group does ${food} belong to?`,
            group,
            ['Dairy', 'Vegetable', 'Protein', 'Grains'].filter((value) => value !== group).slice(0, 3),
          ]),
          (answer) => `${answer} is the group for that food.`,
        ),
        ...family(
          'k2-body',
          [
            ['What does your heart do?', 'Pumps blood', ['Digests food', 'Holds air', 'Grows hair']],
            ['What do your lungs do?', 'Take in air', ['Pump blood', 'Chew food', 'Hold bones']],
            ['What do your teeth do?', 'Chew food', ['Pump blood', 'Take in air', 'Hold your hand']],
            ['What do your bones do?', 'Hold you up', ['Chew food', 'Digest food', 'Pump blood']],
          ],
          (answer) => `${answer} is that body part’s job.`,
        ),
        ...family(
          'k2-sleep',
          [
            ['How much sleep do children ages six to twelve usually need in one day?', 'About 9 to 12 hours', ['About 3 hours', 'About 4 hours', 'About 5 hours']],
            ['What helps you sleep well?', 'A calm, dark room', ['A bright screen', 'Loud music', 'Running around']],
            ['What should you do before bed?', 'Brush your teeth', ['Eat candy', 'Play tag', 'Drink soda']],
          ],
          (answer) => answer === 'About 9 to 12 hours' ? 'Children ages six to twelve usually need nine to twelve hours of sleep in twenty-four hours. Younger children can need more. A grown-up can help make a regular sleep routine.' : answer === 'A calm, dark room' ? 'A calm, dark room reduces distractions and helps the body settle for sleep. A regular bedtime routine can help too.' : 'Brushing before bed removes food and plaque from teeth. It is part of a healthy bedtime routine, even though brushing itself does not make you sleepy.',
        ),
      ]

    case 'money':
      return [
        ...family('k2-saving', SAVING, (answer) => `${answer} is the right idea.`),
        ...family(
          'k2-coin-name',
          [
            ['1', 'penny'],
            ['5', 'nickel'],
            ['10', 'dime'],
            ['25', 'quarter'],
          ].map(([cents, coin]) => [
            `Which coin is worth ${cents} cent${cents === '1' ? '' : 's'}?`,
            coin,
            ['penny', 'nickel', 'dime', 'quarter'].filter((value) => value !== coin),
          ]),
          (answer) => `A ${answer} is worth that.`,
        ),
        ...family(
          'k2-shop',
          [
            ['You have 5 cents and a toy costs 5 cents. Can you buy it?', 'Yes', ['No', 'Only with a card', 'Only on Monday']],
            ['You have 2 cents and a toy costs 5 cents. Can you buy it?', 'No', ['Yes', 'Only with a card', 'Only on Monday']],
            ['You have 10 cents and a toy costs 8 cents. Can you buy it?', 'Yes', ['No', 'Only with a friend', 'Only at night']],
          ],
          (answer) => `${answer} — compare what you have with what it costs.`,
        ),
      ]

    case 'music':
      return [
        ...family('k2-instrument', INSTRUMENTS, (answer) => `${answer} is the instrument that fits.`),
        ...family(
          'k2-dynamics',
          [
            ['A sound that is very soft is called…', 'quiet', ['loud', 'fast', 'high']],
            ['A sound that is very strong is called…', 'loud', ['quiet', 'slow', 'low']],
            ['A high sound and a low sound differ in…', 'pitch', ['speed', 'color', 'size']],
            ['A fast song and a slow song differ in…', 'tempo', ['pitch', 'color', 'shape']],
          ],
          (answer) => `${answer} is the word for that.`,
        ),
      ]

    case 'engineering':
      return [
        ...family(
          'k2-build',
          [
            ['What makes a tower stand up?', 'A wide, flat base', ['A pointy top', 'A tilted side', 'A hole in the middle']],
            ['What holds two blocks together best?', 'Tape', ['Air', 'Water', 'A song']],
            ['Which shape is strongest for a tower?', 'Triangle', ['Circle', 'Star', 'Heart']],
            ['What do wheels need to turn?', 'An axle', ['A roof', 'A handle', 'A window']],
            ['What happens when you push a light object?', 'It moves easily', ['It cannot move', 'It gets heavier', 'It turns into water']],
          ],
          (answer) => `${answer} is the building idea here.`,
        ),
        ...family(
          'k2-material',
          [
            ['Which material is best for a rain hat?', 'Plastic', ['Paper', 'Cotton', 'Cardboard']],
            ['Which material is best for a window?', 'Glass', ['Paper', 'Wool', 'Sand']],
            ['Which material bends easily?', 'Rubber', ['Glass', 'Wood', 'Stone']],
            ['Which material is strongest for a bridge?', 'Steel', ['Paper', 'Cloth', 'Foam']],
          ],
          (answer) => `${answer} is the right material for that job.`,
        ),
      ]

    default:
      return []
  }
}
