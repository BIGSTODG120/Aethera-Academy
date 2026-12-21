// Health & body: sleep, hydration, nutrition, hygiene, first aid, immunity and
// the everyday habits that keep a kid safe and strong.

import { draft, numeric, type Draft } from './core'
import { healthLiteracy } from './health-literacy'

const FOOD_GROUPS = ['Fruit', 'Vegetables', 'Grains', 'Protein', 'Dairy', 'Protein and vegetables']

const FOODS: [string, string][] = [
  ['an apple', 'Fruit'],
  ['a banana', 'Fruit'],
  ['an orange', 'Fruit'],
  ['grapes', 'Fruit'],
  ['strawberries', 'Fruit'],
  ['watermelon', 'Fruit'],
  ['blueberries', 'Fruit'],
  ['a mango', 'Fruit'],
  ['broccoli', 'Vegetables'],
  ['a carrot', 'Vegetables'],
  ['spinach', 'Vegetables'],
  ['corn', 'Vegetables'],
  ['a bell pepper', 'Vegetables'],
  ['a potato', 'Vegetables'],
  ['cucumber', 'Vegetables'],
  ['green beans', 'Vegetables'],
  ['rice', 'Grains'],
  ['bread', 'Grains'],
  ['oats', 'Grains'],
  ['pasta', 'Grains'],
  ['a tortilla', 'Grains'],
  ['cereal', 'Grains'],
  ['quinoa', 'Grains'],
  ['an egg', 'Protein'],
  ['chicken', 'Protein'],
  ['beans', 'Protein and vegetables'],
  ['fish', 'Protein'],
  ['tofu', 'Protein'],
  ['lentils', 'Protein and vegetables'],
  ['turkey', 'Protein'],
  ['peanut butter', 'Protein'],
  ['milk', 'Dairy'],
  ['cheese', 'Dairy'],
  ['yogurt', 'Dairy'],
  ['cottage cheese', 'Dairy'],
]

const NUTRIENTS = ['Calcium', 'Vitamin C', 'Iron', 'Fiber', 'Vitamin A', 'Potassium', 'Protein', 'Omega-3 fats']

// Food contains many nutrients. Ask about a specific role, not which of
// several real nutrients a food is vaguely "best known for".
const NUTRIENT_ROLES: Record<string, string> = {
  Calcium: 'is the main mineral stored in bones and teeth',
  'Vitamin C': 'is the vitamin needed to make collagen and help absorb iron',
  Iron: 'is the mineral in hemoglobin that helps carry oxygen in blood',
  Fiber: 'is plant material that helps add bulk to stools',
  'Vitamin A': 'is the vitamin needed for normal vision, including in dim light',
  Potassium: 'is an electrolyte mineral that helps nerves and muscles work',
  Protein: 'is made of amino acids used to build and repair body tissues',
  'Omega-3 fats': 'are a family of unsaturated fats that includes ALA, EPA and DHA',
}

const NUTRIENT_FOODS: [string, string][] = [
  ['milk', 'Calcium'],
  ['cheese', 'Calcium'],
  ['yogurt', 'Calcium'],
  ['an orange', 'Vitamin C'],
  ['a bell pepper', 'Vitamin C'],
  ['strawberries', 'Vitamin C'],
  ['spinach', 'Iron'],
  ['lentils', 'Iron'],
  ['beans', 'Fiber'],
  ['oats', 'Fiber'],
  ['a sweet potato', 'Vitamin A'],
  ['carrots', 'Vitamin A'],
  ['a banana', 'Potassium'],
  ['a potato', 'Potassium'],
  ['salmon', 'Omega-3 fats'],
  ['walnuts', 'Omega-3 fats'],
  ['eggs', 'Protein'],
  ['chicken', 'Protein'],
]

const BODY_PARTS = ['Heart', 'Lungs', 'Stomach', 'Small intestine', 'Large intestine', 'Kidneys', 'Brain', 'Liver', 'Skin', 'Bones']

