import { futureBands } from './future-bands'
import { moneyLiteracy } from './money-literacy'
// Future skills: money and ownership, cyber defense, and AI literacy.

import { draft, numeric, numericUsd, usd, type Draft } from './core'

const RANGE = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)

export function buildMoney(): Draft[] {
  const out: Draft[] = moneyLiteracy()

  for (const principal of [100, 200, 250, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000, 5000]) {
    for (const rate of [4, 5, 6, 7, 8, 10]) {
      for (const years of [1, 2, 3]) {
        const interest = (principal * rate * years) / 100
        out.push(
          numericUsd(
            `si:${principal}:${rate}:${years}`,
            `You invest ${usd(principal)} at ${rate}% simple interest for ${years} year${years > 1 ? 's' : ''}. How much interest do you earn?`,
            interest,
            [principal, rate, 10, -5],
            `Interest = ${usd(principal)} × ${rate}% × ${years} = ${usd(interest)}.`,
          ),
        )
      }
    }
  }

  for (const principal of [100, 200, 500, 1000]) {
    for (const rate of [5, 10]) {
      for (const years of [1, 2, 3]) {
        const total = Math.round(principal * (1 + rate / 100) ** years * 100) / 100
        out.push(
          numericUsd(
            `ci:${principal}:${rate}:${years}`,
            `You put ${usd(principal)} in an account that grows ${rate}% each year, compounded yearly. What is the balance after ${years} year${years > 1 ? 's' : ''}?`,
            total,
            [principal * (rate / 100) * years, 50, -25],
            `Balance = ${usd(principal)} × (1 + ${rate / 100})^${years} = ${usd(total)}.`,
          ),
        )
      }
    }
  }

  for (const income of [20, 30, 40, 50, 60, 80, 100, 120, 150, 200]) {
    for (const spend of [5, 10, 15, 20, 25, 30]) {
      if (spend >= income) continue
      const saved = income - spend
      out.push(
        numericUsd(
          `budget:${income}:${spend}`,
          `You earn ${usd(income)} a week and spend ${usd(spend)}. How much can you save?`,
          saved,
          [5, -5, 10, income],
          `${usd(income)} − ${usd(spend)} = ${usd(saved)} saved.`,
        ),
      )
    }
  }

  for (const price of [20, 30, 40, 50, 60, 80, 100, 120, 150, 200]) {
    for (const off of [10, 15, 20, 25, 30, 40, 50]) {
      if ((price * off) % 100 !== 0) continue
      const final = price - (price * off) / 100
      out.push(
        numericUsd(
          `final:${price}:${off}`,
          `A ${usd(price)} item is ${off}% off. What is the sale price?`,
          final,
          [10, -10, 5, -5],
          `You save ${usd((price * off) / 100)}, so the price is ${usd(final)}.`,
        ),
      )
    }
  }

  for (const price of [10, 20, 25, 40, 50, 60, 80, 100]) {
    for (const taxRate of [4, 5, 6, 7, 8]) {
      const tax = Math.round(((price * taxRate) / 100) * 100) / 100
      out.push(
        numericUsd(
          `tax:${price}:${taxRate}`,
          `A ${usd(price)} purchase has ${taxRate}% sales tax. How much tax do you pay?`,
          tax,
          [1, -1, 5, -5],
          `${usd(price)} × ${taxRate}% = ${usd(tax)} tax.`,
        ),
      )
    }
  }

  for (const count of [3, 4, 5, 6, 8, 10, 12, 20]) {
    for (const each of [1.5, 2, 2.5, 3, 4]) {
      const total = count * each
      out.push(
        numericUsd(
          `unit:${count}:${each}`,
          `${count} markers cost ${usd(total)}. What is the price of one marker?`,
          each,
          [0.5, -0.5, 1, -1],
          `${usd(total)} ÷ ${count} = ${usd(each)} each.`,
        ),
      )
    }
  }

  for (const goal of [40, 60, 80, 100, 120, 150, 200, 240]) {
    for (const weekly of [5, 10, 15, 20, 25, 30]) {
      if (goal % weekly !== 0) continue
      const weeks = goal / weekly
      out.push(
        numeric(
          `goal:${goal}:${weekly}`,
          `You save $${weekly} a week toward a $${goal} goal. How many weeks will it take?`,
          weeks,
          [1, -1, 2, weekly],
          `$${goal} ÷ $${weekly} = ${weeks} weeks.`,
        ),
      )
    }
  }

  for (const rate of [8, 9, 10, 11, 12, 15, 18, 20]) {
    for (const hours of [3, 4, 5, 6, 8, 10]) {
      out.push(
        numericUsd(
          `wage:${rate}:${hours}`,
          `You earn ${usd(rate)} an hour and work ${hours} hours. What is your gross pay before deductions?`,
          rate * hours,
          [rate, -rate, 10, hours],
          `${usd(rate)} × ${hours} = ${usd(rate * hours)}.`,
        ),
      )
    }
  }

  for (const cost of [5, 8, 10, 12, 15, 20, 25, 30]) {
    for (const price of [10, 15, 20, 25, 30, 40, 50, 60]) {
      if (price <= cost) continue
      out.push(
        numericUsd(
          `profit:${cost}:${price}`,
          `You make a bracelet for ${usd(cost)} and sell it for ${usd(price)}. What is your profit?`,
          price - cost,
          [2, -2, cost, 5],
          `${usd(price)} − ${usd(cost)} = ${usd(price - cost)} profit.`,
        ),
      )
    }
  }

  const NEEDS: [string, string][] = [
    ['A winter coat', 'Need'],
    ['A new video game', 'Want'],
    ['Drinking water', 'Need'],
    ['Designer sneakers', 'Want'],
    ['Medicine for an illness', 'Need'],
    ['A streaming subscription', 'Want'],
    ['A safe place to live', 'Need'],
    ['A collectible card', 'Want'],
    ['Food for the week', 'Need'],
    ['A second skateboard', 'Want'],
    ['Electricity at home', 'Need'],
    ['Concert tickets', 'Want'],
  ]
  for (const [item, answer] of NEEDS) {
    out.push(
      draft(
        `need:${item}`,
        `Is “${item}” a need or a want?`,
        answer,
        ['Need', 'Want', 'Both', 'Neither'],
        `${item} is a ${answer.toLowerCase()}.`,
      ),
    )
  }

  const MONEY_TERMS: [string, string][] = [
    ['What is a budget?', 'A plan for income and spending'],
    ['What is debt?', 'Money you owe'],
    ['What is interest?', 'Money paid for borrowing money or earned on savings'],
    ['What is a savings account?', 'A bank account for keeping money safe'],
    ['What is a credit score?', 'A number showing how reliably you repay debt'],
    ['What is insurance?', 'An agreement that covers specified financial losses'],
    ['What is a stock?', 'A share of ownership in a company'],
    ['What is a dividend?', 'A share of profit paid to shareholders'],
    ['What is inflation?', 'A general rise in prices over time'],
    ['What is a scam?', 'A trick to steal money or information'],
  ]
  for (const [question, answer] of MONEY_TERMS) {
    out.push(
      draft(
        `term:${question}`,
        question,
        answer,
        MONEY_TERMS.map((row) => row[1]),
        `The answer is: ${answer}.`,
      ),
    )
  }

  // Tips at a restaurant.
  for (const bill of [10, 15, 20, 25, 30, 40, 50, 60, 80, 100]) {
    for (const percent of [10, 15, 18, 20, 25]) {
      const tip = Math.round(((bill * percent) / 100) * 100) / 100
      out.push(
        numericUsd(
          `tip:${bill}:${percent}`,
          `The bill is ${usd(bill)}. How much is a ${percent}% tip?`,
          tip,
          [1, -1, 5, -5],
          `${usd(bill)} × ${percent}% = ${usd(tip)}.`,
        ),
      )
    }
  }

  // Monthly budget left over.
  for (const income of [800, 1000, 1200, 1500, 1800, 2000, 2400, 3000]) {
    for (const rent of [300, 400, 500, 600, 700, 800]) {
      for (const food of [100, 150, 200, 250]) {
        if (rent + food >= income) continue
        const left = income - rent - food
        out.push(
          numericUsd(
            `monthly:${income}:${rent}:${food}`,
            `A family earns ${usd(income)} a month, pays ${usd(rent)} rent and ${usd(food)} for food. How much is left?`,
            left,
            [10, -10, 50, -50],
            `${usd(income)} − ${usd(rent)} − ${usd(food)} = ${usd(left)}.`,
          ),
        )
      }
    }
  }

  // Weekly savings to yearly.
  for (const weekly of [2, 5, 10, 15, 20, 25, 30, 40, 50]) {
    out.push(
      numericUsd(
        `yearly:${weekly}`,
        `You save ${usd(weekly)} every week. How much is that in a year (52 weeks)?`,
        weekly * 52,
        [10, -10, 52, 100],
        `${usd(weekly)} × 52 = ${usd(weekly * 52)}.`,
      ),
    )
  }

  // Percent saved of a budget.
  for (const income of [50, 80, 100, 120, 150, 200, 250, 300]) {
    for (const saved of [10, 20, 25, 30, 40, 50]) {
      if (saved >= income) continue
      const percent = Math.round((saved / income) * 100)
      out.push(
        numeric(
          `pctsave:${income}:${saved}`,
          `You earn $${income} and save $${saved}. What percent of your income do you save?`,
          percent,
          [5, -5, 10, 1],
          `$${saved} ÷ $${income} × 100 = ${percent}%.`,
        ),
      )
    }
  }

  // Counting coins.
  for (const quarters of [1, 2, 3, 4]) {
    for (const dimes of [1, 2, 3, 4, 5]) {
      for (const nickels of [1, 2, 3]) {
        const total = quarters * 0.25 + dimes * 0.1 + nickels * 0.05
        out.push(
          numericUsd(
            `coins:${quarters}:${dimes}:${nickels}`,
            `You have ${quarters} quarter${quarters > 1 ? 's' : ''}, ${dimes} dime${dimes > 1 ? 's' : ''} and ${nickels} nickel${nickels > 1 ? 's' : ''}. How much money is that?`,
            Math.round(total * 100) / 100,
            [0.1, -0.1, 0.25, -0.25],
            `${usd(quarters * 0.25)} + ${usd(dimes * 0.1)} + ${usd(nickels * 0.05)} = ${usd(total)}.`,
          ),
        )
      }
    }
  }

  return out.map((q) => ({
    ...q,
    band: q.band ?? (q.key.startsWith('ci:') ? '9-12' : /^(budget|unit|goal|coins|monthly|yearly|need):/.test(q.key) ? '3-5' : '6-8'),
  }))
}

