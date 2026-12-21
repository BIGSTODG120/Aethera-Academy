// Hand-authored K-2 money and ownership, part two.
//
// Written for a five-to-eight-year-old: coins and notes a child can name, needs
// and wants, saving, sharing, shops and the people who work in them. Money is
// the one K-2 lab that may use numbers, at or below 25 cents, and it never
// multiplies, divides or asks for percent (band-rules.ts).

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

export function k2MoneyMore(): Draft[] {
  return [
    // What a coin looks like, and who is on it.
    ...table('k2m-coin-face', [
      ['Which coin has a picture of Abraham Lincoln?', 'A penny', ['A nickel', 'A dime', 'A quarter'], 'Abraham Lincoln is on the penny.'],
      ['Which coin has a picture of George Washington?', 'A quarter', ['A penny', 'A nickel', 'A dime'], 'George Washington is on the quarter.'],
      ['Which coin has a picture of Thomas Jefferson?', 'A nickel', ['A penny', 'A dime', 'A quarter'], 'Thomas Jefferson is on the nickel.'],
      ['Which coin has a picture of Franklin Roosevelt?', 'A dime', ['A penny', 'A nickel', 'A quarter'], 'Franklin Roosevelt is on the dime.'],
      ['Which listed U.S. coin has the smallest diameter?', 'A dime', ['A penny', 'A nickel', 'A quarter'], 'A dime is the smallest coin, even though it is worth more than a penny.'],
      ['Which coin is copper-colored?', 'A penny', ['A nickel', 'A dime', 'A quarter'], 'The penny is the copper-colored coin; the others look silver.'],
      ['Which listed U.S. coin is worth the most?', 'A quarter', ['A penny', 'A nickel', 'A dime'], 'A quarter is 25 cents, more than a dime, a nickel or a penny.'],
      ['Which listed U.S. coin is worth the least?', 'A penny', ['A nickel', 'A dime', 'A quarter'], 'A penny is 1 cent, less than a nickel, a dime or a quarter.'],
      ['Which coin would you hand over for 25 cents?', 'A quarter', ['A penny', 'A nickel', 'A dime'], 'A quarter is worth exactly 25 cents.'],
    ]),
    ...family(
      'k2m-coin-more',
      [
        ['Which is worth more, a penny or a nickel?', 'A nickel', ['A penny', 'They are the same', 'Neither one']],
        ['Which is worth more, a nickel or a dime?', 'A dime', ['A nickel', 'They are the same', 'Neither one']],
        ['Which is worth more, a dime or a quarter?', 'A quarter', ['A dime', 'They are the same', 'Neither one']],
        ['Which is worth more, a penny or a quarter?', 'A quarter', ['A penny', 'They are the same', 'Neither one']],
        ['Which is worth more, a nickel or a quarter?', 'A quarter', ['A nickel', 'They are the same', 'Neither one']],
        ['Which is worth more, a penny or a dime?', 'A dime', ['A penny', 'They are the same', 'Neither one']],
        ['Which is worth more, a dime or a nickel?', 'A dime', ['A nickel', 'They are the same', 'Neither one']],
      ],
      (answer) => `${answer} buys more, so it is worth more.`,
    ),
    ...family(
      'k2m-coin-make',
      [
        ['How many nickels make 5 cents?', '1', ['2', '3', '5']],
        ['How many nickels make 20 cents?', '4', ['2', '3', '5']],
        ['How many nickels make 25 cents?', '5', ['2', '4', '10']],
        ['How many nickels make 15 cents?', '3', ['2', '4', '5']],
        ['How many dimes make 20 cents?', '2', ['1', '3', '4']],
        ['How many dimes make 10 cents?', '1', ['2', '5', '10']],
        ['How many quarters make 25 cents?', '1', ['2', '3', '4']],
      ],
      (answer) => `Count the coins until you reach the amount: ${answer}.`,
    ),
    ...table('k2m-money-kind', [
      ['Which of these is paper money?', 'A one-dollar bill', ['A penny', 'A dime', 'A nickel'], 'A bill is printed on paper; pennies, dimes and nickels are metal coins.'],
      ['Which of these is a coin?', 'A nickel', ['A one-dollar bill', 'A five-dollar bill', 'A ten-dollar bill'], 'A nickel is a coin; the bills are paper money.'],
      ['Which of these is worth a dollar?', 'A one-dollar bill', ['A penny', 'A dime', 'A quarter'], 'A one-dollar bill is worth 100 cents, which is a dollar.'],
      ['Which one is not money?', 'A button', ['A penny', 'A nickel', 'A dime'], 'A button is not money; the coins are.'],
      ['Which one can you fold?', 'A one-dollar bill', ['A penny', 'A nickel', 'A quarter'], 'Paper folds; coins are metal and stay flat.'],
      ['Which one is round?', 'A quarter', ['A one-dollar bill', 'A five-dollar bill', 'A ten-dollar bill'], 'A quarter is a round coin; bills are rectangles.'],
      ['Which one is worth more than a quarter?', 'A one-dollar bill', ['A penny', 'A dime', 'A nickel'], 'A dollar is 100 cents, far more than the 25 cents in a quarter.'],
      ['Which one is worth less than a nickel?', 'A penny', ['A dime', 'A quarter', 'A one-dollar bill'], 'A penny is 1 cent, less than the 5 cents in a nickel.'],
    ]),
    ...family(
      'k2m-need',
      [
        ['Which is something you need to live?', 'Water', ['A kite', 'A comic book', 'A video game']],
        ['Which do you need to stay warm?', 'A coat', ['A flag', 'A puzzle', 'A whistle']],
        ['Which is a need?', 'Food', ['A balloon', 'Stickers', 'A toy car']],
        ['Which of these is a want?', 'A bicycle', ['Water', 'Bread', 'A coat']],
        ['Which one is a want?', 'A video game', ['A bed', 'Soap', 'Milk']],
        ['Which of these is a need?', 'A place to sleep', ['A kite', 'A movie ticket', 'A doll']],
        ['Which is a need at school?', 'A pencil', ['A sticker', 'A candy bar', 'A toy car']],
        ['Which is a want at the store?', 'A toy truck', ['Milk', 'Eggs', 'Bread']],
        ['Which do you need to brush your teeth?', 'Toothpaste', ['A crayon', 'A ball', 'A hat']],
        ['Which is a need when it rains?', 'An umbrella', ['A frisbee', 'A beach ball', 'A kite']],
        ['Which of these is a want, not a need?', 'A comic book', ['Water', 'A coat', 'A meal']],
        ['Which one do you need on a cold day?', 'A warm hat', ['A kite', 'A toy whistle', 'A beach ball']],
        ['Which of these is a want for a pet?', 'A new toy mouse', ['Fresh water', 'Pet food', 'A warm bed']],
      ],
      (answer) => `${answer} fits: a need is something a family must have, and a want is something it would like to have.`,
    ),
    ...family(
      'k2m-save',
      [
        ['You want a new book. What is the best way to get it?', 'Save your coins for it', ['Spend them all on candy', 'Throw them away', 'Hide them and forget']],
        ['A birthday card has money inside. What can you do with it?', 'Save some for later', ['Lose it', 'Give it to a stranger', 'Leave it on the bus']],
        ['You have 5 cents and a toy costs 10 cents. What should you do?', 'Keep saving', ['Buy it now', 'Take it for free', 'Stop saving']],
        ['Why put coins in a piggy bank?', 'To keep them safe', ['To lose them', 'To make them dirty', 'To spend them twice']],
        ['You see a toy you want but you have no money. What is a good choice?', 'Wait and save for it', ['Take it home', 'Hide it in your bag', 'Cry until someone buys it']],
        ['Your piggy bank is full. What can you do?', 'Count the coins and save them', ['Throw them out', 'Leave them on the floor', 'Give them to the dog']],
        ['You want two things but can pay for one. What do you do?', 'Choose the one you want most', ['Take both', 'Take neither and leave them', 'Break one']],
        ['You and a friend save for a game together. What helps most?', 'Put a little in the jar each week', ['Spend the jar money now', 'Keep the jar empty', 'Forget the jar']],
        ['You have 12 cents and want a 20-cent game. What do you do?', 'Save 8 more cents', ['Buy it now', 'Spend it on candy', 'Give up']],
        ['You have 3 cents in your pocket. Where does it go?', 'Into your piggy bank', ['On the floor', 'In the trash', 'In the garden']],
        ['You want to buy a gift for a friend. What comes first?', 'Save some money', ['Spend it all today', 'Forget the gift', 'Borrow a gift and keep it']],
      ],
      (answer) => `${answer}, because saving is putting money away for later.`,
    ),
    ...family(
      'k2m-fair',
      [
        ['You and your sister both want the last apple. What is a fair choice?', 'Cut it in half', ['Hide it', 'Eat it fast', 'Throw it away']],
        ['You want the toy your friend is playing with. What do you do?', 'Ask for a turn', ['Grab it', 'Hide it', 'Break it']],
        ['Your friend has no money for the bus. What is kind?', 'Pay for them', ['Laugh at them', 'Walk away', 'Take their bag']],
        ['You find a coin on the floor at school. What is a good choice?', 'Give it to the teacher', ['Keep it and hide it', 'Spend it fast', 'Throw it away']],
        ['You have one candy and your friend has none. What is kind?', 'Share it', ['Eat it slowly in front of them', 'Hide it', 'Throw it away']],
        ['Someone gives you too much change at the store. What is honest?', 'Give it back', ['Keep it', 'Hide it', 'Run out']],
      ],
      (answer) => `${answer} is the fair and honest choice.`,
    ),
    ...table('k2m-work', [
      ['What does a cashier do?', 'Takes payment at a store', ['Flies a plane', 'Grows corn', 'Fixes teeth'], 'A cashier takes your money and gives you change at the checkout.'],
      ['Who bakes bread?', 'A baker', ['A dentist', 'A pilot', 'A farmer'], 'A baker mixes dough and bakes bread in an oven.'],
      ['Who grows food on a farm?', 'A farmer', ['A cashier', 'A nurse', 'A mail carrier'], 'A farmer plants crops and looks after animals.'],
      ['Who brings the mail?', 'A mail carrier', ['A baker', 'A bus driver', 'A librarian'], 'A mail carrier brings letters and parcels to your door.'],
      ['Who helps you find a book?', 'A librarian', ['A plumber', 'A pilot', 'A chef'], 'A librarian keeps the books in order and helps you find one.'],
      ['Who drives a bus?', 'A bus driver', ['A dentist', 'A farmer', 'A cashier'], 'A bus driver steers the bus along its route.'],
      ['Who takes care of you when you are sick?', 'A nurse', ['A baker', 'A mail carrier', 'A librarian'], 'A nurse checks on sick people and helps them get better.'],
      ['Who cooks food in a restaurant?', 'A chef', ['A pilot', 'A cashier', 'A farmer'], 'A chef cooks the food in a restaurant kitchen.'],
      ['Who keeps swimmers safe at a pool?', 'A lifeguard', ['A baker', 'A librarian', 'A mail carrier'], 'A lifeguard watches the water so swimmers stay safe.'],
      ['Who fixes a leaking pipe?', 'A plumber', ['A pilot', 'A baker', 'A librarian'], 'A plumber fixes pipes and faucets that leak.'],
      ['Who cuts your hair?', 'A barber', ['A farmer', 'A bus driver', 'A cashier'], 'A barber cuts and trims hair.'],
      ['Who paints a house?', 'A painter', ['A nurse', 'A chef', 'A librarian'], 'A painter puts paint on walls and houses.'],
    ]),
    ...table('k2m-keep', [
      ['Where can you keep coins so they do not get lost?', 'In a wallet', ['On the floor', 'In the yard', 'Under the couch'], 'A wallet holds coins together, so they stay with you.'],
      ['What is a piggy bank for?', 'Saving coins', ['Baking bread', 'Storing socks', 'Washing dishes'], 'A piggy bank is a safe place to drop coins you are saving.'],
      ['Who keeps money safe at a bank?', 'A bank worker', ['A baker', 'A bus driver', 'A mail carrier'], 'A bank worker looks after money in a locked vault.'],
      ['Why keep money in a wallet?', 'So it stays together', ['So it gets wet', 'So it gets lost', 'So it turns into paper'], 'A wallet keeps notes and coins in one place, so none falls out.'],
      ['Where do you put coins at a checkout?', 'In the cashier\'s hand', ['On the floor', 'In your shoe', 'In the trash'], 'You put the coins into the cashier\'s hand to pay.'],
      ['What helps you know how much money you have?', 'Counting it', ['Hiding it', 'Losing it', 'Spilling it'], 'Counting tells you how much you have.'],
      ['What is a safe place for a family\'s money?', 'A bank', ['A toy box', 'A garden', 'A trash can'], 'A bank has a vault and guards, so money is safer there than in a toy box.'],
      ['Where should you keep a coin in your pocket?', 'In a pocket that zips', ['In an open pocket', 'In your hand', 'On your chair'], 'A zip keeps the coin from falling out.'],
      ['What do you do if you drop a coin outside?', 'Pick it up and put it away', ['Leave it there', 'Kick it away', 'Bury it'], 'Pick it up, so it is not lost.'],
    ]),
    ...family(
      'k2m-price',
      [
        ['Which costs more, a bike or a pencil?', 'A bike', ['A pencil', 'They cost the same', 'Neither costs anything']],
        ['Which costs more, a car or a cup?', 'A car', ['A cup', 'They cost the same', 'Neither costs anything']],
        ['Which costs more, a house or a hat?', 'A house', ['A hat', 'They cost the same', 'Neither costs anything']],
        ['Which costs more, a fridge or a banana?', 'A fridge', ['A banana', 'They cost the same', 'Neither costs anything']],
        ['Which costs more, a phone or a crayon?', 'A phone', ['A crayon', 'They cost the same', 'Neither costs anything']],
        ['Which costs more, a couch or a coin?', 'A couch', ['A coin', 'They cost the same', 'Neither costs anything']],
        ['Which costs more, a school bus or an eraser?', 'A school bus', ['An eraser', 'They cost the same', 'Neither costs anything']],
        ['Which costs more, a watermelon or a grape?', 'A watermelon', ['A grape', 'They cost the same', 'Neither costs anything']],
        ['Which costs more, a mattress or a marker?', 'A mattress', ['A marker', 'They cost the same', 'Neither costs anything']],
        ['Which costs more, a piano or a paper clip?', 'A piano', ['A paper clip', 'They cost the same', 'Neither costs anything']],
        ['Which costs more, a laptop or a lollipop?', 'A laptop', ['A lollipop', 'They cost the same', 'Neither costs anything']],
      ],
      (answer) => `${answer} costs far more than the other thing here.`,
    ),
    ...table('k2m-shop', [
      ['What do you use to carry food at a store?', 'A shopping cart', ['A pillow', 'A bed', 'A bucket'], 'A cart has wheels and a basket, so it carries the food around the store.'],
      ['Who scans your food at the checkout?', 'The cashier', ['The baker', 'The farmer', 'The pilot'], 'The cashier scans each item and takes your payment.'],
      ['What do you get after you pay?', 'A receipt', ['A library card', 'A bus ticket', 'A map'], 'A receipt shows what you bought and what you paid.'],
      ['What do you look at to know a price?', 'The price tag', ['The window', 'The floor', 'The cart'], 'The price tag says how much the item costs.'],
      ['Where do you pay for food?', 'At the checkout', ['In the parking lot', 'At the door', 'In the cart'], 'The checkout is the counter where you pay before you leave.'],
      ['What do you do before you buy a toy?', 'Check the price', ['Break the box', 'Hide it', 'Run out'], 'Look at the price first, so you know if you have enough money.'],
      ['What is a shopping list for?', 'Remembering what to buy', ['Drawing pictures', 'Counting cars', 'Washing dishes'], 'A list reminds you what you came to buy.'],
      ['What do you do with food you do not buy?', 'Put it back on the shelf', ['Leave it on the floor', 'Hide it in a bag', 'Throw it outside'], 'Food you do not buy goes back so the next family can find it.'],
      ['Who helps you at a store?', 'A store worker', ['A pilot', 'A farmer', 'A librarian'], 'A store worker stacks the shelves and helps shoppers.'],
    ]),
    ...family(
      'k2m-give',
      [
        ['What does it mean to share?', 'To let others have some', ['To keep everything', 'To hide things', 'To throw things away']],
        ['A family gives cans to a food drive. Why?', 'To help people who need food', ['To make the cans lighter', 'To fill the trash', 'To play a game']],
        ['Where can you give old toys?', 'To a charity shop', ['In the trash', 'In the street', 'In a lake']],
        ['Why do people give gifts?', 'To be kind', ['To be loud', 'To be late', 'To be messy']],
        ['Your friend is sad. What can you give them?', 'A kind word', ['A push', 'A frown', 'A mess']],
        ['What is a food bank for?', 'Giving food to people who need it', ['Selling toys', 'Fixing bikes', 'Washing cars']],
      ],
      (answer) => `${answer} is what giving is for.`,
    ),
    ...family(
      'k2m-borrow',
      [
        ['You borrow a pencil. What should you do?', 'Give it back when you finish', ['Keep it forever', 'Break it', 'Lose it']],
        ['You borrow a book from the library. When do you return it?', 'On the due date', ['Never', 'After a year', 'When you feel like it']],
        ['Your friend lends you a game. What do you say?', 'Thank you', ['Give me more', 'I lost it', 'It is mine now']],
        ['You break something you borrowed. What is honest?', 'Tell the owner', ['Hide it', 'Blame a friend', 'Throw it away']],
        ['Why is it good to return what you borrow?', 'So the owner can use it again', ['So it gets lost', 'So it stays dirty', 'So nobody finds it']],
        ['You want to use your brother\'s crayons. What do you do first?', 'Ask him', ['Take them', 'Hide them', 'Break them']],
      ],
      (answer) => `${answer} is how borrowing works.`,
    ),
    ...family(
      'k2m-earn',
      [
        ['What does it mean to earn money?', 'To work for it', ['To lose it', 'To hide it', 'To spend it all']],
        ['How can a child earn a little money at home?', 'Do extra chores', ['Take money from a wallet', 'Sell a family toy', 'Keep lost coins']],
        ['Why do grown-ups work?', 'To earn money and help others', ['To sleep', 'To play all day', 'To hide']],
        ['What is a chore?', 'A job you do at home', ['A toy', 'A snack', 'A game']],
        ['Who pays the people who work in a shop?', 'The shop owner', ['The mail carrier', 'The bus driver', 'The librarian']],
        ['Your neighbor pays you for walking their dog. What did you do?', 'Earned money', ['Lost money', 'Found money', 'Borrowed money']],
      ],
      (answer) => `${answer} is what earning means.`,
    ),
    ...family(
      'k2m-dollar',
      [
        ['Whose picture is on a one-dollar bill?', 'George Washington', ['Abraham Lincoln', 'Thomas Jefferson', 'Franklin Roosevelt']],
        ['Which is worth more, a dollar bill or a quarter?', 'A dollar bill', ['A quarter', 'They are the same', 'Neither one']],
        ['Which can buy more, a dollar bill or a penny?', 'A dollar bill', ['A penny', 'They buy the same', 'Neither one']],
      ],
      (answer) => answer === 'George Washington' ? 'The front of a U.S. one-dollar bill shows George Washington. A portrait identifies the bill’s design; the printed dollar amount tells its value.' : 'A dollar is one hundred cents. A quarter is twenty-five cents and a penny is one cent, so the dollar bill has the greater value.',
    ),
  ]
}
