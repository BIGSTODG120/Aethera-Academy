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
function family(key: string, rows: Array<[string, string, string[]]>, explanation: (answer: string) => string): Draft[] {
  return rows.map(([prompt, answer, wrong]) => ({
    ...draft(`${key}:${prompt}`, prompt, answer, wrong, explanation(answer)),
    band: BAND,
  }))
}

const COLORS = ['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'black', 'white', 'brown', 'pink']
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
          (answer) => `That is ${answer}.`,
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
          [
            ['red, blue, red, blue', 'red'],
            ['1, 2, 1, 2, 1', '2'],
            ['big, small, big, small', 'big'],
            ['circle, square, circle, square', 'circle'],
            ['up, down, up, down', 'up'],
          ].map(([run, next]) => [
            `Look at the pattern: ${run}. What comes next?`,
            next,
            ['red', 'blue', 'green', 'square'].filter((value) => value !== next).slice(0, 3),
          ]),
          (answer) => `The pattern repeats, so the next one is ${answer}.`,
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
            ['A small rock', 'It sinks'],
            ['A leaf', 'It floats'],
            ['A coin', 'It sinks'],
            ['A cork', 'It floats'],
            ['A spoon', 'It sinks'],
          ].map(([thing, result]) => [
            `${thing} is put in water. What happens?`,
            result,
            ['It floats', 'It sinks', 'It melts', 'It grows'],
          ]),
          () => 'Heavy, solid things usually sink; light, airy things float.',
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
            ['Why do we put trash in a bin?', 'To keep places clean', ['To hide it', 'To collect it', 'To make art']],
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
      ]

    case 'reading':
      return [
        ...family('k2-rhyme', RHYMES, (answer) => `“${answer}” ends with the same sound.`),
        ...family('k2-opposite', OPPOSITES, (answer) => `The opposite is “${answer}”.`),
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
        ...family(
          'k2-upper',
          COLORS.map((color) => [
            `Which word is written with a capital letter?`,
            color.charAt(0).toUpperCase() + color.slice(1),
            COLORS.filter((other) => other !== color).slice(0, 3),
          ]),
          (answer) => `“${answer}” starts with a capital.`,
        ),
        ...family(
          'k2-plural',
          [
            ['cat', 'cats'],
            ['dog', 'dogs'],
            ['book', 'books'],
            ['box', 'boxes'],
            ['bus', 'buses'],
            ['dish', 'dishes'],
            ['baby', 'babies'],
            ['leaf', 'leaves'],
            ['mouse', 'mice'],
            ['child', 'children'],
          ].map(([one, many]) => [
            `What is the plural of “${one}”?`,
            many,
            [`${one}s`, `${one}es`, `${one}`],
          ]),
          (answer) => `More than one is “${answer}”.`,
        ),
        ...family(
          'k2-sight',
          [
            ['the', 'the'],
            ['and', 'and'],
            ['said', 'said'],
            ['you', 'you'],
            ['was', 'was'],
            ['they', 'they'],
            ['have', 'have'],
            ['from', 'from'],
          ].map(([word]) => [
            `Which word is spelled correctly?`,
            word,
            [`${word}e`, `${word.slice(0, -1)}`, `${word}${word.slice(-1)}`].filter((value) => value !== word),
          ]),
          (answer) => `“${answer}” is the correct spelling.`,
        ),
      ]

    case 'health':
      return [
        ...family('k2-safety', SAFETY, (answer) => `${answer} is the safe choice.`),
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
            ['beans', 'Protein'],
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
            ['How much sleep do most young children need each night?', 'About 9 to 11 hours', ['About 3 hours', 'About 4 hours', 'About 5 hours']],
            ['What helps you sleep well?', 'A calm, dark room', ['A bright screen', 'Loud music', 'Running around']],
            ['What should you do before bed?', 'Brush your teeth', ['Eat candy', 'Play tag', 'Drink soda']],
          ],
          (answer) => `${answer} is the healthy habit.`,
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