export function buildCyber(): Draft[] {
  const out: Draft[] = []

  const WORDS = ['fox', 'river', 'comet', 'tiger', 'maple', 'rocket', 'otter', 'canyon', 'pixel', 'falcon']

  // Password strength.
  const NAMES = ['Kai', 'Ada', 'Leo', 'Mia', 'Noah', 'Zoe', 'Ari', 'Sam']
  const ACCOUNTS = ['school portal', 'email', 'game account', 'bank app', 'video channel', 'library account', 'coding club', 'photo backup']
  for (const [wordIndex, word] of WORDS.entries()) {
    for (const year of [1999, 2012, 2024, 2026]) {
      for (const [personIndex, person] of NAMES.entries()) {
        const account = ACCOUNTS[(wordIndex + year + personIndex) % ACCOUNTS.length]
        const weak = `${word}${year}`
        const medium = `${word[0].toUpperCase()}${word.slice(1)}${year}`
        const strong = `${word[0].toUpperCase()}${word.slice(1)}!${year}#${word.length}`
        out.push(
          draft(
            `pw:${word}:${year}:${person}`,
            `${person} is choosing a password for ${/^[aeiou]/i.test(account) ? 'an' : 'a'} ${account}. Which sample has the most characters? These are classroom examples, not passwords to use.`,
            strong,
            [weak, medium, '123456', `${word}!`],
            `Count the characters in each sample: “${strong}” is longest among these choices. That alone does not make it a safe real password. Use a long, unique, unpredictable password for each account, preferably from a trusted password manager; never reuse these public examples.`,
          ),
        )
      }
    }
  }

  // Password habits.
  const HABITS: [string, string, string][] = [
    ['Use the same password everywhere', 'Give every account its own password', 'Reuse one strong password'],
    ['Write the password on the monitor', 'Keep it in a password manager', 'Store it in a public note'],
    ['Use your birthday as a password', 'Use a long random passphrase', 'Use your pet’s name'],
    ['Share the password with a friend', 'Use a unique password for each account', 'Email the password to yourself'],
    ['Use 123456 for a game', 'Use a long random password', 'Use your first name'],
    ['Turn off two-factor authentication', 'Turn on two-factor authentication', 'Use one password for years'],
    ['Click login links in emails', 'Open the app and log in there', 'Log in from any pop-up'],
    ['Accept every app permission', 'Allow only the permissions the app needs', 'Ignore permissions entirely'],
  ]
  for (const [bad, good, other] of HABITS) {
    out.push(
      draft(
        `habit:${bad}`,
        `Which habit is safer than “${bad}”?`,
        good,
        [bad, other, 'None of these matter'],
        `${good} is the safer habit.`,
      ),
    )
  }

  // Red flags in a message.
  const FLAGS: [string, string][] = [
    ['“Urgent! Act in 5 minutes or lose access!”', 'Extreme urgency'],
    ['“You have won a prize you never entered.”', 'An unverified prize claim'],
    ['“Reply with your password to confirm.”', 'A request for a password'],
    ['“Keep this secret from your parents.”', 'A request for secrecy'],
    ['“Pay a small fee to release your package.”', 'A payment demand'],
    ['“Click this link to verify your account.”', 'A login link in a message'],
    ['“This is the police, send gift cards.”', 'A false authority'],
    ['“Your account will be deleted today.”', 'A threat with a deadline'],
  ]
  for (const [quote, flag] of FLAGS) {
    out.push(
      draft(
        `flag:${quote}`,
        `A message says: ${quote} Which red flag is that?`,
        flag,
        FLAGS.map((row) => row[1]),
        `That line is a classic sign: ${flag.toLowerCase()}.`,
      ),
    )
  }

  // Phishing domains.
  const BRANDS: [string, string][] = [
    ['PayPal', 'paypal.com'],
    ['Amazon', 'amazon.com'],
    ['Apple', 'apple.com'],
    ['Google', 'google.com'],
    ['Microsoft', 'microsoft.com'],
    ['Netflix', 'netflix.com'],
    ['FedEx', 'fedex.com'],
    ['Walmart', 'walmart.com'],
    ['Instagram', 'instagram.com'],
    ['Chase Bank', 'chase.com'],
  ]
  const MUTATIONS: [string, (domain: string) => string][] = [
    ['it swaps the letter o for the digit 0', (domain) => domain.replace(/o/g, '0')],
    ['it swaps the letter l for the digit 1', (domain) => domain.replace(/l/g, '1')],
    ['it adds “-secure” before the ending', (domain) => domain.replace('.com', '-secure.com')],
    ['it changes the ending to .net', (domain) => domain.replace('.com', '.net')],
    ['it puts the real name inside a fake domain', (domain) => `login.${domain}.verify-now.com`],
    ['it doubles a letter in the name', (domain) => domain.replace(/m/g, 'mm')],
  ]
  const ALL_WHYS = MUTATIONS.map(([why]) => why)
  for (const [brand, domain] of BRANDS) {
    for (const [why, mutate] of MUTATIONS) {
      const fake = mutate(domain)
      if (fake === domain) continue
      out.push(
        draft(
          `phish:${brand}:${fake}`,
          `Your trusted reference lists ${domain} for ${brand}. A message links to “${fake}”. How does this link differ from the reference address?`,
          why,
          ALL_WHYS,
          `The address differs from the trusted reference because ${why}. Check independently before signing in; a different address alone does not prove who owns it.`,
        ),
      )
      out.push(
        draft(
          `phishreal:${brand}:${fake}`,
          `Your trusted reference lists ${domain} for ${brand}. A message sends you to “${fake}”. Which reference address should you open independently?`,
          domain,
          [fake, `${domain}.example`, `${domain}.verify-now.example`],
          `Go to the real address yourself: ${domain}.`,
        ),
      )
    }
  }

  // HTTPS and URL habits.
  for (const site of ['school.edu', 'bank.com', 'shop.net', 'library.org', 'mail.com']) {
    out.push(
      draft(
        `https:${site}`,
        `For the same verified website, which address uses an encrypted connection?`,
        `https://${site}`,
        [`http://${site}`, `http://${site}/login`, `http://${site}/free`],
        `HTTPS encrypts the connection. It does not prove that a website is trustworthy; verify the site before entering private information.`,
      ),
    )
  }

  const SCENARIOS: [string, string, string][] = [
    ['A stranger asks for your home address in a game chat.', 'Do not share it and tell a trusted adult.', 'Sharing an address is safe if they seem friendly.'],
    ['A pop-up says you won a phone and must pay shipping.', 'Close it and tell an adult.', 'Pay the shipping fee to claim it.'],
    ['A message says your account is locked and links to a login page.', 'Open the app yourself instead of using the link.', 'Click the link and type your password.'],
    ['A website offers a free game download from an unknown site.', 'Skip it — unknown downloads can carry malware.', 'Download it and turn off your antivirus.'],
    ['Someone online asks for a photo of your school.', 'Refuse and report it.', 'Send it if they ask politely.'],
    ['You find a USB drive in the parking lot.', 'Give it to an adult; never plug it in.', 'Plug it in to see whose it is.'],
    ['A friend asks to borrow your password “just once.”', 'Say no and help them make their own account.', 'Share it — friends are safe.'],
    ['An app asks for camera access to play a calculator app.', 'Deny the permission.', 'Allow every permission it asks for.'],
    ['A “teacher” emails asking you to confirm your password by reply.', 'Report it — real staff never ask for passwords.', 'Reply with your password.'],
    ['You see a mean post about a classmate.', 'Report it and support the classmate.', 'Share it so more people see it.'],
    ['A shopping site has no lock icon and asks for a card.', 'Leave the site.', 'Enter the card number quickly.'],
    ['A stranger offers in-game currency for your login.', 'Refuse — it is a scam.', 'Trade your login for the currency.'],
    ['Your friend posts a photo with your house number visible.', 'Ask them to take it down.', 'Post it again with your address.'],
    ['A free public Wi-Fi has no password.', 'Avoid logging into accounts on it.', 'Do your banking on it.'],
    ['You get a text saying a package needs a small fee.', 'Check the carrier’s official app instead.', 'Pay with a card through the link.'],
    ['A website asks for your birthday to “verify” a free prize.', 'Close it — that is personal data.', 'Enter your full birthday.'],
    ['Someone threatens to share an embarrassing photo unless you pay.', 'Tell a trusted adult and report it immediately.', 'Pay them quietly.'],
    ['A download says “disable your antivirus to install.”', 'Do not install it.', 'Disable antivirus and install.'],
    ['A quiz asks for your mother’s maiden name.', 'Skip it — that is a security question.', 'Answer it honestly.'],
    ['You notice a strange login alert on your account.', 'Change the password and tell an adult.', 'Ignore it and keep using the account.'],
  ]
  for (const [prompt, answer, wrong] of SCENARIOS) {
    out.push(
      draft(
        `scam:${prompt}`,
        `${prompt} What is the safest response?`,
        answer,
        [wrong, 'Ignore the situation completely', 'Ask the stranger for advice'],
        `${answer}`,
      ),
    )
  }

  const PII: [string, string][] = [
    ['Your home address', 'Personal information'],
    ['Your favorite color', 'Safe to share'],
    ['Your school name', 'Personal information'],
    ['Your full name and birthday', 'Personal information'],
    ['Your pet’s name used as an account recovery answer', 'Personal information'],
    ['A photo of your house', 'Personal information'],
    ['Your phone number', 'Personal information'],
    ['Your favorite book', 'Safe to share'],
    ['Your parents’ card number', 'Personal information'],
    ['Your city', 'Personal information'],
  ]
  for (const [item, answer] of PII) {
    out.push(
      draft(
        `pii:${item}`,
        `Is “${item}” personal information or safe to share publicly?`,
        answer,
        ['Personal information', 'Safe to share', 'Both', 'Neither'],
        `${item} is ${answer.toLowerCase()}.`,
      ),
    )
  }

  const TERMS: [string, string][] = [
    ['What is phishing?', 'Tricking people into giving private information'],
    ['What is malware?', 'Software designed to harm or steal'],
    ['What is ransomware?', 'Malware that locks files until money is paid'],
    ['What is two-factor authentication?', 'A second proof of identity beyond a password'],
    ['What is a firewall?', 'A filter that blocks unwanted network traffic'],
    ['What is encryption?', 'Scrambling data so only the right key reads it'],
    ['What is a virus?', 'Malware that copies itself between files'],
    ['What is spyware?', 'Software that secretly watches what you do'],
    ['What is a strong password?', 'Long, unique, with mixed characters'],
    ['What is a backup?', 'A second copy of your data'],
  ]
  for (const [question, answer] of TERMS) {
    out.push(draft(`cterm:${question}`, question, answer, TERMS.map((row) => row[1]), `The answer is: ${answer}.`))
  }

  return futureBands('cyber', out)
}

