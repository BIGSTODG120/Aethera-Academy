// Social studies: state capitals and abbreviations, world geography, civics,
// economics, time zones and history.

import { draft, numeric, type Draft } from './core'
import { STATE_STANDARDS } from '../standards'
import { socialEvidence } from './social-evidence'

const CAPITALS: Record<string, string> = {
  AL: 'Montgomery',
  AK: 'Juneau',
  AZ: 'Phoenix',
  AR: 'Little Rock',
  CA: 'Sacramento',
  CO: 'Denver',
  CT: 'Hartford',
  DE: 'Dover',
  DC: 'Washington',
  FL: 'Tallahassee',
  GA: 'Atlanta',
  HI: 'Honolulu',
  ID: 'Boise',
  IL: 'Springfield',
  IN: 'Indianapolis',
  IA: 'Des Moines',
  KS: 'Topeka',
  KY: 'Frankfort',
  LA: 'Baton Rouge',
  ME: 'Augusta',
  MD: 'Annapolis',
  MA: 'Boston',
  MI: 'Lansing',
  MN: 'Saint Paul',
  MS: 'Jackson',
  MO: 'Jefferson City',
  MT: 'Helena',
  NE: 'Lincoln',
  NV: 'Carson City',
  NH: 'Concord',
  NJ: 'Trenton',
  NM: 'Santa Fe',
  NY: 'Albany',
  NC: 'Raleigh',
  ND: 'Bismarck',
  OH: 'Columbus',
  OK: 'Oklahoma City',
  OR: 'Salem',
  PA: 'Harrisburg',
  RI: 'Providence',
  SC: 'Columbia',
  SD: 'Pierre',
  TN: 'Nashville',
  TX: 'Austin',
  UT: 'Salt Lake City',
  VT: 'Montpelier',
  VA: 'Richmond',
  WA: 'Olympia',
  WV: 'Charleston',
  WI: 'Madison',
  WY: 'Cheyenne',
}

const STATE_CODES = Object.keys(STATE_STANDARDS)
const STATE_NAMES = Object.values(STATE_STANDARDS).map((state) => state.name)
const CAPITAL_NAMES = Object.values(CAPITALS)

const CITIES: [string, string][] = [
  ['New York City', 'New York'],
  ['Los Angeles', 'California'],
  ['Chicago', 'Illinois'],
  ['Houston', 'Texas'],
  ['Phoenix', 'Arizona'],
  ['Philadelphia', 'Pennsylvania'],
  ['San Antonio', 'Texas'],
  ['San Diego', 'California'],
  ['Dallas', 'Texas'],
  ['San Jose', 'California'],
  ['Austin', 'Texas'],
  ['Jacksonville', 'Florida'],
  ['Fort Worth', 'Texas'],
  ['Columbus', 'Ohio'],
  ['Charlotte', 'North Carolina'],
  ['San Francisco', 'California'],
  ['Indianapolis', 'Indiana'],
  ['Seattle', 'Washington'],
  ['Denver', 'Colorado'],
  ['Boston', 'Massachusetts'],
  ['Nashville', 'Tennessee'],
  ['Detroit', 'Michigan'],
  ['Portland, Oregon', 'Oregon'],
  ['Las Vegas', 'Nevada'],
  ['Memphis', 'Tennessee'],
  ['Louisville', 'Kentucky'],
  ['Baltimore', 'Maryland'],
  ['Milwaukee', 'Wisconsin'],
  ['Albuquerque', 'New Mexico'],
  ['Tucson', 'Arizona'],
  ['Sacramento', 'California'],
  ['Kansas City', 'Missouri'],
  ['Atlanta', 'Georgia'],
  ['Miami', 'Florida'],
  ['Raleigh', 'North Carolina'],
  ['Omaha', 'Nebraska'],
  ['Minneapolis', 'Minnesota'],
  ['Cleveland', 'Ohio'],
  ['New Orleans', 'Louisiana'],
  ['Anchorage', 'Alaska'],
  ['Birmingham', 'Alabama'],
  ['Little Rock', 'Arkansas'],
  ['Boise', 'Idaho'],
  ['Des Moines', 'Iowa'],
  ['Wichita', 'Kansas'],
  ['Lexington', 'Kentucky'],
  ['Baton Rouge', 'Louisiana'],
  ['Portland, Maine', 'Maine'],
  ['Annapolis', 'Maryland'],
  ['Springfield', 'Massachusetts'],
  ['Jackson', 'Mississippi'],
  ['Billings', 'Montana'],
  ['Omaha', 'Nebraska'],
  ['Manchester', 'New Hampshire'],
  ['Santa Fe', 'New Mexico'],
  ['Fargo', 'North Dakota'],
  ['Tulsa', 'Oklahoma'],
  ['Providence', 'Rhode Island'],
  ['Sioux Falls', 'South Dakota'],
  ['Burlington', 'Vermont'],
  ['Charleston', 'West Virginia'],
  ['Cheyenne', 'Wyoming'],
]

