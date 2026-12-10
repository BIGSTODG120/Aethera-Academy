// Hand-authored K-2 science, part two.
//
// Written for a five-to-eight-year-old: weather, animals, plants, the body,
// materials and the sky. Short prompts, concrete nouns, no arithmetic and no
// measurement units, because the K-2 band rules refuse them (band-rules.ts).

import { draft, type Draft } from './core'

const BAND = 'K-2' as const

/** Build a family from a table: [prompt, answer, distractors]. */
function family(key: string, rows: Array<[string, string, string[]]>, explanation: (answer: string) => string): Draft[] {
  return rows.map(([prompt, answer, wrong]) => ({
    ...draft(`${key}:${prompt}`, prompt, answer, wrong, explanation(answer)),
    band: BAND,
  }))
}

export function k2ScienceMore(): Draft[] {
  return [
    ...family(
      'k2-animal-eat',
      [
        ['What does a cow eat?', 'Grass', ['Fish', 'Meat', 'Stones']],
        ['What does a rabbit eat?', 'Carrots', ['Fish', 'Meat', 'Stones']],
        ['What does a cat eat?', 'Fish', ['Grass', 'Hay', 'Stones']],
        ['What does a horse eat?', 'Hay', ['Fish', 'Meat', 'Stones']],
        ['What does a hen eat?', 'Seeds', ['Fish', 'Meat', 'Stones']],
        ['What does a bear eat?', 'Berries', ['Stones', 'Sand', 'Glass']],
        ['What does a bee eat?', 'Nectar', ['Grass', 'Meat', 'Stones']],
        ['What does a dog eat?', 'Dog food', ['Stones', 'Sand', 'Leaves']],
        ['What does a goat eat?', 'Leaves', ['Fish', 'Meat', 'Stones']],
      ],
      (answer) => `${answer} is food for that animal.`,
    ),
    ...family(
      'k2-night-sky',
      [
        ['What do we see in the sky on a clear night?', 'Stars', ['Rain', 'Sand', 'Leaves']],
        ['What makes the sky bright during the day?', 'The sun', ['The moon', 'Stars', 'A lamp']],
        ['What do we call the time when the sun is up?', 'Day', ['Night', 'Evening', 'Midnight']],
        ['What comes after night?', 'Morning', ['Winter', 'Midnight', 'Evening']],
        ['When do most people sleep?', 'At night', ['At noon', 'At lunch', 'In the morning']],
        ['What shape is a full moon?', 'A circle', ['A square', 'A triangle', 'A star']],
        ['What do we call the tiny lights in the night sky?', 'Stars', ['Boats', 'Leaves', 'Birds']],
        ['What can hide the stars on a cloudy night?', 'Clouds', ['Trees', 'Water', 'Sand']],
      ],
      (answer) => `${answer} is the sky fact here.`,
    ),
    ...family(
      'k2-sound-loud',
      [
        ['Which one makes a loud sound?', 'A drum', ['A feather', 'A leaf', 'Cotton']],
        ['Which one makes a quiet sound?', 'A whisper', ['A drum', 'Thunder', 'A horn']],
        ['Which one rings?', 'A bell', ['A leaf', 'A rock', 'A sock']],
        ['Which one honks?', 'A car horn', ['A drum', 'A bell', 'A flute']],
        ['Which one chirps?', 'A bird', ['A drum', 'A truck', 'Thunder']],
        ['Which one booms in a storm?', 'Thunder', ['A whisper', 'A leaf', 'A sock']],
        ['What do we use to hear sounds?', 'Our ears', ['Our eyes', 'Our nose', 'Our toes']],
        ['Which one plays music?', 'A radio', ['A rock', 'A leaf', 'A spoon']],
      ],
      (answer) => `${answer} is the sound clue here.`,
    ),
    ...family(
      'k2-material-feel',
      [
        ['Which one is soft?', 'Cotton', ['A rock', 'Glass', 'Metal']],
        ['Which one is hard?', 'A rock', ['Cotton', 'Wool', 'A sponge']],
        ['Which one is smooth?', 'Glass', ['Sandpaper', 'A pinecone', 'A brick']],
        ['Which one is rough?', 'Sandpaper', ['Glass', 'Silk', 'A mirror']],
        ['Which one soaks up water?', 'A sponge', ['A rock', 'Glass', 'Metal']],
        ['Which one bends easily?', 'A rubber band', ['A rock', 'Glass', 'A coin']],
        ['Which one is see-through?', 'Glass', ['Wood', 'Metal', 'Brick']],
        ['Which one keeps you warm?', 'Wool', ['Ice', 'Glass', 'Sand']],
      ],
      (answer) => `${answer} has that property.`,
    ),
    ...family(
      'k2-animal-body',
      [
        ['Which animal has a long trunk?', 'An elephant', ['A cow', 'A dog', 'A cat']],
        ['Which animal has a very long neck?', 'A giraffe', ['A pig', 'A hen', 'A frog']],
        ['Which animal carries a baby in a pouch?', 'A kangaroo', ['A horse', 'A duck', 'A sheep']],
        ['Which animal has a hard shell?', 'A turtle', ['A rabbit', 'A goat', 'A cat']],
        ['Which animal has black and white stripes?', 'A zebra', ['A cow', 'A pig', 'A dog']],
        ['Which animal has a big mane?', 'A lion', ['A hen', 'A duck', 'A frog']],
        ['Which animal has a hump on its back?', 'A camel', ['A dog', 'A cat', 'A hen']],
        ['Which animal has antlers?', 'A deer', ['A cow', 'A pig', 'A sheep']],
        ['Which animal swims with flippers?', 'A penguin', ['A cow', 'A cat', 'A hen']],
      ],
      (answer) => `${answer} has that body part.`,
    ),
    ...family(
      'k2-pet-care',
      [
        ['What does a pet need every day?', 'Fresh water', ['Candy', 'Soda', 'Ice cream']],
        ['What should you give a dog every day?', 'Food and water', ['Candy', 'Juice', 'Gum']],
        ['What should you do when a pet is sick?', 'Take it to a vet', ['Give it candy', 'Leave it alone', 'Wash it in soap']],
        ['How should you touch a pet?', 'Gently', ['Roughly', 'By its tail', 'By its ears']],
        ['What should a cat have to scratch?', 'A scratching post', ['The sofa', 'A window', 'A book']],
        ['What should you never feed a dog?', 'Chocolate', ['Water', 'Dog food', 'Rice']],
        ['What does a pet fish need in its bowl?', 'Clean water', ['Sand only', 'Bread', 'Milk']],
        ['What should you do before you hold a new pet?', 'Ask a grown-up', ['Run away', 'Shout', 'Hide']],
      ],
      (answer) => `${answer} is how you care for a pet.`,
    ),
    ...family(
      'k2-plant-needs',
      [
        ['What happens to a plant that gets no water?', 'It wilts', ['It grows taller', 'It turns into a rock', 'It flies away']],
        ['What do leaves use to make food?', 'Light', ['Sand', 'Stones', 'Plastic']],
        ['What do roots hold?', 'The plant in the soil', ['The leaves in the air', 'The flower open', 'The seeds in a bag']],
        ['What part of a plant is usually green?', 'The leaves', ['The roots', 'The soil', 'The pot']],
        ['What happens to a plant kept in a dark closet?', 'It stops growing', ['It grows faster', 'It turns into a tree', 'It makes fruit']],
        ['Which part of a plant makes seeds?', 'The flower', ['The roots', 'The stem', 'The soil']],
        ['What do plants take from the soil?', 'Water', ['Sand', 'Plastic', 'Glass']],
        ['What happens when a plant is given too much water?', 'Its roots can rot', ['It grows wings', 'It turns blue', 'It becomes a rock']],
      ],
      (answer) => `${answer} is what the plant does.`,
    ),
    ...family(
      'k2-earth-ground',
      [
        ['What is under the grass in a yard?', 'Soil', ['Clouds', 'Snow', 'Glass']],
        ['What do we call the ground we walk on?', 'The earth', ['The sky', 'The moon', 'A cloud']],
        ['Which one comes from a rock?', 'Sand', ['Milk', 'Wool', 'Bread']],
        ['What do you get when soil and water mix?', 'Mud', ['Ice', 'Salt', 'Sugar']],
        ['Where does sand often come from?', 'Rocks worn down', ['Trees', 'Clouds', 'Bees']],
        ['Which one is a very small rock?', 'A pebble', ['A leaf', 'A feather', 'A petal']],
        ['What grows in soil?', 'Plants', ['Stars', 'Clouds', 'Glass']],
        ['Which one is soil?', 'The dark dirt in a garden', ['A cloud in the sky', 'A rock on a path', 'A leaf on a tree']],
      ],
      (answer) => `${answer} is the earth fact here.`,
    ),
  ]
}