const ORGAN_FACTS: [string, string][] = [
  ['Which body part pumps blood around your body?', 'Heart'],
  ['Which body part takes oxygen from the air and puts it into your blood?', 'Lungs'],
  ['Which body part churns food with acid after you swallow?', 'Stomach'],
  ['Which body part absorbs most of the nutrients from your food?', 'Small intestine'],
  ['Which body part takes water back out of leftover food?', 'Large intestine'],
  ['Which body parts clean waste out of your blood and make urine?', 'Kidneys'],
  ['Which body part is the control center that sends signals everywhere?', 'Brain'],
  ['Which body part cleans your blood and stores energy as glycogen?', 'Liver'],
  ['Which body part forms a protective covering over your body?', 'Skin'],
  ['Which body part is the hard frame that holds you upright?', 'Bones'],
]

const SYSTEMS = ['Circulatory', 'Respiratory', 'Digestive', 'Nervous', 'Skeletal', 'Muscular', 'Immune', 'Endocrine']

const SYSTEM_FACTS: [string, string][] = [
  ['Which system carries blood around the body?', 'Circulatory'],
  ['Which system brings oxygen into the body?', 'Respiratory'],
  ['Which system breaks food down into nutrients?', 'Digestive'],
  ['Which system sends electrical signals?', 'Nervous'],
  ['Which system is the frame of bones?', 'Skeletal'],
  ['Which system moves the body?', 'Muscular'],
  ['Which system fights infection?', 'Immune'],
  ['Which system makes hormones?', 'Endocrine'],
]

interface Fact {
  prompt: string
  answer: string
  wrong: [string, string, string]
  why: string
}