const REGIONS: Record<string, string[]> = {
  Northeast: ['CT', 'ME', 'MA', 'NH', 'RI', 'VT', 'NJ', 'NY', 'PA'],
  South: ['AL', 'AR', 'DE', 'FL', 'GA', 'KY', 'LA', 'MD', 'MS', 'NC', 'OK', 'SC', 'TN', 'TX', 'VA', 'WV', 'DC'],
  Midwest: ['IL', 'IN', 'IA', 'KS', 'MI', 'MN', 'MO', 'NE', 'ND', 'OH', 'SD', 'WI'],
  West: ['AK', 'AZ', 'CA', 'CO', 'HI', 'ID', 'MT', 'NV', 'NM', 'OR', 'UT', 'WA', 'WY'],
}

const COUNTRIES: [string, string, string, string, string][] = [
  ['Japan', 'Tokyo', 'Asia', 'Yen', 'Japanese'],
  ['France', 'Paris', 'Europe', 'Euro', 'French'],
  ['Brazil', 'Brasília', 'South America', 'Real', 'Portuguese'],
  ['Kenya', 'Nairobi', 'Africa', 'Shilling', 'Swahili'],
  ['Canada', 'Ottawa', 'North America', 'Dollar', 'English'],
  ['Australia', 'Canberra', 'Oceania', 'Dollar', 'English'],
  ['India', 'New Delhi', 'Asia', 'Rupee', 'Hindi'],
  ['Egypt', 'Cairo', 'Africa', 'Pound', 'Arabic'],
  ['Mexico', 'Mexico City', 'North America', 'Peso', 'Spanish'],
  ['Italy', 'Rome', 'Europe', 'Euro', 'Italian'],
  ['Germany', 'Berlin', 'Europe', 'Euro', 'German'],
  ['Spain', 'Madrid', 'Europe', 'Euro', 'Spanish'],
  ['China', 'Beijing', 'Asia', 'Yuan', 'Mandarin'],
  ['Nigeria', 'Abuja', 'Africa', 'Naira', 'English'],
  ['Argentina', 'Buenos Aires', 'South America', 'Peso', 'Spanish'],
  ['Peru', 'Lima', 'South America', 'Sol', 'Spanish'],
  ['Chile', 'Santiago', 'South America', 'Peso', 'Spanish'],
  ['Colombia', 'Bogotá', 'South America', 'Peso', 'Spanish'],
  ['Portugal', 'Lisbon', 'Europe', 'Euro', 'Portuguese'],
  ['Greece', 'Athens', 'Europe', 'Euro', 'Greek'],
  ['Norway', 'Oslo', 'Europe', 'Krone', 'Norwegian'],
  ['Sweden', 'Stockholm', 'Europe', 'Krona', 'Swedish'],
  ['Finland', 'Helsinki', 'Europe', 'Euro', 'Finnish'],
  ['Poland', 'Warsaw', 'Europe', 'Zloty', 'Polish'],
  ['Ireland', 'Dublin', 'Europe', 'Euro', 'English'],
  ['Morocco', 'Rabat', 'Africa', 'Dirham', 'Arabic'],
  ['Ghana', 'Accra', 'Africa', 'Cedi', 'English'],
  ['Ethiopia', 'Addis Ababa', 'Africa', 'Birr', 'Amharic'],
  ['South Africa', 'Pretoria', 'Africa', 'Rand', 'English'],
  ['Tanzania', 'Dodoma', 'Africa', 'Shilling', 'Swahili'],
  ['Thailand', 'Bangkok', 'Asia', 'Baht', 'Thai'],
  ['Vietnam', 'Hanoi', 'Asia', 'Dong', 'Vietnamese'],
  ['South Korea', 'Seoul', 'Asia', 'Won', 'Korean'],
  ['Indonesia', 'Jakarta', 'Asia', 'Rupiah', 'Indonesian'],
  ['Philippines', 'Manila', 'Asia', 'Peso', 'Filipino'],
  ['Pakistan', 'Islamabad', 'Asia', 'Rupee', 'Urdu'],
  ['Turkey', 'Ankara', 'Asia', 'Lira', 'Turkish'],
  ['Saudi Arabia', 'Riyadh', 'Asia', 'Riyal', 'Arabic'],
  ['New Zealand', 'Wellington', 'Oceania', 'Dollar', 'English'],
  ['Fiji', 'Suva', 'Oceania', 'Dollar', 'Fijian'],
  ['Cuba', 'Havana', 'North America', 'Peso', 'Spanish'],
  ['Jamaica', 'Kingston', 'North America', 'Dollar', 'English'],
  ['Guatemala', 'Guatemala City', 'North America', 'Quetzal', 'Spanish'],
  ['Costa Rica', 'San José', 'North America', 'Colón', 'Spanish'],
  ['Ecuador', 'Quito', 'South America', 'Dollar', 'Spanish'],
  ['Uruguay', 'Montevideo', 'South America', 'Peso', 'Spanish'],
  ['Hungary', 'Budapest', 'Europe', 'Forint', 'Hungarian'],
  ['Austria', 'Vienna', 'Europe', 'Euro', 'German'],
  ['Belgium', 'Brussels', 'Europe', 'Euro', 'Dutch'],
  ['Switzerland', 'Bern', 'Europe', 'Franc', 'German'],
  ['Denmark', 'Copenhagen', 'Europe', 'Krone', 'Danish'],
  ['Netherlands', 'Amsterdam', 'Europe', 'Euro', 'Dutch'],
  ['Czechia', 'Prague', 'Europe', 'Koruna', 'Czech'],
  ['Romania', 'Bucharest', 'Europe', 'Leu', 'Romanian'],
  ['Ukraine', 'Kyiv', 'Europe', 'Hryvnia', 'Ukrainian'],
  ['Israel', 'Jerusalem', 'Asia', 'Shekel', 'Hebrew'],
  ['Malaysia', 'Kuala Lumpur', 'Asia', 'Ringgit', 'Malay'],
  ['Singapore', 'Singapore', 'Asia', 'Dollar', 'English'],
  ['Senegal', 'Dakar', 'Africa', 'Franc', 'French'],
  ['Zimbabwe', 'Harare', 'Africa', 'Zimbabwe Gold (ZiG)', 'English'],
]

