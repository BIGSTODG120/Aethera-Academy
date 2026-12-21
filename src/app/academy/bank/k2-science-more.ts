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

/** A table whose explanation depends on the row, not only on the answer. */
function table(key: string, rows: Array<[string, string, string[], string]>): Draft[] {
  return rows.map(([prompt, answer, wrong, explanation]) => ({
    ...draft(`${key}:${prompt}`, prompt, answer, wrong, explanation),
    band: BAND,
  }))
}

export function k2ScienceMore(): Draft[] {
  return [
    ...family(
      'k2-animal-eat',
      [
        ['What does a cow eat?', 'Grass', ['Fish', 'Meat', 'Stones']],
        ['Which food gives a rabbit fiber?', 'Hay', ['Fish', 'Meat', 'Stones']],
        ['Which food for a cat comes from an animal?', 'Fish', ['Grass', 'Hay', 'Stones']],
        ['What does a horse eat?', 'Hay', ['Fish', 'Meat', 'Stones']],
        ['Which food can a hen eat?', 'Seeds', ['Plastic', 'Glass', 'Sand']],
        ['What does a bear eat?', 'Berries', ['Stones', 'Sand', 'Glass']],
        ['What sweet liquid do honeybees collect from flowers for food?', 'Nectar', ['Grass', 'Meat', 'Stones']],
        ['What does a dog eat?', 'Dog food', ['Stones', 'Sand', 'Leaves']],
        ['What does a goat eat?', 'Leaves', ['Fish', 'Meat', 'Stones']],
      ],
      (answer) => `${answer} is food for that animal.`,
    ),
    ...table('k2-night-sky', [
      ['What do we see in the sky on a clear night?', 'Stars', ['Rain', 'Sand', 'Leaves'], 'Stars are the tiny lights you can see on a clear night.'],
      ['What makes the sky bright during the day?', 'The sun', ['The moon', 'Stars', 'A lamp'], 'The sun lights our daytime sky. The sun is a star, and the moon can sometimes be seen during the day.'],
      ['What do we call the time when the sun is up?', 'Day', ['Night', 'Evening', 'Midnight'], 'Daytime is when the sun is above the horizon.'],
      ['What comes after night?', 'Morning', ['Winter', 'Midnight', 'Evening'], 'After the dark hours comes morning, when the sun rises.'],
      ['When do most people sleep?', 'At night', ['At noon', 'At lunch', 'In the morning'], 'Most people sleep in the dark hours and wake with the sun.'],
      ['What shape is a full moon?', 'A circle', ['A square', 'A triangle', 'A star'], 'A full moon looks round, like a circle.'],
      ['What do we call the tiny lights in the night sky?', 'Stars', ['Boats', 'Leaves', 'Birds'], 'Those points of light are stars, like our sun but very far away.'],
      ['What can hide the stars on a cloudy night?', 'Clouds', ['Trees', 'Water', 'Sand'], 'Clouds sit between you and the stars, so the stars are out of sight.'],
    ]),
    ...table('k2-sound-loud', [
      ['Which one makes a loud sound?', 'A drum', ['A feather', 'A leaf', 'Cotton'], 'A drum can make a loud booming sound when you hit it.'],
      ['Which one makes a quiet sound?', 'A whisper', ['A drum', 'Thunder', 'A horn'], 'A whisper is soft; a drum, thunder and a horn are all loud.'],
      ['Which one rings?', 'A bell', ['A leaf', 'A rock', 'A sock'], 'A bell is made to ring; a leaf, rock and sock just sit there.'],
      ['Which one honks?', 'A car horn', ['A drum', 'A bell', 'A flute'], 'A horn is built to honk; a drum, bell and flute make other sounds.'],
      ['Which one chirps?', 'A bird', ['A drum', 'A truck', 'Thunder'], 'Birds chirp; a drum, a truck and thunder do not.'],
      ['Which one booms in a storm?', 'Thunder', ['A whisper', 'A leaf', 'A sock'], 'Thunder is the loud rumble that comes after lightning.'],
      ['What do we use to hear sounds?', 'Our ears', ['Our eyes', 'Our nose', 'Our toes'], 'Ears catch sound; eyes see, the nose smells, and toes feel.'],
      ['Which one plays music?', 'A radio', ['A rock', 'A leaf', 'A spoon'], 'A radio can play recorded or broadcast music. People can also make rhythms with everyday objects.'],
    ]),
    ...table('k2-material-feel', [
      ['Which one is soft?', 'Cotton', ['A rock', 'Glass', 'Metal'], 'Cotton gives when you press it; rock, glass and metal stay hard.'],
      ['Which one is hard?', 'A rock', ['Cotton', 'Wool', 'A sponge'], 'A rock cannot be squashed; cotton, wool and a sponge can.'],
      ['Which one is smooth?', 'Glass', ['Sandpaper', 'A pinecone', 'A brick'], 'Your hand slides on glass; sandpaper, a pinecone and a brick feel bumpy.'],
      ['Which one is rough?', 'Sandpaper', ['Glass', 'Silk', 'A mirror'], 'Sandpaper is rough on purpose, so it can rub wood smooth.'],
      ['Which one soaks up water?', 'A sponge', ['A rock', 'Glass', 'Metal'], 'A sponge is full of tiny holes that fill with water; rock, glass and metal keep it out.'],
      ['Which one bends easily?', 'A rubber band', ['A rock', 'Glass', 'A coin'], 'Rubber bends and springs back; rock, glass and a coin do not bend.'],
      ['Which one is see-through?', 'Glass', ['Wood', 'Metal', 'Brick'], 'Light passes through glass, so you can see the other side.'],
      ['Which one keeps you warm?', 'Wool', ['Ice', 'Glass', 'Sand'], 'Wool traps the heat your body makes; ice, glass and sand take heat away.'],
    ]),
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
        ['What do leaves catch from the sun to make food?', 'Light', ['Sand', 'Stones', 'Plastic']],
        ['What do roots hold?', 'The plant in the soil', ['The leaves in the air', 'The flower open', 'The seeds in a bag']],
        ['What part of a plant is usually green?', 'The leaves', ['The roots', 'The soil', 'The pot']],
        ['What happens to a green plant kept without light for a long time?', 'It becomes weak and may die', ['It stays healthy', 'It turns into a tree', 'It makes fruit']],
        ['Which part of a flowering plant makes seeds?', 'The flower', ['The roots', 'The stem', 'The soil']],
        ['What do plants take from the soil?', 'Water', ['Sand', 'Plastic', 'Glass']],
        ['What happens when a plant is given too much water?', 'Its roots can rot', ['It grows wings', 'It turns blue', 'It becomes a rock']],
      ],
      (answer) => `${answer} is what the plant does.`,
    ),
    ...table('k2-earth-ground', [
      ['What is under the grass in a yard?', 'Soil', ['Clouds', 'Snow', 'Glass'], 'Grass grows in soil, the dark dirt under the lawn.'],
      ['What do we call the ground we walk on?', 'The earth', ['The sky', 'The moon', 'A cloud'], 'The earth is the ground under your feet, not the sky.'],
      ['Which one comes from a rock?', 'Sand', ['Milk', 'Wool', 'Bread'], 'Sand is rock worn down into tiny pieces.'],
      ['What do you get when soil and water mix?', 'Mud', ['Ice', 'Salt', 'Sugar'], 'Water mixed into soil makes mud.'],
      ['Where does sand often come from?', 'Rocks worn down', ['Trees', 'Clouds', 'Bees'], 'Water and wind wear rock away, and the grit left behind is sand.'],
      ['Which one is a very small rock?', 'A pebble', ['A leaf', 'A feather', 'A petal'], 'A pebble is a small stone; a leaf, feather and petal are not rock.'],
      ['What grows in soil?', 'Plants', ['Stars', 'Clouds', 'Glass'], 'Plants put their roots into soil and grow there.'],
      ['Which one is soil?', 'The dark dirt in a garden', ['A cloud in the sky', 'A rock on a path', 'A leaf on a tree'], 'Soil is the dark dirt a plant grows in.'],
    ]),
  ]
}
