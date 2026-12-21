// Hand-authored K-2 social studies, part two.
//
// Written for a five-to-eight-year-old: family words, manners, being a friend,
// the places in a town, why a rule exists, land and water, maps and the way a
// chore changed. No arithmetic, no digits, and no civics vocabulary above early
// elementary (band-rules.ts lists the words the K-2 band refuses).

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

export function k2SocialMore(): Draft[] {
  return [
    ...table('k2x-family-word', [
      ['What do you call your mother’s mother?', 'Grandmother', ['Aunt', 'Cousin', 'Sister'], 'Your mother’s mother is your grandmother.'],
      ['What do you call your father’s father?', 'Grandfather', ['Uncle', 'Brother', 'Cousin'], 'Your father’s father is your grandfather.'],
      ['What do you call your mother’s sister?', 'Aunt', ['Cousin', 'Sister', 'Grandmother'], 'Your mother’s sister is your aunt.'],
      ['What do you call your father’s brother?', 'Uncle', ['Brother', 'Cousin', 'Grandfather'], 'Your father’s brother is your uncle.'],
      ['What do you call the child of your aunt?', 'Cousin', ['Sister', 'Aunt', 'Neighbor'], 'A cousin is the child of your aunt or uncle.'],
      ['What do you call a girl who shares your parents?', 'Sister', ['Cousin', 'Aunt', 'Friend'], 'A sister is a girl with the same parents as you.'],
      ['What do you call a boy who shares your parents?', 'Brother', ['Cousin', 'Uncle', 'Friend'], 'A brother is a boy with the same parents as you.'],
      ['What do we call the people who care for you at home?', 'Your family', ['Your class', 'Your team', 'Your street'], 'The people who care for you at home are your family.'],
    ]),
    ...family(
      'k2x-manners',
      [
        ['Someone gives you a gift. What do you say?', 'Thank you', ['Please', 'Excuse me', 'Goodbye']],
        ['You want a turn with a toy. What do you say?', 'May I have a turn, please?', ['Give it to me', 'I take it now', 'Move over']],
        ['You bump into someone. What do you say?', 'I am sorry', ['Thank you', 'You are welcome', 'Good night']],
        ['Someone says thank you to you. What do you say?', 'You are welcome', ['Please', 'Excuse me', 'Hello']],
        ['You need to walk past someone. What do you say?', 'Excuse me', ['Look out', 'Move', 'Hurry up']],
        ['You meet a neighbor in the morning. What do you say?', 'Good morning', ['Good night', 'Goodbye', 'See you later']],
        ['A friend is talking. What do you do?', 'Listen and wait your turn', ['Talk over them', 'Walk away', 'Cover your ears']],
        ['You want to join a game. What do you do?', 'Ask to join', ['Grab the ball', 'Push in line', 'Yell at the players']],
      ],
      (answer) => `${answer} is the polite thing to say or do there.`,
    ),
    ...family(
      'k2x-friend',
      [
        ['A friend falls down. What is kind?', 'Ask if they are hurt', ['Laugh at them', 'Walk away', 'Take their toy']],
        ['A new child sits alone. What is kind?', 'Invite them to play', ['Ignore them', 'Point at them', 'Tell them to leave']],
        ['Two friends want the same swing. What is fair?', 'Take turns', ['Push first', 'Keep it all day', 'Hide it']],
        ['A friend looks sad. What is kind?', 'Ask what is wrong', ['Make fun of them', 'Ignore them', 'Shout at them']],
        ['You hurt a friend by mistake. What do you do?', 'Say sorry', ['Blame them', 'Run away', 'Laugh']],
        ['A friend plays in a different way from you. What do you do?', 'Let them play their way', ['Tell them to stop', 'Take their things', 'Laugh at them']],
        ['A friend does well at a game. What do you say?', 'Well done', ['I am better than you', 'It was luck', 'Who cares']],
        ['You want to tell a friend something kind. What is it?', 'You are a good friend', ['You are slow', 'You are wrong', 'You are silly'],],
      ],
      (answer) => `Being a good friend means this: ${answer.toLowerCase()}.`,
    ),
    ...table('k2x-town-place', [
      ['Where do firefighters keep their truck?', 'The fire station', ['The bakery', 'The library', 'The clinic'], 'A fire station is built to hold the fire trucks and the crew.'],
      ['Where do people buy bread and cake?', 'The bakery', ['The fire station', 'The zoo', 'The garage'], 'A bakery bakes bread, cakes and rolls to sell.'],
      ['Where can you see lions and elephants?', 'The zoo', ['The bakery', 'The clinic', 'The garage'], 'A zoo keeps animals from around the world so people can see them.'],
      ['Where do you go when you are very sick?', 'The hospital', ['The library', 'The park', 'The bakery'], 'A hospital helps very sick or hurt people at any hour.'],
      ['Where do many people watch a film on a big screen?', 'The movie theater', ['The bakery', 'The fire station', 'The garage'], 'A movie theater has a huge screen and rows of seats.'],
      ['Where do people go to get a haircut?', 'The barber shop', ['The bakery', 'The clinic', 'The park'], 'A barber shop is where hair is cut and trimmed.'],
      ['Where do people take a car that is broken?', 'The garage', ['The bakery', 'The library', 'The zoo'], 'A garage is where a mechanic fixes a car.'],
      ['Where can you swim indoors when it is cold?', 'The pool', ['The bakery', 'The garage', 'The library'], 'An indoor pool is a place to swim inside a building. Some pools are outdoors.'],
    ]),
    ...family(
      'k2x-rule-why',
      [
        ['Why do we walk in the hallway?', 'So we do not bump into people', ['To be first', 'To make noise', 'To slide']],
        ['Why do we wear a seat belt in a car?', 'So we stay safe in a crash', ['To sit taller', 'To go faster', 'To keep warm']],
        ['Why do we wash our hands before we eat?', 'So germs stay off our food', ['So our hands are wet', 'So we use the soap', 'So we dry them']],
        ['Why do we put our toys away?', 'So no one trips on them', ['So they are hidden', 'So they are lost', 'So they break']],
        ['Why do we take turns talking?', 'So everyone is heard', ['So we finish fast', 'So one person wins', 'So it is quiet']],
        ['Why do we hold the door for the next person?', 'To be kind and keep them safe', ['To slow them down', 'To be first', 'To keep it shut']],
        ['Why do we wear a helmet on a bike?', 'To protect your head', ['To go faster', 'To look older', 'To keep dry']],
        ['Why do we ask before we pet a dog?', 'So the dog is not scared', ['So the dog runs off', 'So the dog barks', 'So the dog jumps']],
      ],
      (answer) => `That is why we follow the rule: ${answer.toLowerCase()}.`,
    ),
    ...table('k2x-landform', [
      ['What is a very high hill called?', 'A mountain', ['A lake', 'A beach', 'A field'], 'A mountain is a very high hill with steep sides.'],
      ['What is a very large body of salt water?', 'The ocean', ['A river', 'A pond', 'A puddle'], 'The ocean is a huge body of salty water.'],
      ['What is water that flows across the land?', 'A river', ['A hill', 'A road', 'A cave'], 'A river flows across land into another river, a lake or the sea.'],
      ['What is land with sand next to water?', 'A beach', ['A forest', 'A desert', 'A farm'], 'A beach is the sand at the edge of the water.'],
      ['What is land with very little rain and much sand?', 'A desert', ['A swamp', 'A forest', 'A lake'], 'A desert gets very little rain. Some deserts are sandy, some are rocky, and some are cold.'],
      ['What is land with water all around it?', 'An island', ['A hill', 'A valley', 'A road'], 'An island is land with water on every side.'],
      ['What is a large area with many trees?', 'A forest', ['A desert', 'A beach', 'A field'], 'A forest is a large area covered in trees.'],
      ['What is low land between two hills called?', 'A valley', ['A mountain', 'A cliff', 'A beach'], 'A valley is the low land between two hills.'],
    ]),
    ...family(
      'k2x-then-now',
      [
        ['Long ago, people kept food cold in an icebox. What do we use now?', 'A refrigerator', ['A candle', 'A wagon', 'A slate']],
        ['Long ago, children wrote on a slate. What do we use now?', 'Paper and pencil', ['A quill only', 'A stone', 'A leaf']],
        ['Long ago, many children walked miles to school. How do many get there now?', 'By bus', ['By horse only', 'By wagon only', 'By boat only']],
        ['Long ago, a letter took weeks to arrive. What can we do now?', 'Send a message by phone', ['Wait for a wagon', 'Send a dove', 'Use a horse']],
        ['Long ago, people made cloth by hand. What makes most cloth now?', 'Machines in a factory', ['Hand looms only', 'Leaves and vines', 'Rope and string']],
        ['Long ago, people used a washboard. What do we use now?', 'A washing machine', ['A river stone', 'A bucket only', 'A broom']],
      ],
      (answer) => `That is how we do it today: ${answer.toLowerCase()}.`,
    ),
    ...table('k2x-map-word', [
      ['On a map, what does a blue line often show?', 'A river', ['A road', 'A house', 'A fence'], 'Maps usually draw rivers as blue lines.'],
      ['On a map, what does a star often mark?', 'An important place', ['A river', 'A sand hill', 'A park bench'], 'A star marks a place you should notice, like a city or a park.'],
      ['Which word tells you a place is close?', 'Near', ['Far', 'Above', 'Below'], 'Near means a short way away.'],
      ['Which word tells you a place is not close?', 'Far', ['Near', 'Inside', 'Under'], 'Far means a long way away.'],
      ['What helps you know what the shapes on a map mean?', 'The key', ['The cover', 'The page number', 'The title only'], 'The key lists what each symbol on the map stands for.'],
      ['Which object is a round model of the whole world?', 'A globe', ['A menu', 'A calendar', 'A letter'], 'A globe is a round model of the whole world.'],
    ]),
    ...family(
      'k2x-job-more',
      [
        ['Who bakes bread in a bakery?', 'A baker', ['A dentist', 'A pilot', 'A judge']],
        ['Who flies a plane?', 'A pilot', ['A baker', 'A farmer', 'A plumber']],
        ['Who takes care of your teeth?', 'A dentist', ['A baker', 'A pilot', 'A bus driver']],
        ['Who sells food in a store?', 'A shop clerk', ['A pilot', 'A dentist', 'A farmer']],
        ['Who cuts and styles hair?', 'A barber', ['A baker', 'A pilot', 'A farmer']],
        ['Who builds wooden houses?', 'A carpenter', ['A baker', 'A dentist', 'A pilot']],
        ['Who brings packages to your door?', 'A delivery driver', ['A dentist', 'A baker', 'A pilot']],
      ],
      (answer) => `${answer} does that job.`,
    ),
  ]
}