// Exclude other valid national/official languages from this question's distractors.
const OTHER_LANGUAGES: Record<string, string[]> = {
  Kenya: ['English'], Canada: ['French'], India: ['English'],
  Ireland: [], 'South Africa': [], Tanzania: ['English'], Pakistan: ['English'],
  Fiji: ['English', 'Hindi'], Belgium: ['French', 'German'], Switzerland: ['French', 'Italian'],
  Singapore: ['Mandarin', 'Malay'], Zimbabwe: [], Philippines: ['English'],
  Morocco: ['French'], Israel: ['Arabic'],
}

const LANDMARKS: [string, string, string][] = [
  ['Eiffel Tower', 'Paris, France', 'Europe'],
  ['Great Wall', 'China', 'Asia'],
  ['Machu Picchu', 'Peru', 'South America'],
  ['Taj Mahal', 'India', 'Asia'],
  ['Colosseum', 'Rome, Italy', 'Europe'],
  ['Statue of Liberty', 'New York, United States', 'North America'],
  ['Sydney Opera House', 'Sydney, Australia', 'Oceania'],
  ['Christ the Redeemer', 'Rio de Janeiro, Brazil', 'South America'],
  ['Pyramids of Giza', 'Egypt', 'Africa'],
  ['Big Ben', 'London, United Kingdom', 'Europe'],
  ['Mount Everest', 'Nepal and China', 'Asia'],
  ['Serengeti', 'Tanzania', 'Africa'],
  ['Niagara Falls', 'United States and Canada', 'North America'],
  ['Grand Canyon', 'Arizona, United States', 'North America'],
  ['Sagrada Família', 'Barcelona, Spain', 'Europe'],
  ['Petra', 'Jordan', 'Asia'],
  ['Angkor Wat', 'Cambodia', 'Asia'],
  ['Stonehenge', 'England', 'Europe'],
  ['Galápagos Islands', 'Ecuador', 'South America'],
  ['Uluru', 'Australia', 'Oceania'],
]

