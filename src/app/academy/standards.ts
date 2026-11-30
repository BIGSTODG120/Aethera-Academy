// State framework names used on labels, plans, worksheets and the parent
// report. The app does not claim per-question standard codes, so none are
// stored here: a framework name is a map, not a citation.

export interface StateStandard {
  name: string
  framework: string
  homeschoolRule: string
}

export const STATE_STANDARDS: Record<string, StateStandard> = {
  US: {
    name: 'United States',
    framework: 'US National Standards (CCSS + NGSS + CSTA)',
    homeschoolRule:
      'National baseline used when no state is selected: Common Core math and ELA, NGSS science, CSTA computer science, and the C3 social studies framework. Pick your state in Parent → Settings for state filing codes.',
  },
  AL: {
    name: 'Alabama',
    framework: 'Alabama Course of Study (ALCOS)',
    homeschoolRule: 'Church school, private school, or private tutor option; attendance log recommended.',
  },
  AK: {
    name: 'Alaska',
    framework: 'Alaska Content & Performance Standards',
    homeschoolRule: 'No state notification or testing required for standard home education.',
  },
  AZ: {
    name: 'Arizona',
    framework: 'Arizona Academic Standards',
    homeschoolRule: 'One-time Affidavit of Intent filed with County School Superintendent.',
  },
  AR: {
    name: 'Arkansas',
    framework: 'Arkansas Academic Standards',
    homeschoolRule: 'Annual Notice of Intent filed with local school district.',
  },
  CA: {
    name: 'California',
    framework: 'California Common Core & NGSS',
    homeschoolRule: 'Annual Private School Affidavit (PSA) or PSP/charter enrollment.',
  },
  CO: {
    name: 'Colorado',
    framework: 'Colorado Academic Standards (CAS)',
    homeschoolRule: '14-day annual written notice; evaluations in grades 3, 5, 7, 9, 11.',
  },
  CT: {
    name: 'Connecticut',
    framework: 'Connecticut Core Standards',
    homeschoolRule: 'Recommended annual Notice of Intent; 180 days equivalent instruction.',
  },
  DE: {
    name: 'Delaware',
    framework: 'Delaware Content Standards',
    homeschoolRule: 'Annual enrollment & attendance reporting to Delaware DOE.',
  },
  DC: {
    name: 'District of Columbia',
    framework: 'DC Common Core & NGSS',
    homeschoolRule: 'Annual Notification to OSSE; portfolio maintained for review.',
  },
  FL: {
    name: 'Florida',
    framework: 'Florida B.E.S.T. Standards',
    homeschoolRule: 'Notice of Intent, sequential portfolio of work samples, annual evaluation.',
  },
  GA: {
    name: 'Georgia',
    framework: 'Georgia Standards of Excellence (GSE)',
    homeschoolRule:
      'Annual Declaration of Intent to GaDOE; 180 days (4.5 hrs/day); annual progress report & standardized test every 3 years starting grade 3.',
  },
  HI: {
    name: 'Hawaii',
    framework: 'Hawaii Common Core Standards',
    homeschoolRule: 'Notice of Intent to local principal; annual progress report.',
  },
  ID: {
    name: 'Idaho',
    framework: 'Idaho Content Standards',
    homeschoolRule: 'No state notice or testing required; comparable instruction in core subjects.',
  },
  IL: {
    name: 'Illinois',
    framework: 'Illinois Learning Standards',
    homeschoolRule: 'Operates as private school; core subjects taught in English.',
  },
  IN: {
    name: 'Indiana',
    framework: 'Indiana Academic Standards',
    homeschoolRule: 'Attendance record kept for 180 days; instruction equivalent to public schools.',
  },
  IA: {
    name: 'Iowa',
    framework: 'Iowa Core Standards',
    homeschoolRule: 'Independent Private Instruction requires no reporting; CPI options available.',
  },
  KS: {
    name: 'Kansas',
    framework: 'Kansas College and Career Ready Standards',
    homeschoolRule: 'Register as non-accredited private school with Kansas State BOE.',
  },
  KY: {
    name: 'Kentucky',
    framework: 'Kentucky Academic Standards (KAS)',
    homeschoolRule: 'Annual letter of intent; attendance & scholarship records kept.',
  },
  LA: {
    name: 'Louisiana',
    framework: 'Louisiana Student Standards',
    homeschoolRule: 'Annual BESE Home Study application or nonpublic school registration.',
  },
  ME: {
    name: 'Maine',
    framework: 'Maine Learning Results',
    homeschoolRule: 'One-time Notice of Intent; annual letter & portfolio/assessment review.',
  },
  MD: {
    name: 'Maryland',
    framework: 'Maryland College & Career-Ready Standards',
    homeschoolRule: 'Notice 15 days prior; portfolio review or umbrella supervision.',
  },
  MA: {
    name: 'Massachusetts',
    framework: 'Massachusetts Curriculum Frameworks',
    homeschoolRule: 'Prior approval of education plan from local school committee.',
  },
  MI: {
    name: 'Michigan',
    framework: 'Michigan Academic Standards',
    homeschoolRule: 'No notice required unless claiming nonpublic school status.',
  },
  MN: {
    name: 'Minnesota',
    framework: 'Minnesota K-12 Academic Standards',
    homeschoolRule: 'Annual report to superintendent; annual standardized testing.',
  },
  MS: {
    name: 'Mississippi',
    framework: 'Mississippi College- and Career-Readiness Standards',
    homeschoolRule: 'Annual Certificate of Enrollment with school attendance officer.',
  },
  MO: {
    name: 'Missouri',
    framework: 'Missouri Learning Standards',
    homeschoolRule: '1,000 hours instruction annually (600 in core); daily log & sample portfolio.',
  },
  MT: {
    name: 'Montana',
    framework: 'Montana Content Standards',
    homeschoolRule: 'Annual notification to county superintendent; attendance & immunization records.',
  },
  NE: {
    name: 'Nebraska',
    framework: 'Nebraska College and Career Ready Standards',
    homeschoolRule: 'Annual Rule 13 exempt school filing with Nebraska DOE.',
  },
  NV: {
    name: 'Nevada',
    framework: 'Nevada Academic Content Standards',
    homeschoolRule: 'One-time Notice of Intent with educational plan filed with district.',
  },
  NH: {
    name: 'New Hampshire',
    framework: 'New Hampshire College & Career Ready Standards',
    homeschoolRule: 'One-time notification; portfolio or annual assessment maintained.',
  },
  NJ: {
    name: 'New Jersey',
    framework: 'New Jersey Student Learning Standards (NJSLS)',
    homeschoolRule: 'Academically equivalent instruction; no annual filing required.',
  },
  NM: {
    name: 'New Mexico',
    framework: 'New Mexico Common Core State Standards',
    homeschoolRule: 'Annual notification to NMPED within 30 days of starting.',
  },
  NY: {
    name: 'New York',
    framework: 'New York State Next Generation Learning Standards',
    homeschoolRule: 'Annual Notice of Intent, IHIP, quarterly reports, and annual assessment.',
  },
  NC: {
    name: 'North Carolina',
    framework: 'North Carolina Standard Course of Study',
    homeschoolRule: 'One-time Notice of Intent to DNPE; attendance log & annual standardized test.',
  },
  ND: {
    name: 'North Dakota',
    framework: 'North Dakota Content Standards',
    homeschoolRule: 'Annual statement of intent; assessments in grades 4, 6, 8, 10.',
  },
  OH: {
    name: 'Ohio',
    framework: "Ohio's Learning Standards",
    homeschoolRule: 'Annual exemption notification to local superintendent.',
  },
  OK: {
    name: 'Oklahoma',
    framework: 'Oklahoma Academic Standards (OAS)',
    homeschoolRule: 'Constitutional right; 180 days instruction, no state filing required.',
  },
  OR: {
    name: 'Oregon',
    framework: 'Oregon State Standards',
    homeschoolRule: 'One-time notice to ESD; testing in grades 3, 5, 8, 10.',
  },
  PA: {
    name: 'Pennsylvania',
    framework: 'Pennsylvania Core Standards',
    homeschoolRule: 'Annual notarized affidavit, portfolio log, evaluator review, testing grades 3, 5, 8.',
  },
  RI: {
    name: 'Rhode Island',
    framework: 'Rhode Island Core Standards',
    homeschoolRule: 'Annual approval by local school committee; attendance register.',
  },
  SC: {
    name: 'South Carolina',
    framework: 'South Carolina College- and Career-Ready Standards',
    homeschoolRule: 'Operate under district, SCAIHS, or third-option association; 180 days & portfolio.',
  },
  SD: {
    name: 'South Dakota',
    framework: 'South Dakota Content Standards',
    homeschoolRule: 'Annual alternative instruction notification filed with DOE/district.',
  },
  TN: {
    name: 'Tennessee',
    framework: 'Tennessee Academic Standards',
    homeschoolRule: 'Annual notice to local director or church-related umbrella school.',
  },
  TX: {
    name: 'Texas',
    framework: 'Texas Essential Knowledge and Skills (TEKS)',
    homeschoolRule: 'Bona fide curriculum covering reading, spelling, grammar, math, good citizenship.',
  },
  UT: {
    name: 'Utah',
    framework: 'Utah Core Standards',
    homeschoolRule: 'One-time signed affidavit filed with local school board.',
  },
  VT: {
    name: 'Vermont',
    framework: 'Vermont Framework of Standards',
    homeschoolRule: 'Annual enrollment notice & minimum course of study attestation.',
  },
  VA: {
    name: 'Virginia',
    framework: 'Virginia Standards of Learning (SOL)',
    homeschoolRule: 'Annual Notice of Intent by Aug 15; annual evidence of academic progress.',
  },
  WA: {
    name: 'Washington',
    framework: 'Washington State Learning Standards',
    homeschoolRule: 'Annual Declaration of Intent; annual standardized test or qualified assessment.',
  },
  WV: {
    name: 'West Virginia',
    framework: 'West Virginia College- and Career-Readiness Standards',
    homeschoolRule: 'One-time Notice of Intent; assessments in grades 3, 5, 8, 11.',
  },
  WI: {
    name: 'Wisconsin',
    framework: 'Wisconsin Standards for Mathematics & CS',
    homeschoolRule: 'Annual Form PI-1206 filed with DPI; 875 hours sequential instruction.',
  },
  WY: {
    name: 'Wyoming',
    framework: 'Wyoming Content and Performance Standards',
    homeschoolRule: 'Annual curriculum submission to local school district board.',
  },
}

export const DEFAULT_STATE = 'US'

export const STATE_LIST = Object.entries(STATE_STANDARDS)
  .map(([code, standard]) => ({ code, ...standard }))
  .sort((a, b) => {
    if (a.code === 'US') return -1
    if (b.code === 'US') return 1
    return a.name.localeCompare(b.name)
  })

export function getStandard(code: string): StateStandard & { code: string } {
  const key = code.toUpperCase()
  const standard = STATE_STANDARDS[key] ?? STATE_STANDARDS[DEFAULT_STATE]
  return { code: STATE_STANDARDS[key] ? key : DEFAULT_STATE, ...standard }
}