export function buildAi(): Draft[] {
  const out: Draft[] = []

  const CONCEPTS: [string, string][] = [
    ['What is a prompt?', 'The instruction you give an AI model'],
    ['What is a token?', 'A small chunk of text an AI model processes'],
    ['What is training data?', 'The examples a model learns patterns from'],
    ['What is a hallucination?', 'A confident but false AI answer'],
    ['What is a bias?', 'A systematic unfairness in data or results'],
    ['What is a deepfake?', 'Fake audio or video made to look real'],
    ['What is machine learning?', 'Finding patterns in data without explicit rules'],
    ['What is a neural network?', 'A layered model loosely inspired by neurons'],
    ['What is supervised learning?', 'Learning from labeled examples'],
    ['What is unsupervised learning?', 'Finding structure in unlabeled data'],
    ['What is reinforcement learning?', 'Learning from rewards and penalties'],
    ['What is an algorithm?', 'A step-by-step procedure'],
  ]
  for (const [question, answer] of CONCEPTS) {
    out.push(draft(`aicon:${question}`, question, answer, CONCEPTS.map((row) => row[1]), `The answer is: ${answer}.`))
  }

  // Pattern puzzles: next value in a sequence.
  for (const start of RANGE(1, 12)) {
    for (const step of [2, 3, 4, 5, 6, 7, 8, 9]) {
      const seq = [start, start + step, start + step * 2, start + step * 3]
      out.push(
        numeric(
          `seq:${start}:${step}`,
          `A model learns this pattern: ${seq.join(', ')}. What comes next?`,
          start + step * 4,
          [step, -step, 1, 2 * step],
          `The rule adds ${step} each time.`,
        ),
      )
    }
  }

  for (const start of [1, 2, 3, 4, 5]) {
    for (const factor of [2, 3]) {
      const seq = [start, start * factor, start * factor ** 2, start * factor ** 3]
      out.push(
        numeric(
          `geo:${start}:${factor}`,
          `A model learns this pattern: ${seq.join(', ')}. What comes next?`,
          start * factor ** 4,
          [factor, -factor, start, 2],
          `Each number is multiplied by ${factor}.`,
        ),
      )
    }
  }

  for (const start of [2, 4, 6, 8, 10]) {
    for (const step of [3, 5, 7]) {
      const seq = [start, start + step, start + step * 2, start + step * 3]
      out.push(
        numeric(
          `alt:${start}:${step}`,
          `Which number continues the pattern ${seq.join(', ')}?`,
          start + step * 4,
          [step, -step, 10, 1],
          `Adding ${step} each time gives ${start + step * 4}.`,
        ),
      )
    }
  }

  // If-then reasoning.
  const RULES: [string, string, string, string][] = [
    ['If it rains, the field is wet.', 'It rained.', 'The field is wet.', 'The field is dry.'],
    ['If a shape is a square, it has four sides.', 'This shape is a square.', 'It has four sides.', 'It has three sides.'],
    ['If the battery is empty, the toy stops.', 'The battery is empty.', 'The toy stops.', 'The toy is new.'],
    ['If all birds have feathers, and a robin is a bird, then a robin has feathers.', 'A robin is a bird.', 'A robin has feathers.', 'A robin has scales.'],
    ['If a number is even, it ends in 0, 2, 4, 6 or 8.', 'The number ends in 7.', 'The number is not even.', 'The number is even.'],
    ['If you study, you learn more.', 'You studied.', 'You learned more.', 'You learned nothing.'],
  ]
  for (const [rule, given, answer, wrong] of RULES) {
    out.push(
      draft(
        `logic:${rule}`,
        `${rule} ${given} What must be true?`,
        answer,
        [wrong, 'Nothing can be concluded', 'The opposite is true'],
        `Following the rule with “${given}” gives: ${answer}`,
      ),
    )
  }

  // Token arithmetic.
  for (const rate of [4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 18, 20, 22, 25, 28, 30, 35, 40, 50, 60]) {
    for (const seconds of [2, 3, 4, 5, 6, 8, 10, 12]) {
      out.push(
        numeric(
          `tok:${rate}:${seconds}`,
          `An AI model reads ${rate} tokens per second. How many tokens in ${seconds} seconds?`,
          rate * seconds,
          [rate, -rate, 10, seconds],
          `${rate} × ${seconds} = ${rate * seconds} tokens.`,
        ),
      )
    }
  }

  const ETHICS: [string, string, string][] = [
    ['An AI writes your whole essay. What is the honest thing to do?', 'Use it as a helper and write your own work.', 'Submit it as your own writing.'],
    ['An AI image shows a real person saying something they never said.', 'Treat it as fake and check the source.', 'Share it as proof.'],
    ['A model gives different answers for the same question.', 'Check reliable sources.', 'Believe the first answer.'],
    ['An AI says a fact you cannot find anywhere else.', 'Verify it before repeating it.', 'Repeat it as true.'],
    ['A chatbot asks for your address to “personalize” answers.', 'Do not share personal details.', 'Give your full address.'],
    ['An AI tool is trained mostly on one group of people.', 'Expect possible bias and check carefully.', 'Assume it is fair for everyone.'],
    ['A deepfake video of a celebrity is going viral.', 'Check reputable news before believing it.', 'Believe it because it looks real.'],
    ['You use AI to help with homework.', 'Show your own reasoning and cite the help.', 'Hide that you used it.'],
    ['An AI recommends a product.', 'Compare with other sources.', 'Buy it immediately.'],
    ['A model refuses to answer a safe question.', 'Rephrase and try another tool.', 'Assume the topic is illegal.'],
  ]
  for (const [prompt, answer, wrong] of ETHICS) {
    out.push(
      draft(
        `eth:${prompt}`,
        `${prompt} What is the best choice?`,
        answer,
        [wrong, 'Do nothing', 'Ask a stranger online'],
        answer,
      ),
    )
  }

  const HUMAN: [string, string][] = [
    ['Deciding whether a joke is kind', 'Human'],
    ['Sorting 10,000 photos by color', 'AI'],
    ['Comforting a friend', 'Human'],
    ['Translating a paragraph quickly', 'AI'],
    ['Choosing a birthday gift for a parent', 'Human'],
    ['Finding a spelling mistake in a long document', 'AI'],
    ['Judging whether a rule is fair', 'Human'],
    ['Summarizing a long article', 'AI'],
    ['Deciding who to trust with a secret', 'Human'],
    ['Recognizing a cat in a photo', 'AI'],
  ]
  for (const [task, answer] of HUMAN) {
    out.push(
      draft(
        `human:${task}`,
        `Is this task better suited to a human or an AI: “${task}”?`,
        answer,
        ['Human', 'AI', 'Both equally', 'Neither'],
        `${task} is best handled by a ${answer.toLowerCase()}.`,
      ),
    )
  }

  const DEEPFAKE: [string, string][] = [
    ['The person blinks far too little.', 'A sign of a deepfake'],
    ['The audio does not match the lip movement.', 'A sign of a deepfake'],
    ['The lighting on the face does not match the room.', 'A sign of a deepfake'],
    ['The video is from a trusted news channel.', 'Not a sign by itself'],
    ['The edges of the face flicker.', 'A sign of a deepfake'],
    ['The person’s teeth look oddly blurred.', 'A sign of a deepfake'],
  ]
  for (const [detail, answer] of DEEPFAKE) {
    out.push(
      draft(
        `deep:${detail}`,
        `Is this a sign of a deepfake: “${detail}”?`,
        answer,
        ['A sign of a deepfake', 'Not a sign by itself', 'Proof it is real', 'Proof it is fake'],
        `${detail} — ${answer.toLowerCase()}. Visual or audio glitches are clues to check, not proof of AI generation. Verify the source and context.`,
      ),
    )
  }

  // Which rule produced this output?
  for (const start of RANGE(1, 20)) {
    for (const step of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
      const sequence = [start, start + step, start + step * 2, start + step * 3]
      out.push(
        draft(
          `rule:${start}:${step}`,
          `A model produced the sequence ${sequence.join(', ')}. Which rule fits?`,
          `Add ${step} each time`,
          [`Add ${step + 1} each time`, `Multiply by ${step} each time`, 'Subtract 1 each time'],
          `Each term is ${step} more than the last.`,
        ),
      )
    }
  }

  // Two-step patterns.
  for (const start of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    for (const step of [2, 3, 4, 5, 6, 7]) {
      const second = start + step
      const third = second * 2
      const fourth = third + step
      out.push(
        numeric(
          `two:${start}:${step}`,
          `A model learned the pattern ${start}, ${second}, ${third}, ${fourth}, ___. What comes next?`,
          fourth * 2,
          [step, -step, 2, 10],
          `The pattern alternates: add ${step}, then double.`,
        ),
      )
    }
  }

  // Boolean logic.
  const LOGIC: [string, string][] = [
    ['true AND true', 'true'],
    ['true AND false', 'false'],
    ['false AND false', 'false'],
    ['true OR false', 'true'],
    ['false OR false', 'false'],
    ['true OR true', 'true'],
    ['NOT true', 'false'],
    ['NOT false', 'true'],
  ]
  for (const [expression, answer] of LOGIC) {
    out.push(
      draft(
        `bool:${expression}`,
        `In logic, what is the value of “${expression}”?`,
        answer,
        ['true', 'false', 'undefined', 'both'],
        `“${expression}” evaluates to ${answer}.`,
      ),
    )
  }

  // Sorting rules.
  for (const threshold of [10, 20, 30, 40, 50, 60, 70, 80]) {
    for (const value of [5, 15, 25, 35, 45, 55, 65, 75, 85, 95]) {
      const answer = value >= threshold ? 'Large' : 'Small'
      out.push(
        draft(
          `sort:${threshold}:${value}`,
          `A classifier labels a number “Large” when it is at least ${threshold}, otherwise “Small”. What label does ${value} get?`,
          answer,
          ['Large', 'Small', 'Unknown', 'Both'],
          `${value} is ${value >= threshold ? 'at least' : 'below'} ${threshold}, so it is ${answer}.`,
        ),
      )
    }
  }

  // Which learning type?
  const LEARNING: [string, string][] = [
    ['Sorting emails into spam and not-spam using 5,000 labeled examples', 'Supervised learning'],
    ['Grouping customers by behavior with no labels', 'Unsupervised learning'],
    ['Teaching a robot to walk using rewards', 'Reinforcement learning'],
    ['Predicting house prices from labeled sales', 'Supervised learning'],
    ['Finding clusters in unlabeled sensor data', 'Unsupervised learning'],
    ['Training a game agent with points for winning', 'Reinforcement learning'],
  ]
  for (const [scenario, answer] of LEARNING) {
    out.push(
      draft(
        `learn:${scenario}`,
        `Which kind of learning is this: “${scenario}”?`,
        answer,
        ['Supervised learning', 'Unsupervised learning', 'Reinforcement learning', 'No learning'],
        `This is ${answer.toLowerCase()}.`,
      ),
    )
  }

  // Prompt quality.
  const PROMPTS: [string, string, string][] = [
    ['Write about dogs.', 'Write a 150-word explanation of how guide dogs are trained, for a 10-year-old.', 'Write about stuff.'],
    ['Tell me about the war.', 'Summarize three causes of World War II in bullet points.', 'War things.'],
    ['Fix my code.', 'This Python loop prints nothing; explain why and show the fix.', 'Code is broken, help.'],
    ['Give me ideas.', 'List five science-fair projects using household items, with a one-line method each.', 'Ideas please.'],
    ['Make it better.', 'Rewrite this paragraph to be shorter and clearer, keeping the facts.', 'Improve this.'],
  ]
  for (const [weak, strong] of PROMPTS) {
    out.push(
      draft(
        `prompt:${weak}`,
        `Which prompt will get the most useful answer instead of “${weak}”?`,
        strong,
        [weak, 'Ask again later', 'Say please'],
        `Specific prompts with a format and audience work best: “${strong}”.`,
      ),
    )
  }

  return futureBands('ai', out)
}