const PRESIDENTS: [string, number, string][] = [
  ['George Washington', 1, 'First president of the United States'],
  ['Thomas Jefferson', 3, 'Wrote the Declaration of Independence'],
  ['Abraham Lincoln', 16, 'Led the Union through the Civil War'],
  ['Theodore Roosevelt', 26, 'Created many national parks and monuments'],
  ['Franklin D. Roosevelt', 32, 'Led the country through the Great Depression'],
  ['Harry S. Truman', 33, 'Signed the Marshall Plan into law'],
  ['John F. Kennedy', 35, 'Founded the Peace Corps'],
  ['Lyndon B. Johnson', 36, 'Signed the Civil Rights Act of 1964'],
  ['Barack Obama', 44, 'First African American president'],
]

const AMENDMENTS: [string, string][] = [
  ['First Amendment', 'Protects speech, religion, press, assembly and petition'],
  ['Second Amendment', 'Concerns the right to bear arms'],
  ['Fourth Amendment', 'Protects against unreasonable searches and seizures'],
  ['Fifth Amendment', 'Protects against self-incrimination'],
  ['Eighth Amendment', 'Bans cruel and unusual punishment'],
  ['Thirteenth Amendment', 'Abolished slavery except as punishment for a crime after conviction'],
  ['Fourteenth Amendment', 'Guarantees equal protection under the law'],
  ['Fifteenth Amendment', 'Prohibits denying voting rights because of race, color or previous enslavement'],
  ['Nineteenth Amendment', 'Prohibits denying voting rights because of sex'],
  ['Twenty-Sixth Amendment', 'Protects voting rights for citizens age 18 and older'],
]

const CIVICS: [string, string][] = [
  ['How many branches does the U.S. federal government have?', 'Three'],
  ['Which branch makes laws?', 'Legislative'],
  ['Which branch enforces laws?', 'Executive'],
  ['Which branch interprets laws?', 'Judicial'],
  ['What are the two houses of Congress?', 'Senate and House of Representatives'],
  ['How many senators does each state have?', 'Two'],
  ['What is the supreme law of the United States?', 'The Constitution'],
  ['Who is the commander in chief of the military?', 'The President'],
  ['What is the highest court in the United States?', 'The Supreme Court'],
  ['How long is a U.S. president’s term?', 'Four years'],
  ['How long is a U.S. senator’s term?', 'Six years'],
  ['How long is a U.S. representative’s term?', 'Two years'],
  ['What is the minimum voting age in the United States?', '18'],
  ['What is a proposed law called before it passes?', 'A bill'],
  ['What is the process of becoming a citizen called?', 'Naturalization'],
  ['What are the first ten amendments called?', 'The Bill of Rights'],
  ['Who elects the president?', 'The Electoral College'],
  ['What is the capital of the United States?', 'Washington, D.C.'],
  ['What does the Preamble begin with?', '“We the People”'],
  ['What is the main job of a governor?', 'To lead a state’s executive branch'],
  ['What is the main job of a mayor?', 'To lead a city government'],
  ['What is a tax?', 'A required payment to government'],
  ['What are public services?', 'Services provided by government for everyone'],
  ['What is a right?', 'A freedom protected by law'],
  ['What is a responsibility?', 'A duty that comes with a right'],
]