// Hand-written multiple choice: every option is plausible for its question.
const FACTS: Fact[] = [
  {
    prompt: 'For at least how long should you scrub your hands with soap?',
    answer: '20 seconds',
    wrong: ['2 seconds', '1 minute', '5 minutes'],
    why: 'Twenty seconds of scrubbing lifts germs off the skin and down the drain.',
  },
  {
    prompt: 'Where should you sneeze or cough if you have no tissue?',
    answer: 'Into your elbow',
    wrong: ['Into your hands', 'Straight ahead', 'Onto your sleeve cuff'],
    why: 'Your elbow traps droplets and keeps your hands clean for everything you touch.',
  },
  {
    prompt: 'How many times a day should you brush your teeth?',
    answer: 'Twice',
    wrong: ['Once', 'Four times', 'Every other day'],
    why: 'Morning and bedtime brushing clears plaque before it hardens.',
  },
  {
    prompt: 'How long should you brush your teeth each time?',
    answer: '2 minutes',
    wrong: ['10 seconds', '5 minutes', '30 seconds'],
    why: 'Two minutes gives you time to reach every surface of every tooth.',
  },
  {
    prompt: 'Which item is safe to share with a friend?',
    answer: 'A library book',
    wrong: ['A toothbrush', 'A water bottle', 'A straw'],
    why: 'A book can be shared without sharing saliva. Wash your hands before eating after handling shared objects.',
  },
  {
    prompt: 'How often should you replace your toothbrush?',
    answer: 'Every 3 months',
    wrong: ['Every week', 'Once a year', 'Only when it is lost'],
    why: 'Replace a toothbrush about every three to four months, or sooner if its bristles are frayed.',
  },
  {
    prompt: 'What should you always do after using the bathroom?',
    answer: 'Wash your hands with soap',
    wrong: ['Rinse your mouth', 'Comb your hair', 'Change your socks'],
    why: 'Soap and water remove the germs that cause stomach illness.',
  },
  {
    prompt: 'What should you do before you eat a snack?',
    answer: 'Wash your hands',
    wrong: ['Wipe them on your shirt', 'Blow on them', 'Nothing'],
    why: 'Food goes from your hands to your mouth, so clean hands keep germs out.',
  },
  {
    prompt: 'What is the best way to dry your hands after washing?',
    answer: 'A clean towel or air dryer',
    wrong: ['Your jeans', 'A shared cloth', 'Shaking them dry'],
    why: 'Damp hands pick up germs again; a clean towel or dryer finishes the job.',
  },
  {
    prompt: 'When should you wash your hands while cooking?',
    answer: 'Before you start and after touching raw meat',
    wrong: ['Only at the end', 'Only if they look dirty', 'Never, if you use utensils'],
    why: 'Raw meat juices carry bacteria that must not reach other food.',
  },
  {
    prompt: 'What SPF should everyday sunscreen have at minimum?',
    answer: 'SPF 30',
    wrong: ['SPF 5', 'SPF 15', 'SPF 100'],
    why: 'SPF 30 blocks about 97% of burning UVB rays when applied properly.',
  },
  {
    prompt: 'When should you reapply sunscreen after swimming or towel drying?',
    answer: 'Right away, following the label',
    wrong: ['Once a day', 'Every 8 hours', 'Only at noon'],
    why: 'Reapply right after swimming or towel drying, and at least every two hours outdoors. Ask an adult to help and follow the label.',
  },
  {
    prompt: 'When is the sun strongest?',
    answer: '10 a.m. to 4 p.m.',
    wrong: ['6 to 8 a.m.', '8 to 10 p.m.', 'After sunset'],
    why: 'UV rays peak when the sun is high, so that window needs the most protection.',
  },
  {
    prompt: 'Which is the best protection on a bright day?',
    answer: 'Shade, a hat and sunscreen',
    wrong: ['A dark T-shirt only', 'Sunglasses only', 'Nothing, if it is cloudy'],
    why: 'Layers of protection cover the skin that clothing and shade miss.',
  },
  {
    prompt: 'Why drink water on a hot day?',
    answer: 'Sweating loses water your body needs',
    wrong: ['It makes you taller', 'It blocks the sun', 'It replaces sleep'],
    why: 'Sweat cools you by evaporating, and that water has to be replaced.',
  },
  {
    prompt: 'What does a wide-brimmed hat protect?',
    answer: 'Your face, ears and neck',
    wrong: ['Only your nose', 'Only your eyes', 'Only your hands'],
    why: 'Ears and the back of the neck burn easily and are easy to forget.',
  },
  {
    prompt: 'Who should give you medicine?',
    answer: 'A trusted adult who checks the label',
    wrong: ['A friend your age', 'Anyone holding the bottle', 'You, on your own'],
    why: 'An adult can read the dose and confirm it is the right medicine for you.',
  },
  {
    prompt: 'What should you check before taking medicine?',
    answer: 'The dose and who it is for',
    wrong: ['The color of the cap', 'The price', 'The brand logo'],
    why: 'Dose and label are what keep a medicine safe rather than harmful.',
  },
  {
    prompt: 'Should you share prescription medicine?',
    answer: 'Never, even with the same symptoms',
    wrong: ['Yes, if you feel better', 'Yes, if it is half a dose', 'Only with a sibling'],
    why: 'Prescriptions are matched to one person, one condition and one dose.',
  },
  {
    prompt: 'Where should medicine be stored?',
    answer: 'Up high, out of reach or locked',
    wrong: ['On the kitchen counter', 'In a bedside drawer', 'In a school bag'],
    why: 'Locked or high storage keeps young children from taking it by accident.',
  },
  {
    prompt: 'What do you do with expired medicine?',
    answer: 'Give it to an adult to dispose of safely',
    wrong: ['Take it anyway', 'Flush it down the sink', 'Leave it in the cupboard'],
    why: 'Expired medicine can lose strength or change, and needs proper disposal.',
  },
  {
    prompt: 'Can taking too many vitamin supplements be harmful?',
    answer: 'Yes, too much can be harmful',
    wrong: ['No, they are food', 'No, they are water', 'Only for adults'],
    why: 'Vitamin supplements have dose limits too. Ask a trusted adult before taking them.',
  },
  {
    prompt: 'What should you do if you are not sure about a dose?',
    answer: 'Ask an adult before taking anything',
    wrong: ['Guess a small amount', 'Take double to be safe', 'Skip it and say nothing'],
    why: 'A wrong dose is the most common medicine mistake, and an adult can check it.',
  },
  {
    prompt: 'What are viruses unable to do on their own?',
    answer: 'Reproduce without a host cell',
    wrong: ['Carry genetic material', 'Change over time', 'Spread between people'],
    why: 'A virus needs a living cell to copy itself, which is why it makes you sick.',
  },
  {
    prompt: 'What do vaccines do?',
    answer: 'Train your immune system to recognize a germ',
    wrong: ['Kill every germ in your body', 'Replace your blood', 'Cure every illness'],
    why: 'A vaccine shows your immune system the germ early so it can respond fast later.',
  },
  {
    prompt: 'What does a fever help your body do?',
    answer: 'Fight an infection',
    wrong: ['Cool you down', 'Grow taller', 'Digest food'],
    why: 'A higher temperature makes it harder for many germs to multiply.',
  },
  {
    prompt: 'Do antibiotics cure viral infections?',
    answer: 'No, they only work on bacteria',
    wrong: ['Yes, all of them', 'Yes, if the dose is doubled', 'Only for children'],
    why: 'Antibiotics attack bacterial structures that viruses do not have.',
  },
  {
    prompt: 'Which habit most reduces germ spread?',
    answer: 'Washing hands with soap',
    wrong: ['Wearing a hat', 'Drinking juice', 'Sleeping late'],
    why: 'Hands touch your face and food dozens of times an hour.',
  },
  {
    prompt: 'What carries white blood cells to fight infection?',
    answer: 'Blood',
    wrong: ['Bones', 'Hair', 'Saliva'],
    why: 'White blood cells travel in the bloodstream to wherever the infection is.',
  },
  {
    prompt: 'What supports a strong immune system?',
    answer: 'Sleep, balanced food and movement',
    wrong: ['Skipping meals', 'Staying indoors all day', 'Extra sugar'],
    why: 'Sleep and nutrients are what immune cells are built from.',
  },
  {
    prompt: 'What mineral makes tooth enamel stronger?',
    answer: 'Fluoride',
    wrong: ['Iron', 'Sodium', 'Potassium'],
    why: 'Fluoride binds into enamel and makes it harder for acid to dissolve.',
  },
  {
    prompt: 'What is the sticky film of bacteria on teeth called?',
    answer: 'Plaque',
    wrong: ['Enamel', 'Pulp', 'A cavity'],
    why: 'Plaque is the film that feeds on sugar and produces acid.',
  },
  {
    prompt: 'What happens when plaque feeds on sugar?',
    answer: 'It makes acid that wears enamel',
    wrong: ['It whitens teeth', 'It strengthens gums', 'It makes extra saliva'],
    why: 'Acid from plaque is what starts a cavity.',
  },
  {
    prompt: 'How often should you floss?',
    answer: 'Once a day',
    wrong: ['Once a month', 'Twice a year', 'Only when food is stuck'],
    why: 'Floss reaches the sides of teeth where a brush cannot.',
  },
  {
    prompt: 'How many baby teeth does a child usually have?',
    answer: '20',
    wrong: ['32', '12', '28'],
    why: 'A full set has 20 baby teeth. Most are replaced by adult teeth as a child grows.',
  },
  {
    prompt: 'How many teeth are in a full adult set, including four wisdom teeth?',
    answer: '32',
    wrong: ['20', '28', '40'],
    why: 'That includes four wisdom teeth at the back.',
  },
  {
    prompt: 'What is the hard outer layer of a tooth called?',
    answer: 'Enamel',
    wrong: ['Dentin', 'Pulp', 'The gum line'],
    why: 'Enamel is the hardest tissue in the body and cannot grow back.',
  },
  {
    prompt: 'Which drink is kindest to teeth?',
    answer: 'Water',
    wrong: ['Soda', 'Sweet tea', 'Fruit juice with added sugar'],
    why: 'Plain water has no added sugar and helps rinse the mouth.',
  },
  {
    prompt: 'How many bones does an adult human have?',
    answer: '206',
    wrong: ['300', '106', '150'],
    why: 'Babies start with about 300 bones that fuse into 206 by adulthood.',
  },
  {
    prompt: 'What is the longest bone in the body?',
    answer: 'The femur',
    wrong: ['The tibia', 'The humerus', 'The spine'],
    why: 'The femur is the thigh bone and takes the most load.',
  },
  {
    prompt: 'What is the smallest bone in the body?',
    answer: 'The stirrup',
    wrong: ['The femur', 'A rib', 'The thumb bone'],
    why: 'The stirrup sits in the middle ear and carries sound vibrations.',
  },
  {
    prompt: 'What connects muscle to bone?',
    answer: 'A tendon',
    wrong: ['A ligament', 'Cartilage', 'A nerve'],
    why: 'Tendons pull on bone when a muscle contracts.',
  },
  {
    prompt: 'What connects bone to bone at a joint?',
    answer: 'A ligament',
    wrong: ['A tendon', 'A muscle', 'A vein'],
    why: 'Ligaments hold the joint together while still letting it move.',
  },
  {
    prompt: 'What cushions the ends of bones?',
    answer: 'Cartilage',
    wrong: ['Bone marrow', 'Enamel', 'Fat'],
    why: 'Smooth cartilage lets bones slide without grinding.',
  },
  {
    prompt: 'Which mineral keeps bones strong?',
    answer: 'Calcium',
    wrong: ['Sodium', 'Sugar', 'Copper'],
    why: 'Bones store calcium, and the body borrows it when food runs short.',
  },
  {
    prompt: 'Why do muscles work in pairs?',
    answer: 'One pulls while the other relaxes',
    wrong: ['They need rest', 'They share blood', 'They grow together'],
    why: 'Muscles can only pull, so a second muscle pulls the joint back.',
  },
  {
    prompt: 'What number do you call for a fire, a crime or a medical emergency in the US?',
    answer: '911',
    wrong: ['411', '511', '311'],
    why: '911 reaches police, fire and ambulance dispatchers.',
  },
  {
    prompt: 'What should you give the emergency operator first?',
    answer: 'Your location and what is happening',
    wrong: ['Your name and grade', 'Your favorite food', 'The time'],
    why: 'Help cannot come until the dispatcher knows where to send it.',
  },
  {
    prompt: 'What should you do if you smell gas at home?',
    answer: 'Leave the building and call for help',
    wrong: ['Light a match to check', 'Turn on the oven', 'Switch on a fan'],
    why: 'A spark can ignite gas, so get out first and call from outside.',
  },
  {
    prompt: 'You are a child and a pan catches fire. What should you do?',
    answer: 'Move away, alert an adult and get outside if needed',
    wrong: ['Throw water on it', 'Carry it outside', 'Blow on it'],
    why: 'Children should move away and get an adult. Never put water on an oil fire; leave and call 911 from outside if it is not safe.',
  },
  {
    prompt: 'You are indoors during an earthquake. Where can you take cover?',
    answer: 'Under a sturdy table, away from windows',
    wrong: ['In a doorway', 'On a balcony', 'Next to a window'],
    why: 'Drop, cover and hold on under a sturdy table if one is nearby. Stay away from windows.',
  },
  {
    prompt: 'What should you do if you are lost in a store?',
    answer: 'Stay put and tell a worker at the counter',
    wrong: ['Run outside', 'Hide in the racks', 'Walk to the parking lot'],
    why: 'Staying in one place makes you findable and a worker can page your adult.',
  },
]

