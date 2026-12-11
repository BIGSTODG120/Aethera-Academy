// A question's bank family is its skill: "frac" is fractions, "x-interest" is
// the second generator of the same interest family. The bank keys templates
// ("mul:3x4"), so this module turns a key into one readable skill name and
// merges the generator variants that teach the same thing. Nothing here is a
// standard code: the framework label stays on the answer log.

/** Generator prefixes that mean "another pass at the same skill". */
const VARIANT = /^(?:[xy]|adv|mid)-/

// A family id is written into the answer log, so the two ids spelled the
// British way keep working for a record exported before this pass. The labels
// beside them are spelled the US way, which is all a family ever reads.
const RENAMED: Record<string, string> = { litres: 'liters', labour: 'labor' }

export function skillKey(family: string): string {
  const key = family.trim().toLowerCase()
  return (RENAMED[key] ?? key).replace(VARIANT, '')
}

/** Shared labels, keyed by the merged skill key. */
const LABELS: Record<string, string> = {
  // Math
  add: 'adding',
  sub: 'subtracting',
  mul: 'multiplication',
  mul2: 'two-digit multiplication',
  div: 'division',
  pct: 'percent of a number',
  frac: 'fractions of a whole',
  fradd: 'adding fractions',
  dec: 'decimals',
  area: 'area',
  perim: 'perimeter',
  vol: 'volume',
  avg: 'averages',
  cmp: 'comparing numbers',
  place: 'place value',
  prime: 'prime numbers',
  parity: 'even and odd',
  order: 'order of operations',
  int: 'simple interest',
  disc: 'discounts',
  speed: 'average speed',
  unit: 'unit price',
  sq: 'squares',
  round10: 'rounding to ten',
  round100: 'rounding to a hundred',
  pattern: 'number patterns',
  min: 'missing numbers',
  multi: 'multi-step problems',
  ratio: 'ratios',
  'a-lin': 'linear equations',
  'a-slope': 'slope',
  'a-fn': 'functions',
  'a-sys': 'systems of equations',
  'a-quad': 'quadratics',
  'a-exp': 'exponent rules',
  'a-expq': 'exponent rules',
  'a-prob': 'probability',
  'a-mean': 'mean',
  'a-median': 'median',
  'a-sci': 'scientific notation',
  'a-pctchg': 'percent change',
  'a-comp': 'compound growth',
  'e-add': 'adding to ten',
  'e-sub': 'subtracting within ten',
  'e-double': 'doubles',
  'e-ten': 'tens',
  'e-cmp': 'comparing numbers',
  'e-ord': 'position words',
  'e-ordn': 'ordinal numbers',
  'e-shape': 'shapes',
  'e-coin': 'coins',
  'e-coinn': 'coin values',
  'k2-plural': 'plurals (K–2)',
  'k2-more': 'one more (K–2)',
  'k2-less': 'one less (K–2)',
  'k2-half': 'halves (K–2)',
  'k2-skip2': 'skip counting (K–2)',
  'k2-facts': 'number facts (K–2)',
  'e-time': 'time on a clock',
  'e-story': 'one-step stories',

  // Reading
  def: 'word meanings',
  syn: 'synonyms',
  ant: 'antonyms',
  fill: 'sentence fit',
  pos: 'parts of speech',
  plural: 'plurals',
  idiom: 'idioms',
  homo: 'homophones',
  sv: 'subject–verb agreement',
  punc: 'punctuation',
  main: 'main idea',
  detail: 'details in a passage',
  purpose: 'author’s purpose',
  fig: 'figurative language',
  spell: 'spelling',
  rev: 'word choice',
  use: 'word use',
  morph: 'word parts',
  stype: 'sentence types',
  infer: 'inference',
  tone: 'tone',
  frag: 'complete sentences',

  // Science
  spd: 'speed',
  dist: 'distance',
  time: 'time and speed',
  den: 'density',
  force: 'force',
  work: 'work',
  ohm: 'Ohm’s law',
  power: 'power',
  press: 'pressure',
  mom: 'momentum',
  acc: 'acceleration',
  wave: 'waves',
  conv: 'unit conversion',
  tempdiff: 'temperature change',
  c2f: 'Celsius to Fahrenheit',
  f2c: 'Fahrenheit to Celsius',
  cal: 'calories',
  kg: 'kilograms to pounds',
  moon: 'moon cycles',
  pop: 'population growth',
  conc: 'concentration',
  space: 'planets',
  body: 'body systems',
  life: 'animal groups',
  chem: 'states of matter',
  phys: 'energy',
  earth: 'weather',
  sci: 'the scientific method',
  plant: 'plant growth',
  heart: 'heart rate',
  avg4: 'averaging trials',
  avgspeed: 'average speed',
  circ: 'circumference',
  disp: 'displacement volume',
  beats: 'heartbeats',
  breaths: 'breathing rate',
  sleep: 'sleep',
  water: 'water needs',

  // Social studies
  cap: 'state capitals',
  abbr: 'state abbreviations',
  nick: 'state nicknames',
  region: 'US regions',
  city: 'US cities',
  pres: 'presidents',
  presfact: 'presidents',
  amend: 'amendments',
  civ2: 'civics',
  land: 'landmarks',
  state: 'states',
  tz: 'time zones',
  ccap: 'country capitals',
  ccon: 'continents',
  ccur: 'currencies',
  clang: 'languages',
  rcountry: 'countries',
  fact: 'geography facts',

  // Health
  aid: 'first aid',
  breath: 'breathing rate',
  cubes: 'servings',
  exercise: 'exercise',
  fever: 'fever',
  group: 'food groups',
  growth: 'growth',
  liters: 'hydration',
  nutrient: 'nutrients',
  organ: 'organs',
  pulse: 'pulse',
  screen: 'screen time',
  servings: 'servings',
  steps: 'step counts',
  sugar: 'sugar',
  system: 'body systems',
  wash: 'hygiene',
  waterleft: 'hydration',

  // Money
  budget: 'budgets',
  ci: 'compound interest',
  coins: 'coin counts',
  final: 'sale price',
  goal: 'saving goals',
  monthly: 'monthly budgets',
  need: 'needs and wants',
  pctsave: 'saving rate',
  profit: 'profit',
  si: 'simple interest',
  tax: 'sales tax',
  term: 'savings terms',
  tip: 'tips',
  wage: 'wages',
  yearly: 'yearly savings',
  savings: 'savings',
  interest: 'interest',
  discount: 'discounts',
  bulk: 'bulk pricing',

  // Cyber
  cterm: 'cyber terms',
  flag: 'red flags',
  habit: 'safe habits',
  https: 'safe addresses',
  phish: 'phishing links',
  phishreal: 'phishing links',
  pii: 'personal information',
  pw: 'passwords',
  scam: 'scams',

  // AI logic
  aicon: 'AI concepts',
  alt: 'alternatives',
  bool: 'logic',
  deep: 'deepfakes',
  eth: 'AI ethics',
  human: 'human review',
  learn: 'how models learn',
  logic: 'logic',
  prompt: 'prompt quality',
  rule: 'rules',
  seq: 'sequences',
  sort: 'sorting',
  tok: 'tokens',
  two: 'pattern pairs',

  // Engineering
  blueprint: 'blueprints',
  bridge: 'bridges',
  'cm-mm': 'metric conversion',
  design: 'the design loop',
  fence: 'fences',
  gear: 'gears',
  lever: 'levers',
  load: 'load capacity',
  loop: 'robot loops',
  machine: 'simple machines',
  material: 'materials',
  pulley: 'pulleys',
  ramp: 'ramps',
  scale: 'scale drawings',
  series: 'series circuits',
  structure: 'structures',
  tool: 'tool safety',
  turn: 'turns and ratios',

  // Trades
  clips: 'cable clips',
  cut: 'board cuts',
  estimate: 'estimating',
  fastener: 'fasteners',
  fraction: 'fractions on a tape',
  labor: 'labor cost',
  lumber: 'lumber counts',
  maintenance: 'maintenance',
  paint: 'paint coverage',
  pipe: 'pipe conversion',
  safety: 'tool safety',
  tile: 'tile counts',
  trade: 'trade terms',
  trim: 'trim',

  // Debate
  audience: 'audience size',
  evidence: 'evidence',
  fallacy: 'fallacies',
  fit: 'speech timing',
  listen: 'listening',
  negotiate: 'negotiation',
  pace: 'speaking pace',
  qa: 'panel timing',
  scenario: 'conversation scenarios',
  vocab: 'debate vocabulary',

  // Construction and logistics
  construction: 'site work',
  concrete: 'concrete',
  drywall: 'drywall',
  rebar: 'rebar',
  roof: 'roofing',
  studs: 'studs',
  logistics: 'freight',
  fuel: 'fuel',
  lead: 'lead time',
  pallet: 'pallets',
  pick: 'picking',
  shipcost: 'shipping cost',
  truck: 'truck load',

  // Music
  beat: 'beat counting',
  note: 'note values',
  rest: 'rests',
  dyn: 'dynamics',
  tempo: 'tempo',
  rhythm: 'rhythm',
  inst: 'instrument families',
  pitch: 'pitch',
  meter: 'meter',
  key: 'keys',
  interval: 'intervals',
  chord: 'chords',
  form: 'form',
  staff: 'the staff',
  clef: 'clefs',
}

/** A few keys mean different things in different labs. */
const SUBJECT_LABELS: Record<string, string> = {
  'math:unit': 'unit price',
  'money:unit': 'unit price',
  'science:unit': 'choosing units',
  'engineering:area': 'area',
  'engineering:material': 'materials',
  'debate:structure': 'speech structure',
}

function prettify(key: string): string {
  const plain = key.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim()
  if (plain.startsWith('k2 ')) return `${plain.slice(3)} (K–2)`
  return plain
}

/** One readable name for a skill, e.g. `math` + `x-interest` → "interest". */
export function skillLabel(subject: string, family: string): string {
  const key = skillKey(family)
  const scoped = SUBJECT_LABELS[`${subject}:${key}`]
  if (scoped) return scoped
  const label = LABELS[key]
  if (label) return label
  const withBand = prettify(key)
  return withBand || 'mixed practice'
}