const ECONOMICS: [string, string][] = [
  ['What is a need?', 'Something required to survive'],
  ['What is a want?', 'Something nice to have but not required'],
  ['What is supply?', 'How much of something is available'],
  ['What is demand?', 'How much people want something'],
  ['What happens to price when demand rises and supply stays the same?', 'Price rises'],
  ['What happens to price when supply rises and demand stays the same?', 'Price falls'],
  ['What is a budget?', 'A plan for saving and spending money'],
  ['What is income?', 'Money you receive'],
  ['What is an expense?', 'Money you spend'],
  ['What is profit?', 'Income minus expenses'],
  ['What is saving?', 'Keeping money for later'],
  ['What is interest?', 'A fee paid for the use of money'],
  ['What is a loan?', 'Money borrowed that must be repaid'],
  ['What is debt?', 'Money you owe'],
  ['What is an export?', 'A good sold to another country'],
  ['What is an import?', 'A good bought from another country'],
  ['What is scarcity?', 'When resources are limited'],
  ['What is opportunity cost?', 'What you give up when you choose'],
  ['What is a producer?', 'Someone who makes goods or services'],
  ['What is a consumer?', 'Someone who buys goods or services'],
  ['What is a good?', 'A physical item you can buy'],
  ['What is a service?', 'Work done for someone else'],
  ['What is a monopoly?', 'One company controlling a market'],
  ['What is inflation?', 'A general rise in prices'],
]

const GEO_TERMS: [string, string][] = [
  ['What is a continent?', 'A large continuous landmass'],
  ['How many continents are there?', 'Seven'],
  ['What is an ocean?', 'A vast body of salt water'],
  ['How many oceans are there?', 'Five'],
  ['What is a peninsula?', 'Land surrounded by water on three sides'],
  ['What is an island?', 'Land surrounded by water on all sides'],
  ['What is a strait?', 'A narrow waterway between two landmasses'],
  ['What is a delta?', 'Land formed where a river meets a sea'],
  ['What is a plateau?', 'A flat raised area of land'],
  ['What is a valley?', 'Low land between hills or mountains'],
  ['What is a tributary?', 'A stream that flows into a larger river'],
  ['What is a basin?', 'Low land drained by a river system'],
  ['What is latitude?', 'Distance north or south of the equator'],
  ['What is longitude?', 'Distance east or west of the prime meridian'],
  ['What is the equator?', 'The imaginary line at 0° latitude'],
  ['What is a hemisphere?', 'Half of the Earth'],
  ['What is a map legend?', 'A key explaining map symbols'],
  ['What is a scale on a map?', 'The ratio between map distance and real distance'],
  ['What is a compass rose?', 'A symbol showing directions'],
  ['What is a biome?', 'A large region with a similar climate and life'],
]

const HISTORY: [string, string][] = [
  ['In what year did the United States declare independence?', '1776'],
  ['Who wrote the Declaration of Independence?', 'Thomas Jefferson'],
  ['What was the main cause of the American Revolution?', 'Taxation without representation'],
  ['What was the Underground Railroad?', 'A network that helped enslaved people escape'],
  ['When was the U.S. Constitution signed?', '1787'],
  ['Which war ended slavery in the United States?', 'The Civil War'],
  ['Who was one of the leaders of the U.S. Civil Rights Movement of the 1950s and 1960s?', 'Martin Luther King Jr.'],
  ['What did the Montgomery Bus Boycott protest?', 'Segregated seating on buses'],
  ['What was the Louisiana Purchase?', 'Land bought from France in 1803'],
  ['Who explored the Louisiana Purchase with Lewis?', 'William Clark'],
  ['What was the Great Depression?', 'A severe worldwide economic downturn in the 1930s'],
  ['Which event brought the U.S. into World War II?', 'The attack on Pearl Harbor'],
  ['What was the Cold War?', 'A long standoff between the U.S. and the Soviet Union'],
  ['Who was the first person to walk on the Moon?', 'Neil Armstrong'],
  ['What year did the Berlin Wall fall?', '1989'],
  ['What was the purpose of the transcontinental railroad?', 'To connect the east and west coasts'],
  ['What was Ellis Island used for?', 'Processing immigrants arriving in New York'],
  ['What was the Trail of Tears?', 'The forced removal of Native American nations'],
  ['Who was Sacagawea?', 'A guide for the Lewis and Clark expedition'],
  ['What was the Emancipation Proclamation?', 'An order declaring enslaved people free in designated areas in rebellion'],
]