const FIRST_AID = [
  'Wash it with soap and water, then cover it with a clean bandage.',
  'Sit up, lean slightly forward and pinch the soft part of the nose.',
  'Cool it under cool running water for about 20 minutes.',
  'Encourage them to keep coughing and call an adult right away.',
  'Rest it, apply a cold pack, wrap it snugly and raise it up.',
  'Scrape the stinger out with a card and wash the area.',
  'Rest, sip fluids and tell an adult so they can check the temperature.',
  'Call 911 if they do not wake promptly, check breathing and follow the dispatcher.',
  'Call poison control and do not make them throw up.',
  'Rinse the eye with clean water and let them blink.',
  'Wash it, pull the splinter out with clean tweezers, then cover it.',
  'Move them to shade, loosen clothing, sip water and cool the skin.',
]

const FIRST_AID_WHY = [
  'Clean water removes dirt and germs before the cut can get infected.',
  'Leaning forward keeps blood out of the throat; pinching presses the bleeding point.',
  'Cooling water carries heat out of the skin and limits the damage.',
  'A cough means air is still moving, so keep them coughing and get an adult.',
  'Rest, cold and compression reduce swelling in the first 24 hours.',
  'Removing the stinger stops more venom going in.',
  'Fluids and rest help, but a high fever needs an adult to check it.',
  'An unresponsive person needs urgent help. An adult checks breathing and follows the 911 dispatcher, including CPR if instructed.',
  'Poison control gives the exact steps for that specific substance.',
  'Clean water flushes particles out without scratching the eye.',
  'Clean tweezers remove the splinter before the skin closes over it.',
  'Get an adult and cool the person. Confusion, fainting or worsening symptoms need 911; do not give drinks to someone who is not fully alert.',
]

