// Hand-authored K-2 engineering and making, part two.
//
// Written for a five-to-eight-year-old: tools a child can hold, materials, what
// things are made of, how a ramp or a wheel helps, and building that stays up.
// No arithmetic, no formulas and none of the terms the K-2 rules refuse
// (gear, torque, beam, joist, circuit, pulley system; see band-rules.ts).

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

export function k2EngineeringMore(): Draft[] {
  return [
    ...family(
      'k2-tool-purpose',
      [
        ['Which tool cuts a piece of wood?', 'A saw', ['A ruler', 'A sponge', 'A cup']],
        ['Which tool holds a bolt while you turn it?', 'A wrench', ['A paintbrush', 'A pencil', 'A comb']],
        ['Which tool makes a small hole in wood?', 'A drill', ['A spoon', 'A book', 'A sock']],
        ['Which tool smooths a rough edge of wood?', 'Sandpaper', ['Tape', 'A cloth', 'A leaf']],
        ['Which tool holds two pieces together while glue dries?', 'A clamp', ['A pillow', 'A curtain', 'A bell']],
        ['Which tool cuts a piece of cloth?', 'Scissors', ['A hammer', 'A ruler', 'A cup']],
        ['Which tool spreads paint on a wall?', 'A brush', ['A fork', 'A key', 'A shoe']],
        ['Which tool digs a hole in the garden?', 'A shovel', ['A plate', 'A pencil', 'A hat']],
        ['Which tool measures how long a board is?', 'A ruler', ['A scale', 'A clock', 'A cup']],
        ['Which tool measures how heavy a box is?', 'A scale', ['A ruler', 'A clock', 'A spoon']],
      ],
      (answer) => `${answer} is the tool made for that job.`,
    ),
    ...family(
      'k2-tool-habit',
      [
        ['What should you do with a sharp tool when you finish?', 'Put it away in its box', ['Leave it on the floor', 'Hand it to a baby', 'Hide it in a bed']],
        ['How should you carry scissors?', 'By the handle, points down', ['By the blades, points up', 'By one finger', 'In your mouth']],
        ['What should you do if a tool breaks?', 'Tell a grown-up', ['Use it anyway', 'Throw it at a wall', 'Glue it to your hand']],
        ['Where does a hammer belong after you use it?', 'In the toolbox', ['On a stair', 'In the sink', 'Under a pillow']],
        ['What should you do before you use a new tool?', 'Ask a grown-up to show you', ['Run with it', 'Take it apart', 'Paint it']],
        ['Why should you keep your workbench clean?', 'So you can find your tools', ['So it looks empty', 'So the wood grows', 'So the glue dries faster']],
        ['What do you do with a hot glue gun?', 'Let a grown-up hold it', ['Grab the tip', 'Put it in your pocket', 'Lick it']],
        ['What should you do with a tool that is too big for you?', 'Ask for a smaller one', ['Use it alone', 'Stand on it', 'Throw it down the stairs']],
        ['What should you do with sawdust on the floor?', 'Sweep it up', ['Leave it', 'Blow it at a friend', 'Put it in your lunch']],
      ],
      (answer) => `${answer} is the safe way to work with tools.`,
    ),
    ...family(
      'k2-material-fit',
      [
        ['Which material is best for a cooking pot?', 'Metal', ['Paper', 'Wool', 'Foam']],
        ['Which material is best for a hammer handle?', 'Wood', ['Glass', 'Paper', 'Ice']],
        ['Which material is best for the pages of a book?', 'Paper', ['Glass', 'Steel', 'Rubber']],
        ['Which material is best for a mirror?', 'Glass', ['Cotton', 'Sand', 'Paper']],
        ['Which material is best for a tire?', 'Rubber', ['Glass', 'Paper', 'Ice']],
        ['Which material is best for a warm winter hat?', 'Wool', ['Metal', 'Glass', 'Stone']],
        ['Which material is best for a toothbrush?', 'Plastic', ['Glass', 'Paper', 'Wool']],
        ['Which solid material is best for a small toy boat that floats without a hollow space?', 'Wood', ['Stone', 'Iron', 'Sand']],
        ['Which material is best for a bag that keeps rain out?', 'Plastic', ['Paper', 'Cotton', 'Cardboard']],
        ['Which material is best for a window in a door?', 'Glass', ['Steel', 'Cotton', 'Cardboard']],
      ],
      (answer) => `${answer} is the right material for that job.`,
    ),
    ...table('k2-made-of', [
      ['Which object uses wood as its main material?', 'A wooden chair', ['A glass jar', 'A cotton sock', 'A steel spoon'], 'The chair is specified as wooden. Chairs can also be made from other materials.'],
      ['Which object uses metal as its main material?', 'A steel spoon', ['A paper book', 'A cotton towel', 'A wax candle'], 'Steel is a metal. This spoon is specified as steel; other spoons can be wooden or plastic.'],
      ['Which object uses glass as its main material?', 'A glass jar', ['A cotton sock', 'A wooden pencil', 'A foam pillow'], 'This jar is specified as glass, which lets light pass through. Other jars can be plastic.'],
      ['Which object uses cloth as its main material?', 'A cotton shirt', ['A metal key', 'A ceramic cup', 'A clay brick'], 'Cotton fabric is cloth that bends with your body.'],
      ['Which object uses paper as its main material?', 'A paper notebook', ['A steel fork', 'A glass window', 'A rubber tire'], 'The notebook pages are paper, printed and bound.'],
      ['Which object uses plastic as its main material?', 'A plastic bottle', ['A leaf', 'A stone', 'A glass cup'], 'This bottle is specified as plastic. Bottles can also be glass or metal.'],
      ['Which object uses rubber as its main material?', 'A rubber tire', ['A glass window', 'A paper book', 'A steel spoon'], 'Rubber helps a tire grip the road and soften bumps.'],
      ['Which object uses brick as its main material?', 'A brick wall', ['A cotton shirt', 'A steel spoon', 'A foam pillow'], 'This wall is specified as brick. Walls can also use wood, stone or other materials.'],
      ['Which object uses wool as its main material?', 'A wool sweater', ['A ceramic cup', 'A steel nail', 'A glass window'], 'This sweater is specified as wool, a fiber from fleece. Other sweaters can use cotton or other fibers.'],
      ['Which object uses cardboard as its main material?', 'A cardboard box', ['A steel fork', 'A glass mirror', 'A cotton sock'], 'This box is specified as cardboard, which is light, stiff and easy to fold.'],
    ]),
    ...family(
      'k2-wheel-roll',
      [
        ['What does a wheel let a heavy box do?', 'Roll', ['Float', 'Fly', 'Grow']],
        ['Why does a cart roll instead of slide?', 'It has wheels', ['It has a handle', 'It is painted', 'It is small']],
        ['What part holds a wheel and lets it spin?', 'An axle', ['A lid', 'A strap', 'A hinge']],
        ['What happens if a wheel is square?', 'It bumps instead of rolling', ['It rolls faster', 'It floats', 'It flies']],
        ['Which one moves on wheels?', 'A skateboard', ['A boat', 'A kite', 'A ladder']],
        ['Where is a wheel on a car?', 'Under the car', ['On the roof', 'Inside the seat', 'On the door handle']],
        ['What makes a wheel turn faster down a hill?', 'The slope', ['The color', 'The size of the seat', 'The paint']],
        ['What does a wagon need to roll?', 'Wheels', ['A lid', 'A sail', 'A mirror']],
      ],
      (answer) => `${answer} is how a wheel helps a load move.`,
    ),
    ...family(
      'k2-ramp-ease',
      [
        ['What can help you move a heavy box up a step?', 'A ramp', ['A cup', 'A pillow', 'A bell']],
        ['Which is easier: lifting a sled or pulling it up a ramp?', 'Pulling it up a ramp', ['Lifting it', 'Pushing it up a wall', 'Throwing it']],
        ['What is a slide at the playground?', 'A ramp', ['A wheel', 'A lever', 'A ladder']],
        ['What does a ramp do for a wheelchair?', 'Lets the chair roll up without a step', ['Makes it louder', 'Makes it colder', 'Makes it heavier']],
        ['If you make a ramp longer and gentler, is a box easier to push?', 'Yes', ['No', 'It stops working', 'It turns into stairs']],
        ['Which way does a ball roll on a ramp?', 'Down', ['Up', 'Sideways', 'It stays still']],
        ['What can a ramp help you load into a truck?', 'A heavy box', ['A song', 'A story', 'A shadow']],
        ['Why do builders use a ramp instead of a ladder for a cart?', 'A cart can roll up a ramp', ['A cart can climb a ladder', 'A ramp is louder', 'A ramp is colder']],
      ],
      (answer) => `${answer} is the ramp doing its job.`,
    ),
    ...family(
      'k2-join-it',
      [
        ['What do you use to sew a button on?', 'A needle and thread', ['Glue', 'Tape', 'A nail']],
        ['What closes the front of a jacket?', 'A zipper', ['A hinge', 'A wheel', 'A spring']],
        ['What holds two pieces of cloth together without sewing?', 'A safety pin', ['A nail', 'A screw', 'A brick']],
        ['What joins two sheets of paper in a book?', 'A staple', ['A screw', 'A wheel', 'A button']],
        ['What holds a door and lets it swing?', 'A hinge', ['A nail', 'A zipper', 'A wheel']],
        ['What do you tie to hold two ends together?', 'A knot', ['A hole', 'A nail', 'A picture']],
        ['What sticks paper to a wall and peels off again?', 'Tape', ['Nails', 'Screws', 'Staples']],
        ['Which of these does not stick?', 'A nail', ['Tape', 'Glue', 'A sticker']],
        ['What holds a button on a shirt?', 'Thread', ['Water', 'Sand', 'Paint']],
      ],
      (answer) => `${answer} is the part that does the joining.`,
    ),
    ...family(
      'k2-steady-build',
      [
        ['Why do chairs have four legs?', 'To stand steady', ['To look tall', 'To hold paint', 'To roll away']],
        ['Why is a wide base better for a tower?', 'It spreads the weight', ['It looks nicer', 'It uses more glue', 'It is taller']],
        ['Which shape keeps its shape when you push its corners?', 'A triangle', ['A circle', 'A star', 'A heart']],
        ['Why does folded paper hold more weight than flat paper?', 'It is stiffer', ['It is wetter', 'It is smaller', 'It is softer']],
        ['What makes a tall stack fall?', 'A narrow base', ['A wide base', 'A level floor', 'A heavy bottom']],
        ['What holds a sandcastle together?', 'Damp sand', ['Dry sand', 'Loose gravel', 'Leaves']],
        ['Which is stronger: a flat sheet or a folded sheet?', 'A folded sheet', ['A flat sheet', 'A torn sheet', 'A wet sheet']],
        ['What should you check before you stack blocks?', 'That the floor is flat', ['That the room is dark', 'That the blocks are cold', 'That the blocks are wet']],
        ['What happens to a tower on a bumpy floor?', 'It wobbles', ['It rolls', 'It floats', 'It grows']],
      ],
      (answer) => `${answer} is what keeps a build standing.`,
    ),
    ...family(
      'k2-take-apart',
      [
        ['What do you do before you take a toy apart?', 'Ask a grown-up', ['Glue it shut', 'Hide the screws', 'Run away']],
        ['Where do you keep the screws while you work?', 'In a small cup', ['On the floor', 'In your mouth', 'In the sink']],
        ['What helps you put something back together?', 'A picture of how it looked', ['A story', 'A song', 'A snack']],
        ['What tool opens a toy held by screws?', 'A screwdriver', ['A spoon', 'A ruler', 'A cup']],
        ['What do you do if a part is left over?', 'Ask a grown-up where it goes', ['Throw it away', 'Eat it', 'Glue it to the table']],
        ['Why do we take a broken toy apart?', 'To see how it works', ['To make it heavier', 'To paint it', 'To hide it']],
        ['What should you do with small parts near a baby?', 'Keep them out of reach', ['Give them to the baby', 'Leave them on the floor', 'Put them in the crib']],
        ['What do you do after you finish fixing something?', 'Test it', ['Hide it', 'Paint it', 'Break it again']],
      ],
      (answer) => `${answer} keeps the parts safe and the work careful.`,
    ),
    ...family(
      'k2-plan-build',
      [
        ['What should a plan for a build show?', 'What the parts look like', ['What snack you want', 'What song to sing', 'What shoes to wear']],
        ['Why do we test a build?', 'To see if it works', ['To make it heavier', 'To make it pretty', 'To make it smaller']],
        ['What do you change if a build falls down?', 'The design', ['The color of the floor', 'The time of day', 'Your shoes']],
        ['What is the first thing to do when you build?', 'Make a plan', ['Paint it', 'Break it', 'Hide it']],
        ['What do you do if two pieces do not fit?', 'Measure and cut again', ['Push harder', 'Glue them anyway', 'Give up']],
        ['Why do we draw a build before we start?', 'To try ideas on paper', ['To use up paper', 'To make it heavy', 'To hide the wood']],
        ['What makes a good build?', 'It does the job and stands up', ['It is the tallest', 'It is the loudest', 'It uses the most glue']],
        ['What do you do with a finished build?', 'Show it and test it', ['Throw it away', 'Hide it', 'Break it']],
      ],
      (answer) => `${answer} is the builder's next step.`,
    ),
    ...family(
      'k2-fix-it',
      [
        ['Your bike tire is flat. What does it need?', 'Air', ['Paint', 'Sand', 'Wax']],
        ['A button falls off your shirt. What do you need?', 'A needle and thread', ['A hammer', 'A saw', 'A drill']],
        ['Your pencil is dull. What do you need?', 'A sharpener', ['A ruler', 'A spoon', 'A cup']],
        ['A page in your book tears. What do you use?', 'Tape', ['Water', 'Sand', 'A nail']],
        ['A chair leg wobbles. What do you check first?', 'The screws', ['The paint', 'The cushion', 'The price']],
        ['Your kite string breaks. What do you need?', 'New string and a knot', ['Glue', 'A nail', 'A wheel']],
        ['A toy wheel falls off. What does it need?', 'A new wheel', ['A new roof', 'A new seat', 'A new paint job']],
        ['Your shoe lace is untied. What do you do?', 'Tie a knot', ['Cut it', 'Glue it', 'Tape it']],
      ],
      (answer) => `${answer} is the fix that problem needs.`,
    ),
    ...family(
      'k2-machine-see',
      [
        ['Which playground toy is a lever?', 'A seesaw', ['A slide', 'A swing', 'A sandbox']],
        ['Which tool helps you cut paper?', 'Scissors', ['A cup', 'A pillow', 'A book']],
        ['Which tool has a wheel and a handle?', 'A wheelbarrow', ['A book', 'A cup', 'A sock']],
        ['Which one is a ramp you can ride?', 'A slide', ['A ladder', 'A swing', 'A bench']],
        ['What does a handle help you do?', 'Hold and carry', ['Fly', 'Float', 'Sing']],
        ['Which one helps you open a can?', 'A can opener', ['A spoon', 'A cup', 'A plate']],
        ['Which tool has many small teeth?', 'A saw', ['A hammer', 'A ruler', 'A brush']],
        ['Which tool turns as it works?', 'A screwdriver', ['A hammer', 'A ruler', 'A brush']],
        ['Which one makes work easier by rolling?', 'A wheel', ['A nail', 'A rope', 'A board']],
      ],
      (answer) => `${answer} is the machine that does that job.`,
    ),
    ...table('k2-build-word', [
      ['What do we call the bottom part a build stands on?', 'The base', ['The top', 'The handle', 'The lid'], 'The base is the bottom: the part that touches the floor and holds the rest up.'],
      ['What do we call a drawing of a build?', 'A plan', ['A story', 'A song', 'A list'], 'A plan shows what you mean to build before you start.'],
      ['What do we call a tool that measures length?', 'A ruler', ['A hammer', 'A brush', 'A clamp'], 'A ruler has marks along its edge for measuring length.'],
      ['What do we call a strong shape with three sides?', 'A triangle', ['A circle', 'A star', 'A heart'], 'A triangle has three sides, and it keeps its shape when pushed.'],
      ['What do we call a person who builds things?', 'A builder', ['A singer', 'A cook', 'A driver'], 'A builder puts materials together to make a structure.'],
      ['What do we call the pieces you use to build?', 'Materials', ['Songs', 'Snacks', 'Shoes'], 'Wood, tape and card are materials: the pieces a build is made from.'],
      ['What do we call a build that does not fall down?', 'Strong', ['Loud', 'Wet', 'Slow'], 'A strong build carries its own weight and stays standing.'],
      ['What do we call the place where you keep tools?', 'A toolbox', ['A fridge', 'A garden', 'A closet'], 'A toolbox keeps tools together, in one safe place.'],
      ['What do we call the part you hold on a tool?', 'The handle', ['The base', 'The blade', 'The lid'], 'The handle is the part you hold, away from the working end.'],
    ]),
    ...family(
      'k2-safety-gear',
      [
        ['What should you wear to keep dust out of your eyes?', 'Goggles', ['A scarf', 'A watch', 'Socks']],
        ['What keeps your hands clean when you paint?', 'Gloves', ['A hat', 'A belt', 'Socks']],
        ['What should you do with long hair near a drill?', 'Tie it back', ['Let it hang', 'Cut it off', 'Put it in glue']],
        ['Why do we wear closed shoes in a workshop?', 'To protect your feet', ['To run faster', 'To look taller', 'To hear better']],
        ['What should you do if you get a splinter?', 'Tell a grown-up', ['Pull it with your teeth', 'Ignore it', 'Cover it with glue']],
        ['What should you wear when you paint?', 'Clothes you can stain', ['A swimsuit', 'A coat and tie', 'New shoes']],
        ['Why must a workbench be steady?', 'So your cut is straight', ['So it is pretty', 'So it is tall', 'So it is loud']],
        ['What should you do with a spilled box of nails?', 'Pick them up right away', ['Walk over them', 'Kick them', 'Leave them']],
        ['What should you do if you do not know how to use a tool?', 'Ask before you try', ['Guess', 'Force it', 'Copy a cartoon']],
      ],
      (answer) => `${answer} keeps your body safe while you build.`,
    ),
    ...family(
      'k2-push-pull',
      [
        ['Which is easier to push: an empty box or a full box?', 'An empty box', ['A full box', 'A heavy box', 'A box of books']],
        ['What makes a heavy box easier to move?', 'Wheels', ['A lid', 'Paint', 'A label']],
        ['What happens when you push a toy car on a rug?', 'It slows down', ['It goes faster', 'It floats', 'It disappears']],
        ['What makes a ball roll farther?', 'A harder push', ['A softer push', 'A cold room', 'A small hand']],
        ['Which needs more force to lift?', 'A heavy bag', ['A light bag', 'A balloon', 'A feather']],
        ['Which surface lets a toy car roll farthest?', 'A smooth floor', ['A thick rug', 'Grass', 'Sand']],
        ['Why is it hard to push a car uphill?', 'You push against the slope', ['The car is painted', 'The road is loud', 'The tires are round']],
        ['What do you use to pull a heavy wagon?', 'A handle and wheels', ['A spoon', 'A cup', 'A book']],
        ['What happens when you push a door?', 'It swings away from you', ['It floats', 'It melts', 'It turns into a wall']],
      ],
      (answer) => `${answer} is what force does here.`,
    ),
  ]
}
