// Hand-authored K-2 math, part two.
//
// Written for a five-to-eight-year-old: shapes, position words, comparing
// lengths and weights, sorting, time of day and symmetry. Counting stays inside
// 20, arithmetic inside 10, and there are no fractions, decimals, percent or
// multiplication symbols, because band-rules.ts refuses them.

import { draft, type Draft } from './core'

const BAND = 'K-2' as const

function family(key: string, rows: Array<[string, string, string[]]>, explanation: (answer: string) => string): Draft[] {
  return rows.map(([prompt, answer, wrong]) => ({
    ...draft(`${key}:${prompt}`, prompt, answer, wrong, explanation(answer)),
    band: BAND,
  }))
}

/** A table whose explanation depends on the row, not only on the answer. */
function table(key: string, rows: Array<[string, string, string[], string]>): Draft[] {
  return rows.map(([prompt, answer, wrong, explanation]) => ({
    ...draft(`${key}:${prompt}`, prompt, answer, wrong, explanation),
    band: BAND,
  }))
}

export function k2MathMore(): Draft[] {
  return [
    // Where a thing is. The prompt names the place, so a child who cannot read
    // a diagram still gets a question about the words above, under, beside.
    ...family(
      'k2-position',
      [
        ['The ball is under the chair. Where is the ball?', 'Under the chair', ['On the chair', 'In the chair', 'Beside the door']],
        ['The cat is on the bed. Where is the cat?', 'On the bed', ['Under the bed', 'In the yard', 'On the roof']],
        ['The bird is in the nest. Where is the bird?', 'In the nest', ['On the nest', 'Under the nest', 'Beside the tree']],
        ['The cup is next to the plate. Where is the cup?', 'Next to the plate', ['On the plate', 'Under the plate', 'In the sink']],
        ['The dog is between two chairs. Where is the dog?', 'Between the chairs', ['On a chair', 'Under a chair', 'Behind the door']],
        ['The book is above the shelf. Where is the book?', 'Above the shelf', ['Below the shelf', 'On the shelf', 'Inside the shelf']],
        ['The sock is below the bed. Where is the sock?', 'Below the bed', ['Above the bed', 'On the bed', 'In the drawer']],
        ['The toy is inside the box. Where is the toy?', 'Inside the box', ['On the box', 'Under the box', 'Beside the box']],
        ['The girl stands behind the tree. Where is the girl?', 'Behind the tree', ['In front of the tree', 'On the tree', 'Above the tree']],
        ['The kite is over the house. Where is the kite?', 'Over the house', ['Under the house', 'In the house', 'Beside the house']],
      ],
      (answer) => `The sentence says the thing is ${answer.toLowerCase()}.`,
    ),
    // Left and right, said in words rather than pointed at with a finger.
    ...family(
      'k2-left-right',
      [
        ['Mia sits left of Sam. Who sits on the left?', 'Mia', ['Sam', 'Ana', 'Ben']],
        ['The cup is left of the plate. Which is on the left?', 'The cup', ['The plate', 'The fork', 'The bowl']],
        ['The door is right of the window. Which is on the right?', 'The door', ['The window', 'The wall', 'The roof']],
        ['A cat is left of a dog. Which animal is on the left?', 'The cat', ['The dog', 'The cow', 'The hen']],
        ["Ana's desk is right of the door. Where is the desk?", 'Right of the door', ['Left of the door', 'On the door', 'Behind the door']],
        ['The shoes are left of the boots. Which are on the left?', 'The shoes', ['The boots', 'The socks', 'The hats']],
        ['The lamp is right of the bed. Which is on the right?', 'The lamp', ['The bed', 'The pillow', 'The rug']],
        ['The apple is left of the banana. Which fruit is on the left?', 'The apple', ['The banana', 'The pear', 'The plum']],
      ],
      (answer) => `The sentence puts ${answer.toLowerCase()} on that side.`,
    ),
    // Sorting by what a thing is. The other three in each row share a kind.
    ...family(
      'k2-sort',
      [
        ['Which does not belong: a cat, a dog, a cup?', 'A cup', ['A cat', 'A dog', 'A cow']],
        ['Which does not belong: an apple, a banana, a shoe?', 'A shoe', ['An apple', 'A banana', 'A pear']],
        ['Which does not belong: a bus, a car, a tree?', 'A tree', ['A bus', 'A car', 'A van']],
        ['Which does not belong: a hat, a coat, a spoon?', 'A spoon', ['A hat', 'A coat', 'A scarf']],
        ['Which does not belong: rain, snow, a book?', 'A book', ['Rain', 'Snow', 'Wind']],
        ['Which does not belong: a rose, a tulip, a chair?', 'A chair', ['A rose', 'A tulip', 'A daisy']],
        ['Which does not belong: a spoon, a fork, a sock?', 'A sock', ['A spoon', 'A fork', 'A knife']],
        ['Which does not belong: a drum, a flute, a plate?', 'A plate', ['A drum', 'A flute', 'A bell']],
      ],
      (answer) => `The other three are the same kind, so ${answer.toLowerCase()} does not belong.`,
    ),
    // Parts of the day. Every answer is one a child lives through, not a clock.
    ...family(
      'k2-time-day',
      [
        ['When do you eat breakfast?', 'In the morning', ['At night', 'At noon', 'In the evening']],
        ['When are the stars out and the sky dark?', 'At night', ['At noon', 'In the morning', 'At lunch']],
        ['When do you eat lunch?', 'At noon', ['At midnight', 'At sunrise', 'At bedtime']],
        ['When does the sun come up?', 'In the morning', ['At midnight', 'At noon', 'In the evening']],
        ['When do you eat dinner?', 'In the evening', ['In the morning', 'At noon', 'At sunrise']],
        ['What comes right after night?', 'Morning', ['Noon', 'Evening', 'Midnight']],
        ['What comes right after morning?', 'Afternoon', ['Night', 'Midnight', 'Sunrise']],
        ['When do most people sleep?', 'At night', ['At noon', 'In the morning', 'After lunch']],
      ],
      (answer) => `${answer} is the part of the day for that.`,
    ),
    // Length compared in blocks. No ruler, no unit, no subtraction: the child
    // counts which one covers more blocks.
    ...table('k2-blocks', [
      ['A pencil is 6 blocks. A crayon is 4 blocks. Which is longer?', 'The pencil', ['The crayon', 'Both the same', 'Neither one'], 'The pencil covers 6 blocks and the crayon covers 4, so the pencil is longer.'],
      ['A spoon is 5 blocks. A fork is 5 blocks. Which is longer?', 'Both the same', ['The spoon', 'The fork', 'The knife'], 'Both cover 5 blocks, so they are the same length.'],
      ['The car is 7 blocks. The train is 9 blocks. Which is longer?', 'The train', ['The car', 'Both the same', 'Neither one'], 'The train covers 9 blocks and the car covers 7, so the train is longer.'],
      ['A ribbon is 10 blocks. A string is 6 blocks. Which is shorter?', 'The string', ['The ribbon', 'Both the same', 'Neither one'], 'The string covers 6 blocks and the ribbon covers 10, so the string is shorter.'],
      ['A shoe is 8 blocks. A boot is 11 blocks. Which is shorter?', 'The shoe', ['The boot', 'Both the same', 'Neither one'], 'The shoe covers 8 blocks and the boot covers 11, so the shoe is shorter.'],
      ['A book is 9 blocks. A box is 12 blocks. Which is longer?', 'The box', ['The book', 'Both the same', 'Neither one'], 'The box covers 12 blocks and the book covers 9, so the box is longer.'],
      ['A ruler is 14 blocks. A pen is 5 blocks. Which is shorter?', 'The pen', ['The ruler', 'Both the same', 'Neither one'], 'The pen covers 5 blocks and the ruler covers 14, so the pen is shorter.'],
      ['A snake toy is 13 blocks. A worm is 3 blocks. Which is longer?', 'The snake toy', ['The worm', 'Both the same', 'Neither one'], 'The snake toy covers 13 blocks and the worm covers 3, so the snake toy is longer.'],
    ]),
  ]
}