const FIRST_AID_CASES = [
  'a small cut on the finger',
  'a nosebleed that just started',
  'a minor burn from a hot pan',
  'a friend who is choking but can still cough',
  'a twisted ankle',
  'a bee sting on the arm',
  'a fever of 38.5 °C',
  'fainted',
  'swallowed pills from a bottle',
  'dust in the eye',
  'a splinter in the palm',
  'dizziness after playing in the heat',
]

export function buildHealth(): Draft[] {
  const out: Draft[] = healthLiteracy()

  // Heart rate.
  for (const bpm of [60, 70, 75, 80, 90, 100, 110, 120]) {
    for (const minutes of [2, 5, 10, 15, 20, 30, 45, 60]) {
      out.push(
        numeric(
          `pulse:${bpm}:${minutes}`,
          `A resting heart beats ${bpm} times every minute. How many beats in ${minutes} minutes?`,
          bpm * minutes,
          [bpm, -bpm, 10, -10],
          `${bpm} × ${minutes} = ${bpm * minutes} beats.`,
        ),
      )
    }
  }

  // Breathing rate.
  for (const rate of [12, 14, 16, 18, 20, 24]) {
    for (const minutes of [2, 5, 10, 15]) {
      out.push(
        numeric(
          `breath:${rate}:${minutes}`,
          `A child breathes ${rate} times a minute. How many breaths in ${minutes} minutes?`,
          rate * minutes,
          [rate, -rate, 12, -8],
          `${rate} × ${minutes} = ${rate * minutes} breaths.`,
        ),
      )
    }
  }

  // Sleep.
  for (const hours of [7, 8, 9, 10, 11]) {
    for (const nights of [2, 3, 5, 7, 10, 14, 30]) {
      out.push(
        numeric(
          `sleep:${hours}:${nights}`,
          `You sleep ${hours} hours each night. How many hours of sleep in ${nights} nights?`,
          hours * nights,
          [hours, -hours, 6, -6],
          `${hours} × ${nights} = ${hours * nights} hours.`,
        ),
      )
    }
  }

  // Water.
  for (const glasses of [2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    out.push(
      numeric(
        `water:${glasses}`,
        `A glass holds 250 mL of water. How many milliliters are in ${glasses} glasses?`,
        glasses * 250,
        [250, -250, 500, -100],
        `${glasses} × 250 = ${glasses * 250} mL.`,
      ),
    )
  }
  for (const goal of [6, 7, 8, 9, 10]) {
    for (const drank of [1, 2, 3, 4, 5]) {
      if (drank >= goal) continue
      out.push(
        numeric(
          `waterleft:${goal}:${drank}`,
          `Your goal is ${goal} glasses of water a day. You have had ${drank}. How many more do you need?`,
          goal - drank,
          [1, -1, 2, goal],
          `${goal} − ${drank} = ${goal - drank} more glasses.`,
        ),
      )
    }
  }
  for (const bottles of [2, 4, 6, 8]) {
    out.push(
      numeric(
        `liters:${bottles}`,
        `Each bottle holds 500 mL. How many liters are in ${bottles} bottles?`,
        (bottles * 500) / 1000,
        [1, -1, 2, 4],
        `${bottles} × 500 = ${bottles * 500} mL = ${(bottles * 500) / 1000} L.`,
      ),
    )
  }

  // Steps and movement.
  for (const perMinute of [80, 90, 100, 110, 120, 130]) {
    for (const minutes of [5, 10, 15, 20, 30, 45]) {
      out.push(
        numeric(
          `steps:${perMinute}:${minutes}`,
          `You take ${perMinute} steps each minute. How many steps in ${minutes} minutes?`,
          perMinute * minutes,
          [perMinute, -perMinute, 100, -100],
          `${perMinute} × ${minutes} = ${perMinute * minutes} steps.`,
        ),
      )
    }
  }

  // Screen time.
  for (const limit of [30, 45, 60, 90]) {
    for (const days of [3, 5, 7, 10]) {
      out.push(
        numeric(
          `screen:${limit}:${days}`,
          `Screen time is limited to ${limit} minutes a day. How many minutes is that over ${days} days?`,
          limit * days,
          [limit, -limit, 60, -60],
          `${limit} × ${days} = ${limit * days} minutes.`,
        ),
      )
    }
  }

  // Growth.
  for (const height of [98, 104, 110, 116, 122, 128, 134, 140, 146, 152]) {
    for (const growth of [2, 3, 4, 5, 6]) {
      out.push(
        numeric(
          `growth:${height}:${growth}`,
          `A child is ${height} cm tall and grows ${growth} cm this year. What is the new height in cm?`,
          height + growth,
          [growth, -growth, 10, -10],
          `${height} + ${growth} = ${height + growth} cm.`,
        ),
      )
    }
  }

  // Nutrition labels.
  for (const perServing of [4, 6, 8, 10, 12, 15]) {
    for (const servings of [2, 3, 4, 5]) {
      out.push(
        numeric(
          `sugar:${perServing}:${servings}`,
          `A label lists ${perServing} g of sugar per serving. How many grams of sugar are in ${servings} servings?`,
          perServing * servings,
          [perServing, -perServing, 10, -5],
          `${perServing} × ${servings} = ${perServing * servings} g.`,
        ),
      )
    }
  }

  // Handwashing time.
  for (const washes of [4, 5, 6, 8, 10]) {
    out.push(
      numeric(
        `wash:${washes}`,
        `You wash your hands for 20 seconds each time. How many seconds for ${washes} washes?`,
        washes * 20,
        [20, -20, 30, -10],
        `${washes} × 20 = ${washes * 20} seconds.`,
      ),
    )
  }

  // Calories in a snack.
  for (const calories of [40, 60, 80, 100, 120, 150]) {
    for (const count of [2, 3, 4, 5, 6]) {
      out.push(
        numeric(
          `cal:${calories}:${count}`,
          `One snack has ${calories} calories. How many calories are in ${count} snacks?`,
          calories * count,
          [calories, -calories, 50, -25],
          `${calories} × ${count} = ${calories * count} calories.`,
        ),
      )
    }
  }

  // Fruit and vegetable servings.
  for (const goal of [4, 5, 6]) {
    for (const had of [1, 2, 3, 4]) {
      if (had >= goal) continue
      out.push(
        numeric(
          `servings:${goal}:${had}`,
          `The goal is ${goal} servings of fruit and vegetables a day. You have had ${had}. How many more?`,
          goal - had,
          [1, -1, 2, goal],
          `${goal} − ${had} = ${goal - had} more servings.`,
        ),
      )
    }
  }

  // Sugar cubes: 4 g each.
  for (const grams of [12, 16, 20, 24, 28, 32, 36, 40]) {
    out.push(
      numeric(
        `cubes:${grams}`,
        `One sugar cube is 4 g. How many sugar cubes is ${grams} g of sugar?`,
        grams / 4,
        [1, -1, 4, 2],
        `${grams} ÷ 4 = ${grams / 4} sugar cubes.`,
      ),
    )
  }

  // Fever above normal (37 °C).
  for (const temp of [38, 38.5, 39, 39.5, 40]) {
    out.push(
      numeric(
        `fever:${temp}`,
        `Use 37 °C as a reference. A thermometer reads ${temp} °C. How many degrees above that reference is it?`,
        Math.round((temp - 37) * 10) / 10,
        [1, -1, 2, 37],
        `${temp} − 37 = ${Math.round((temp - 37) * 10) / 10} °C above the reference.`,
      ),
    )
  }

  // Exercise minutes per week.
  for (const minutes of [10, 15, 20, 25, 30, 45, 60]) {
    out.push(
      numeric(
        `exercise:${minutes}`,
        `You move for ${minutes} minutes every day. How many minutes of movement in one week?`,
        minutes * 7,
        [minutes, -minutes, 60, -30],
        `${minutes} × 7 = ${minutes * 7} minutes.`,
      ),
    )
  }

  // Food groups.
  for (const [food, group] of FOODS) {
    out.push(
      draft(
        `group:${food}`,
        `Which food group does ${food} belong to?`,
        group,
        FOOD_GROUPS,
        `${food.charAt(0).toUpperCase()}${food.slice(1)} belongs to the ${group.toLowerCase()} group.`,
      ),
    )
  }

  // Nutrients.
  for (const [food, nutrient] of NUTRIENT_FOODS) {
    out.push(
      draft(
        `nutrient:${food}`,
        `Which listed nutrient found in ${food} ${NUTRIENT_ROLES[nutrient]}?`,
        nutrient,
        NUTRIENTS,
        `${nutrient} ${NUTRIENT_ROLES[nutrient]}. ${food.charAt(0).toUpperCase()}${food.slice(1)} contains this nutrient along with others.`,
      ),
    )
  }

  // Organs.
  for (const [prompt, part] of ORGAN_FACTS) {
    out.push(draft(`organ:${prompt}`, prompt, part, BODY_PARTS, `The ${part.toLowerCase()} is the body part that does this job.`))
  }

  // Body systems.
  for (const [prompt, system] of SYSTEM_FACTS) {
    out.push(draft(`system:${prompt}`, prompt, system, SYSTEMS, `The ${system.toLowerCase()} system is the right match here.`))
  }

  // Hand-written health facts with plausible options.
  for (const fact of FACTS) {
    out.push(draft(`fact:${fact.prompt}`, fact.prompt, fact.answer, [...fact.wrong, fact.answer], fact.why))
  }

  // First aid.
  FIRST_AID_CASES.forEach((situation, i) => {
    out.push({ ...draft(`aid:${i}`, `A friend ${i === 7 || i === 8 ? situation : `has ${situation}`}. Get an adult right away. What should the adult help do?`, FIRST_AID[i], FIRST_AID, FIRST_AID_WHY[i]), band: '6-8' })
  })

  return out.map((q) => ({ ...q, band: q.band ?? (/^(nutrient|organ|system):/.test(q.key) ? '6-8' : '3-5') }))
}