const ANCIENT: [string, string][] = [
  ['Which civilization built the pyramids of Giza?', 'Ancient Egypt'],
  ['Which civilization built Machu Picchu?', 'The Inca'],
  ['Which civilization built the Colosseum?', 'Ancient Rome'],
  ['Which ancient Greek city-state developed a form of direct democracy?', 'Ancient Athens'],
  ['In which region have archaeologists found some of the earliest wheeled vehicles?', 'Mesopotamia'],
  ['Which civilization developed cuneiform?', 'Sumer'],
  ['Which civilization built Chichen Itza?', 'The Maya'],
  ['Which civilization used hieroglyphics?', 'Ancient Egypt'],
  ['Which ancient republic made Julius Caesar its dictator?', 'Rome'],
  ['Which civilization built the Great Wall?', 'China'],
]

const LANDMARKS_ASKS: [string, string][] = LANDMARKS.map(([name, place]) => [name, place])

const TIME_ZONES = [
  ['Eastern', 0],
  ['Central', -1],
  ['Mountain', -2],
  ['Pacific', -3],
] as const

export function buildSocial(): Draft[] {
  const out: Draft[] = []

  for (const [code, capital] of Object.entries(CAPITALS)) {
    const stateName = STATE_STANDARDS[code].name
    out.push(
      draft(`cap:${code}`, `What is the ${code === 'DC' ? 'seat of government in' : 'capital of'} ${stateName}?`, capital, CAPITAL_NAMES, `${capital} is the capital of ${stateName}.`),
    )
    out.push(
      draft(`state:${code}`, `${capital} is the capital of which ${code === 'DC' ? 'federal district' : 'state'}?`, stateName, STATE_NAMES, `${capital} is the capital of ${stateName}.`),
    )
    out.push(
      draft(
        `abbr:${code}`,
        `What is the two-letter postal abbreviation for ${stateName}?`,
        code,
        STATE_CODES,
        `${stateName} uses the abbreviation ${code}.`,
      ),
    )
  }

  for (const [city, state] of CITIES) {
    out.push(draft(`city:${city}`, `Which state is ${city} in?`, state, STATE_NAMES, `${city} is in ${state}.`))
  }

  for (const [region, codes] of Object.entries(REGIONS)) {
    for (const code of codes) {
      const name = STATE_STANDARDS[code].name
      out.push(
        draft(
          `region:${code}`,
          `In the U.S. Census four-region system, which region includes ${name}?`,
          region,
          ['Northeast', 'South', 'Midwest', 'West'],
          `${name} is in the ${region} in the U.S. Census four-region system.`,
        ),
      )
    }
  }

  for (const [country, capital, continent, currency, language] of COUNTRIES) {
    // Qualifiers belong in both directions, including the explanatory copy.
    // Indonesia's transition is intentionally anchored to a stable past date.
    const capitalRole = country === 'South Africa' ? 'administrative capital' : country === 'Switzerland' ? 'federal city' : 'capital'
    const capitalPrompt = country === 'Israel'
      ? 'Which city houses Israel’s parliament, the Knesset?'
      : country === 'Indonesia' ? 'In 2020, what was the capital of Indonesia?'
      : `What is the ${capitalRole} of ${country}?`
    const capitalReason = country === 'Israel' ? 'The Knesset building is in Jerusalem.'
      : country === 'Indonesia' ? 'Jakarta was the capital of Indonesia in 2020. Indonesia later began developing Nusantara as a new capital.'
      : `${capital} is the ${capitalRole} of ${country}.`
    out.push(
      draft(`ccap:${country}`, capitalPrompt, capital, COUNTRIES.map((row) => row[1]), capitalReason),
    )
    out.push(
      draft(
        `ccon:${country}`,
        `Which world region contains most of ${country}’s land area?`,
        continent,
        ['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'],
        `Most of ${country}’s land area is in ${continent}.${continent === 'Oceania' ? ' Oceania is a world region that includes Australia and Pacific islands.' : ''}`,
      ),
    )
    out.push(
      draft(
        `ccur:${country}`,
        country === 'Zimbabwe' ? 'Which new domestic currency did Zimbabwe introduce in April 2024?' : `What currency is used in ${country}?`,
        currency,
        COUNTRIES.map((row) => row[3]),
        country === 'Zimbabwe' ? 'Zimbabwe introduced Zimbabwe Gold (ZiG) in April 2024. Other currencies also circulated; this question asks about that dated introduction.' : `${country} uses the ${currency}.`,
      ),
    )
    out.push(
      draft(
        `clang:${country}`,
        `Which of these is an official or de facto official language of ${country} at the national level?`,
        language,
        COUNTRIES.map((row) => row[4]).filter((candidate) => !OTHER_LANGUAGES[country]?.includes(candidate)),
        `${language} is one of the languages used nationally in ${country}; many countries use more than one language.`,
      ),
    )
  }

  for (const [name, place] of LANDMARKS_ASKS) {
    out.push(
      draft(`land:${name}`, `Where is the ${name}?`, place, LANDMARKS.map((row) => row[1]), `The ${name} is in ${place}.`),
    )
  }

  for (const [president, number, fact] of PRESIDENTS) {
    out.push(
      draft(`pres:${president}`, `Which president was number ${number}?`, president, PRESIDENTS.map((row) => row[0]), `Number ${number} was ${president}. ${fact}.`),
    )
    out.push(draft(`presfact:${president}`, `What is ${president} known for?`, fact, PRESIDENTS.map((row) => row[2]), `${president}: ${fact}.`))
  }

  for (const [amendment, meaning] of AMENDMENTS) {
    out.push(draft(`amend:${amendment}`, `What does the ${amendment} protect or do?`, meaning, AMENDMENTS.map((row) => row[1]), `The ${amendment} ${meaning.toLowerCase()}.`))
  }

  for (const [question, answer] of [...CIVICS, ...ECONOMICS, ...GEO_TERMS, ...HISTORY, ...ANCIENT]) {
    const pool = [...CIVICS, ...ECONOMICS, ...GEO_TERMS, ...HISTORY, ...ANCIENT].map((row) => row[1])
    out.push(draft(`fact:${question}`, question, answer, pool, `The answer is ${answer}.`))
  }

  // Reverse country questions.
  for (const [country, capital] of COUNTRIES.map((row) => [row[0], row[1]] as const)) {
    out.push(
      draft(
        `rcountry:${capital}`,
        country === 'Israel' ? 'The Knesset in Jerusalem is the parliament of which country?'
          : country === 'Indonesia' ? 'In 2020, Jakarta was the capital of which country?'
          : country === 'South Africa' ? 'Pretoria is the administrative capital of which country?'
          : country === 'Switzerland' ? 'Bern is the federal city of which country?'
          : `Which country has ${capital} as its capital?`,
        country,
        COUNTRIES.map((row) => row[0]),
        country === 'Israel' ? 'The Knesset is Israel’s parliament and its building is in Jerusalem.'
          : country === 'Indonesia' ? 'Jakarta was the capital of Indonesia in 2020.'
          : country === 'South Africa' ? 'Pretoria is South Africa’s administrative capital.'
          : country === 'Switzerland' ? 'Bern is Switzerland’s federal city.'
          : `${capital} is the capital of ${country}.`,
      ),
    )
  }

  // State nicknames.
  const NICKNAMES: [string, string][] = [
    ['Alabama', 'The Yellowhammer State'],
    ['Alaska', 'The Last Frontier'],
    ['Arizona', 'The Grand Canyon State'],
    ['Arkansas', 'The Natural State'],
    ['California', 'The Golden State'],
    ['Colorado', 'The Centennial State'],
    ['Connecticut', 'The Constitution State'],
    ['Delaware', 'The First State'],
    ['Florida', 'The Sunshine State'],
    ['Georgia', 'The Peach State'],
    ['Hawaii', 'The Aloha State'],
    ['Idaho', 'The Gem State'],
    ['Illinois', 'The Prairie State'],
    ['Indiana', 'The Hoosier State'],
    ['Iowa', 'The Hawkeye State'],
    ['Kansas', 'The Sunflower State'],
    ['Kentucky', 'The Bluegrass State'],
    ['Louisiana', 'The Pelican State'],
    ['Maine', 'The Pine Tree State'],
    ['Maryland', 'The Old Line State'],
    ['Massachusetts', 'The Bay State'],
    ['Michigan', 'The Great Lakes State'],
    ['Minnesota', 'The North Star State'],
    ['Mississippi', 'The Magnolia State'],
    ['Missouri', 'The Show-Me State'],
    ['Montana', 'The Treasure State'],
    ['Nebraska', 'The Cornhusker State'],
    ['Nevada', 'The Silver State'],
    ['New Hampshire', 'The Granite State'],
    ['New Jersey', 'The Garden State'],
    ['New Mexico', 'The Land of Enchantment'],
    ['New York', 'The Empire State'],
    ['North Carolina', 'The Tar Heel State'],
    ['North Dakota', 'The Peace Garden State'],
    ['Ohio', 'The Buckeye State'],
    ['Oklahoma', 'The Sooner State'],
    ['Oregon', 'The Beaver State'],
    ['Pennsylvania', 'The Keystone State'],
    ['Rhode Island', 'The Ocean State'],
    ['South Carolina', 'The Palmetto State'],
    ['South Dakota', 'The Mount Rushmore State'],
    ['Tennessee', 'The Volunteer State'],
    ['Texas', 'The Lone Star State'],
    ['Utah', 'The Beehive State'],
    ['Vermont', 'The Green Mountain State'],
    ['Virginia', 'The Old Dominion'],
    ['Washington', 'The Evergreen State'],
    ['West Virginia', 'The Mountain State'],
    ['Wisconsin', 'The Badger State'],
    ['Wyoming', 'The Equality State'],
  ]
  for (const [state, nickname] of NICKNAMES) {
    out.push(
      draft(
        `nick:${state}`,
        `What is the nickname of ${state}?`,
        nickname,
        NICKNAMES.map((row) => row[1]),
        `${state} is called ${nickname}.`,
      ),
    )
  }

  const MORE_CIVICS: [string, string][] = [
    ['Which branch can declare war?', 'Legislative'],
    ['Who signs bills into law?', 'The President'],
    ['Who can veto a bill?', 'The President'],
    ['What can Congress do if the president vetoes a bill?', 'Override the veto with a two-thirds vote'],
    ['Who confirms Supreme Court justices?', 'The Senate'],
    ['What is federalism?', 'Power shared between national and state governments'],
    ['What is the census?', 'A count of the population every ten years'],
    ['What is a ballot?', 'The list of choices in an election'],
    ['What is a primary election?', 'An election to choose a party candidate'],
    ['What is the role of a jury?', 'To decide the facts in a trial'],
    ['What is due process?', 'Fair treatment through the legal system'],
    ['What does the First Amendment protect?', 'Speech, religion, press, assembly and petition'],
  ]
  for (const [question, answer] of MORE_CIVICS) {
    out.push(
      draft(
        `civ2:${question}`,
        question,
        answer,
        MORE_CIVICS.map((row) => row[1]),
        `The answer is: ${answer}.`,
      ),
    )
  }

  for (const [zone, offset] of TIME_ZONES) {
    for (const hour of [6, 7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5]) {
      const central = hour === 12 ? 11 : hour === 1 ? 12 : hour - 1 + offset + 1
      const answer = ((hour - 1 + offset + 24) % 12) + 1
      out.push(
        numeric(
          `tz:${zone}:${hour}`,
          `On a twelve-hour clock, it is ${hour}:00 Eastern Standard Time. What hour is it in ${zone} Standard Time?`,
          answer,
          [1, -1, 2],
          `${zone} time is ${Math.abs(offset)} hour${Math.abs(offset) === 1 ? '' : 's'} ${offset === 0 ? 'the same as' : 'behind'} Eastern.`,
        ),
      )
      void central
    }
  }

  // Recall does not become high-school work merely because its wording is long.
  // Analytical senior tasks have their own deliberately authored source below.
  const middle = /^(amend:|civ2:|clang:)/
  return [...out.map((row) => ({ ...row, band: /^(cap|state|abbr|nick):/.test(row.key) ? '3-5' as const : middle.test(row.key) || /opportunity cost|monopoly|inflation|Cold War|Emancipation|Trail of Tears|Civil Rights|Underground Railroad|federal|naturalization|commander in chief/i.test(row.prompt) ? '6-8' as const : '3-5' as const })), ...socialEvidence()]
}
