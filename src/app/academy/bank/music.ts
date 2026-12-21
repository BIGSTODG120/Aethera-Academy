// Music: note and rest values, beat counting and time signatures, instrument
// families and how sound is made, dynamics and tempo, intervals, scales, keys
// and chords, plus rhythm word problems.
//
// Every item is hand-banded. K-2 stays concrete (clap it, count it, name the
// instrument); notation, keys and intervals start at 6-8. All content is
// deterministic: same questions on every device, no randomness, no clock.

import { draft, numeric, type Draft } from './core'

type Band = NonNullable<Draft['band']>

const NOTES = [
  { name: 'whole note', beats: 4 },
  { name: 'half note', beats: 2 },
  { name: 'quarter note', beats: 1 },
  { name: 'eighth note', beats: 0.5 },
  { name: 'dotted half note', beats: 3 },
  { name: 'dotted quarter note', beats: 1.5 },
] as const

const RESTS: Record<string, string> = {
  'whole note': 'whole rest',
  'half note': 'half rest',
  'quarter note': 'quarter rest',
  'eighth note': 'eighth rest',
  'dotted half note': 'dotted half rest',
  'dotted quarter note': 'dotted quarter rest',
}

const REST_POOL = ['whole rest', 'half rest', 'quarter rest', 'eighth rest']

const INSTRUMENTS: [string, string][] = [
  ['violin', 'String family'],
  ['viola', 'String family'],
  ['cello', 'String family'],
  ['double bass', 'String family'],
  ['guitar', 'String family'],
  ['harp', 'String family'],
  ['banjo', 'String family'],
  ['ukulele', 'String family'],
  ['trumpet', 'Brass family'],
  ['trombone', 'Brass family'],
  ['tuba', 'Brass family'],
  ['French horn', 'Brass family'],
  ['cornet', 'Brass family'],
  ['flute', 'Woodwind family'],
  ['clarinet', 'Woodwind family'],
  ['oboe', 'Woodwind family'],
  ['bassoon', 'Woodwind family'],
  ['saxophone', 'Woodwind family'],
  ['recorder', 'Woodwind family'],
  ['piccolo', 'Woodwind family'],
  ['snare drum', 'Percussion family'],
  ['timpani', 'Percussion family'],
  ['cymbals', 'Percussion family'],
  ['xylophone', 'Percussion family'],
  ['tambourine', 'Percussion family'],
  ['maracas', 'Percussion family'],
  ['triangle', 'Percussion family'],
  ['piano', 'Percussion family'],
]

const FAMILIES = ['String family', 'Brass family', 'Woodwind family', 'Percussion family']

const DYNAMICS: [string, string][] = [
  ['pianissimo', 'very soft'],
  ['piano', 'soft'],
  ['mezzo piano', 'moderately soft'],
  ['mezzo forte', 'moderately loud'],
  ['forte', 'loud'],
  ['fortissimo', 'very loud'],
  ['crescendo', 'gradually louder'],
  ['decrescendo', 'gradually softer'],
  ['diminuendo', 'gradually softer'],
  ['sforzando', 'a sudden strong accent'],
]

const TEMPO: [string, string][] = [
  ['grave', 'very slow and solemn'],
  ['largo', 'slow and broad'],
  ['adagio', 'slow'],
  ['andante', 'a walking pace'],
  ['moderato', 'a moderate speed'],
  ['allegro', 'fast'],
  ['vivace', 'lively and fast'],
  ['presto', 'very fast'],
  ['accelerando', 'gradually faster'],
  ['ritardando', 'gradually slower'],
  ['a tempo', 'return to the original speed'],
]

const MAJOR_SHARPS: [string, number][] = [
  ['G major', 1],
  ['D major', 2],
  ['A major', 3],
  ['E major', 4],
  ['B major', 5],
  ['F sharp major', 6],
  ['C sharp major', 7],
]

const MAJOR_FLATS: [string, number][] = [
  ['F major', 1],
  ['B flat major', 2],
  ['E flat major', 3],
  ['A flat major', 4],
  ['D flat major', 5],
  ['G flat major', 6],
  ['C flat major', 7],
]

const RELATIVE_MINOR: [string, string][] = [
  ['C major', 'A minor'],
  ['G major', 'E minor'],
  ['D major', 'B minor'],
  ['A major', 'F sharp minor'],
  ['E major', 'C sharp minor'],
  ['B major', 'G sharp minor'],
  ['F major', 'D minor'],
  ['B flat major', 'G minor'],
  ['E flat major', 'C minor'],
  ['A flat major', 'F minor'],
  ['D flat major', 'B flat minor'],
  ['F sharp major', 'D sharp minor'],
]

const INTERVALS: [string, number][] = [
  ['minor second', 1],
  ['major second', 2],
  ['minor third', 3],
  ['major third', 4],
  ['perfect fourth', 5],
  ['tritone', 6],
  ['perfect fifth', 7],
  ['minor sixth', 8],
  ['major sixth', 9],
  ['minor seventh', 10],
  ['major seventh', 11],
  ['octave', 12],
]

const INTERVAL_PAIRS: [string, string, string][] = [
  ['C', 'E', 'major third'],
  ['C', 'F', 'perfect fourth'],
  ['C', 'G', 'perfect fifth'],
  ['C', 'A', 'major sixth'],
  ['C', 'B', 'major seventh'],
  ['D', 'F', 'minor third'],
  ['E', 'G', 'minor third'],
  ['B', 'D', 'minor third'],
  ['F', 'B', 'tritone'],
  ['A', 'C', 'minor third'],
  ['G', 'B', 'major third'],
  ['D', 'A', 'perfect fifth'],
  ['E', 'B', 'perfect fifth'],
  ['F', 'A', 'major third'],
]

const TRIADS: [string, string, string][] = [
  ['C', 'C E G', 'C minor'],
  ['D', 'D F sharp A', 'D minor'],
  ['E', 'E G sharp B', 'E minor'],
  ['F', 'F A C', 'F minor'],
  ['G', 'G B D', 'G minor'],
  ['A', 'A C sharp E', 'A minor'],
]

const MINOR_TRIADS: [string, string][] = [
  ['A minor', 'A C E'],
  ['E minor', 'E G B'],
  ['B minor', 'B D F sharp'],
  ['D minor', 'D F A'],
  ['G minor', 'G B flat D'],
  ['C minor', 'C E flat G'],
  ['F minor', 'F A flat C'],
  ['F sharp minor', 'F sharp A C sharp'],
]

const MODES: [string, string][] = [
  ['Ionian', 'the same notes as the major scale'],
  ['Dorian', 'a minor scale with a raised sixth'],
  ['Phrygian', 'a minor scale with a lowered second'],
  ['Lydian', 'a major scale with a raised fourth'],
  ['Mixolydian', 'a major scale with a lowered seventh'],
  ['Aeolian', 'the natural minor scale'],
  ['Locrian', 'a natural minor scale with lowered second and fifth degrees'],
]

function add(
  out: Draft[],
  key: string,
  band: Band,
  prompt: string,
  answer: string,
  pool: string[],
  explanation: string,
): void {
  out.push({ ...draft(key, prompt, answer, pool, explanation), band })
}

function addCount(out: Draft[], key: string, band: Band, prompt: string, answer: number, explanation: string): void {
  out.push({ ...numeric(key, prompt, answer, [1, -1, 2, -2, 3], explanation), band })
}

// ---------------------------------------------------------------- K-2
function k2(out: Draft[]): void {
  // Note values: the three a young child meets first.
  const early = NOTES.filter((note) => note.name === 'whole note' || note.name === 'half note' || note.name === 'quarter note')
  for (const note of early) {
    addCount(out, `note:${note.name}:beats`, 'K-2', `How many beats does a ${note.name} get in 4/4?`, note.beats, `A ${note.name} gets ${note.beats} beats in 4/4.`)
    addCount(out, `note:${note.name}:4-4`, 'K-2', `In 4/4 time, how many beats does one ${note.name} last?`, note.beats, `One ${note.name} lasts ${note.beats} beat${note.beats === 1 ? '' : 's'}.`)
    addCount(out, `note:${note.name}:count`, 'K-2', `Count the beats: one ${note.name}. How many?`, note.beats, `One ${note.name} is ${note.beats} beat${note.beats === 1 ? '' : 's'}.`)
  }

  // Which lasts longer.
  const order: string[] = ['whole note', 'half note', 'quarter note', 'eighth note']
  for (let i = 0; i < order.length; i += 1) {
    for (let j = i + 1; j < order.length; j += 1) {
      add(out, `cmp:${i}:${j}:a`, 'K-2', `Which note lasts longer: ${order[i]} or ${order[j]}?`, order[i], order, `The ${order[i]} is longer than the ${order[j]}.`)
      add(out, `cmp:${i}:${j}:b`, 'K-2', `Which of these is the shorter note: ${order[j]} or ${order[i]}?`, order[j], order, `The ${order[j]} is shorter than the ${order[i]}.`)
    }
  }

  // Rests that match a note.
  for (const note of early) {
    add(
      out,
      `rest:${note.name}:match`,
      'K-2',
      `Which rest lasts as long as a ${note.name}?`,
      RESTS[note.name],
      REST_POOL,
      `A ${note.name} matches a ${RESTS[note.name]}.`,
    )
  }
  addCount(out, 'rest:quarter:beats', 'K-2', 'How many beats does a quarter rest get in 4/4?', 1, 'A quarter rest gets one beat.')
  addCount(out, 'rest:half:beats', 'K-2', 'How many beats does a half rest get in 4/4?', 2, 'A half rest gets two beats.')

  // Beat counting in the simplest meters.
  addCount(out, 'beat:4-4:measure', 'K-2', 'How many beats are in one measure of 4/4 time?', 4, '4/4 means four beats in a measure.')
  addCount(out, 'beat:3-4:measure', 'K-2', 'How many beats are in one measure of 3/4 time?', 3, '3/4 means three beats in a measure.')
  addCount(out, 'beat:2-4:measure', 'K-2', 'How many beats are in one measure of 2/4 time?', 2, '2/4 means two beats in a measure.')

  // Instrument families.
  for (const [instrument, family] of INSTRUMENTS) {
    add(
      out,
      `inst:${instrument}:family`,
      'K-2',
      `Which family does the ${instrument} belong to?`,
      family,
      FAMILIES,
      `The ${instrument} is in the ${family.toLowerCase()}.`,
    )
  }

  // Loud and soft, fast and slow, high and low.
  const lullaby = 'soft'
  add(out, 'dyn:lullaby', 'K-2', 'Is a lullaby usually loud or soft?', lullaby, ['loud', 'soft', 'silent', 'shouted'], 'A lullaby is soft.')
  add(out, 'dyn:forte', 'K-2', 'Does forte mean loud or soft?', 'loud', ['loud', 'soft', 'fast', 'slow'], 'Forte means loud.')
  add(out, 'dyn:piano', 'K-2', 'Does piano mean loud or soft?', 'soft', ['loud', 'soft', 'fast', 'slow'], 'Piano means soft.')
  add(out, 'dyn:march', 'K-2', 'Is a marching band usually loud or soft?', 'loud', ['loud', 'soft', 'silent', 'whispered'], 'A marching band is loud.')
  add(out, 'dyn:whisper', 'K-2', 'Is a whisper loud or soft?', 'soft', ['loud', 'soft', 'fast', 'low'], 'A whisper is soft.')

  add(out, 'tempo:fast', 'K-2', 'Which tempo is faster: allegro or adagio?', 'allegro', ['allegro', 'adagio', 'largo', 'grave'], 'Allegro is fast; adagio is slow.')
  add(out, 'tempo:slow', 'K-2', 'Which tempo is slower: adagio or presto?', 'adagio', ['adagio', 'presto', 'vivace', 'allegro'], 'Adagio is slow; presto is very fast.')
  add(out, 'tempo:turtle', 'K-2', 'Would a turtle’s walk be slow or fast music?', 'slow', ['slow', 'fast', 'loud', 'high'], 'A turtle’s walk suggests slow music.')
  add(out, 'tempo:rabbit', 'K-2', 'Would a hopping rabbit be slow or fast music?', 'fast', ['slow', 'fast', 'soft', 'low'], 'A hopping rabbit suggests fast music.')

  add(out, 'pitch:flute-tuba', 'K-2', 'Which sounds higher: a flute or a tuba?', 'flute', ['flute', 'tuba', 'drum', 'bass'], 'A flute sounds higher than a tuba.')
  add(out, 'pitch:piccolo-bass', 'K-2', 'Which sounds higher: a piccolo or a double bass?', 'piccolo', ['piccolo', 'double bass', 'tuba', 'timpani'], 'A piccolo is the highest of these.')
  add(out, 'pitch:bird-thunder', 'K-2', 'Which sounds higher: a bird or thunder?', 'bird', ['bird', 'thunder', 'drum', 'tuba'], 'A bird sounds higher than thunder.')
  add(out, 'pitch:mouse-bear', 'K-2', 'Which voice is higher: a mouse squeak or a bear growl?', 'mouse squeak', ['mouse squeak', 'bear growl', 'drum', 'tuba'], 'A squeak is higher than a growl.')

  // Clap-back rhythm sums, all inside ten.
  const clapNotes = [
    { name: 'quarter note', beats: 1 },
    { name: 'half note', beats: 2 },
    { name: 'quarter rest', beats: 1 },
  ]
  const combos: Draft[] = []
  for (const a of clapNotes) {
    for (const b of clapNotes) {
      for (const c of clapNotes) {
        const beats = a.beats + b.beats + c.beats
        if (beats > 8) continue
        const names = [a.name, b.name, c.name]
        combos.push({
          key: `clap:3:${names.join('|')}`,
          prompt: `How many beats: ${names[0]}, ${names[1]}, ${names[2]}?`,
          answer: String(beats),
          distractors: [],
          explanation: `${names.map((name) => clapNotes.find((n) => n.name === name)!.beats).join(' + ')} = ${beats} beats.`,
          band: 'K-2',
        })
      }
    }
  }
  // Four-note patterns give the rest of the K-2 pool, capped at ten beats.
  for (const a of clapNotes) {
    for (const b of clapNotes) {
      for (const c of clapNotes) {
        for (const d of clapNotes) {
          const beats = a.beats + b.beats + c.beats + d.beats
          if (beats < 5 || beats > 10) continue
          const names = [a.name, b.name, c.name, d.name]
          combos.push({
            key: `clap:4:${names.join('|')}`,
            prompt: `Count the beats: ${names.join(', ')}.`,
            answer: String(beats),
            distractors: [],
            explanation: `The pattern adds up to ${beats} beats.`,
            band: 'K-2',
          })
        }
      }
    }
  }
  for (const combo of combos.slice(0, 300)) {
    out.push({
      ...numeric(combo.key, combo.prompt, Number(combo.answer), [1, -1, 2, -2], combo.explanation),
      band: 'K-2',
    })
  }
}

// ---------------------------------------------------------------- 3-5
function grade35(out: Draft[]): void {
  // Note and rest values, including dotted notes.
  for (const note of NOTES) {
    addCount(out, `value:${note.name}:beats`, '3-5', `How many beats does a ${note.name} get in 4/4 time?`, note.beats, `A ${note.name} gets ${note.beats} beats in 4/4.`)
    add(
      out,
      `value:${note.name}:rest`,
      '3-5',
      `Which rest has the same length as a ${note.name}?`,
      RESTS[note.name],
      REST_POOL,
      `A ${note.name} and a ${RESTS[note.name]} are the same length.`,
    )
  }

  // Beats across measures.
  for (const [signature, beats] of [['4/4', 4] as const, ['3/4', 3] as const, ['2/4', 2] as const]) {
    addCount(out, `meter:${signature}:one`, '3-5', `How many beats are in one measure of ${signature}?`, beats, `${signature} has ${beats} beats per measure.`)
    addCount(out, `meter:${signature}:two`, '3-5', `How many beats are in two measures of ${signature}?`, beats * 2, `Two measures of ${signature} hold ${beats * 2} beats.`)
    addCount(out, `meter:${signature}:three`, '3-5', `How many beats are in three measures of ${signature}?`, beats * 3, `Three measures of ${signature} hold ${beats * 3} beats.`)
    addCount(out, `meter:${signature}:four`, '3-5', `How many beats are in four measures of ${signature}?`, beats * 4, `Four measures of ${signature} hold ${beats * 4} beats.`)
  }

  // Rhythm sums with mixed values.
  const rhythmNotes = [
    { name: 'quarter note', beats: 1 },
    { name: 'half note', beats: 2 },
    { name: 'dotted half note', beats: 3 },
    { name: 'whole note', beats: 4 },
  ]
  const sums: Draft[] = []
  for (const a of rhythmNotes) {
    for (const b of rhythmNotes) {
      for (const c of rhythmNotes) {
        const beats = a.beats + b.beats + c.beats
        if (beats < 5 || beats > 12) continue
        sums.push({
          key: `rhythm:3:${a.name}|${b.name}|${c.name}`,
          prompt: `With a quarter note as one beat, how many beats: ${a.name}, ${b.name}, ${c.name}?`,
          answer: String(beats),
          distractors: [],
          explanation: `${a.beats} + ${b.beats} + ${c.beats} = ${beats} beats.`,
          band: '3-5',
        })
      }
    }
  }
  for (const a of rhythmNotes) {
    for (const b of rhythmNotes) {
      for (const c of rhythmNotes) {
        for (const d of rhythmNotes) {
          const beats = a.beats + b.beats + c.beats + d.beats
          if (beats < 6 || beats > 12) continue
          sums.push({
            key: `rhythm:4:${a.name}|${b.name}|${c.name}|${d.name}`,
            prompt: `With a quarter note as one beat, add: ${a.name}, ${b.name}, ${c.name}, ${d.name}.`,
            answer: String(beats),
            distractors: [],
            explanation: `${a.beats} + ${b.beats} + ${c.beats} + ${d.beats} = ${beats} beats.`,
            band: '3-5',
          })
        }
      }
    }
  }
  for (const item of sums.slice(0, 125)) {
    out.push({ ...numeric(item.key, item.prompt, Number(item.answer), [1, -1, 2, -2], item.explanation), band: '3-5' })
  }

  // Instrument families, phrased differently from K-2.
  for (const [instrument, family] of INSTRUMENTS) {
    add(
      out,
      `fam:${instrument}:which`,
      '3-5',
      `The ${instrument} belongs to which instrument family?`,
      family,
      FAMILIES,
      `The ${instrument} belongs to the ${family.toLowerCase()}.`,
    )
  }

  // How instruments make sound.
  add(out, 'acoustic:string-length', '3-5', 'On a string instrument, a shorter string makes what kind of sound?', 'a higher sound', ['a higher sound', 'a lower sound', 'a quieter sound', 'no sound'], 'A shorter string vibrates faster, so the sound is higher.')
  add(out, 'acoustic:string-tight', '3-5', 'Tightening a guitar string makes the pitch do what?', 'go up', ['go up', 'go down', 'stay the same', 'stop'], 'More tension means a faster vibration and a higher pitch.')
  add(out, 'acoustic:string-thick', '3-5', 'A thicker string on the same instrument sounds how?', 'lower', ['lower', 'higher', 'louder', 'softer'], 'A thicker string vibrates more slowly, so it sounds lower.')
  add(out, 'acoustic:drum-tight', '3-5', 'Tightening a drum head makes its sound do what?', 'go higher', ['go higher', 'go lower', 'disappear', 'get slower'], 'A tighter drum head vibrates faster and sounds higher.')
  add(out, 'acoustic:blow', '3-5', 'How does a flute make its sound?', 'air vibrates in the tube', ['air vibrates in the tube', 'a string vibrates', 'a reed hits a bell', 'a hammer strikes a string'], 'A flute makes sound when air vibrates inside its tube.')
  add(out, 'acoustic:brass-buzz', '3-5', 'How does a trumpet make its sound?', 'the player’s lips buzz', ['the player’s lips buzz', 'a string vibrates', 'a reed vibrates', 'a drum head shakes'], 'Brass players buzz their lips into the mouthpiece.')

  // Dynamics and tempo vocabulary.
  for (const [term, meaning] of DYNAMICS) {
    add(out, `dyn:${term}`, '3-5', `What does ${term} mean in music?`, meaning, DYNAMICS.map((entry) => entry[1]), `${term} means ${meaning}.`)
  }
  for (const [term, meaning] of TEMPO) {
    add(out, `tempo:${term}`, '3-5', `What does ${term} mean in music?`, meaning, TEMPO.map((entry) => entry[1]), `${term} means ${meaning}.`)
  }

  // Whole steps and half steps.
  const steps: [string, string][] = [
    ['C to D', 'a whole step'],
    ['D to E', 'a whole step'],
    ['F to G', 'a whole step'],
    ['G to A', 'a whole step'],
    ['A to B', 'a whole step'],
    ['E to F', 'a half step'],
    ['B to C', 'a half step'],
  ]
  for (const [pair, answer] of steps) {
    add(out, `step:${pair}`, '3-5', `From ${pair} is which kind of step?`, answer, ['a whole step', 'a half step', 'an octave', 'a skip of two steps'], `${pair} is ${answer}.`)
  }
}

// ---------------------------------------------------------------- 6-8
function grade68(out: Draft[]): void {
  // Semitones per interval.
  for (const [name, semitones] of INTERVALS) {
    addCount(out, `interval:${name}:semitones`, '6-8', `How many semitones are in a ${name}?`, semitones, `A ${name} spans ${semitones} semitones.`)
  }
  // Name the interval from two notes.
  for (const [from, to, name] of INTERVAL_PAIRS) {
    add(
      out,
      `interval:${from}${to}:name`,
      '6-8',
      `What interval is ${from} up to ${to}?`,
      name,
      INTERVALS.map((entry) => entry[0]),
      `${from} to ${to} is a ${name}.`,
    )
  }

  // Key signatures, sharps and flats.
  for (const [key, count] of MAJOR_SHARPS) {
    addCount(out, `key:${key}:sharps`, '6-8', `How many sharps does ${key} have in its key signature?`, count, `${key} has ${count} sharp${count === 1 ? '' : 's'}.`)
    add(out, `key:${key}:sharps-order`, '6-8', `For ${key}, which standard sharp order supplies the sharps it needs?`, 'F C G D A E B', ['F C G D A E B', 'B E A D G C F', 'C G D A E B F', 'F B E A D G C'], 'Sharps always appear in the order F, C, G, D, A, E, B and the key uses the first ones.')
  }
  for (const [key, count] of MAJOR_FLATS) {
    addCount(out, `key:${key}:flats`, '6-8', `How many flats does ${key} have in its key signature?`, count, `${key} has ${count} flat${count === 1 ? '' : 's'}.`)
    add(out, `key:${key}:flats-order`, '6-8', `For ${key}, which standard flat order supplies the flats it needs?`, 'B E A D G C F', ['B E A D G C F', 'F C G D A E B', 'C F B E A D G', 'B G D A E C F'], 'Flats always appear in the order B, E, A, D, G, C, F.')
  }
  addCount(out, 'key:C:zero', '6-8', 'How many sharps or flats does C major have?', 0, 'C major has no sharps and no flats.')

  // Relative minors.
  for (const [major, minor] of RELATIVE_MINOR) {
    add(
      out,
      `key:${major}:relative`,
      '6-8',
      `What is the relative minor of ${major}?`,
      minor,
      RELATIVE_MINOR.map((entry) => entry[1]),
      `${major} and ${minor} share a key signature.`,
    )
  }

  // Scale patterns and degrees.
  const degreeNames: [string, string][] = [
    ['first degree', 'tonic'],
    ['second degree', 'supertonic'],
    ['third degree', 'mediant'],
    ['fourth degree', 'subdominant'],
    ['fifth degree', 'dominant'],
    ['sixth degree', 'submediant'],
    ['seventh degree', 'leading tone'],
  ]
  for (const [degree, name] of degreeNames) {
    add(
      out,
      `scale:${name}`,
      '6-8',
      `The ${degree} of a major scale is called what?`,
      name,
      degreeNames.map((entry) => entry[1]),
      `The ${degree} is the ${name}.`,
    )
  }
  add(out, 'scale:major:pattern', '6-8', 'A major scale is built on which pattern of whole and half steps?', 'whole whole half whole whole whole half', ['whole whole half whole whole whole half', 'whole half whole whole half whole whole', 'half whole whole whole half whole whole', 'whole whole whole half whole whole half'], 'The major scale is W-W-H-W-W-W-H.')
  add(out, 'scale:minor:pattern', '6-8', 'The natural minor scale is built on which pattern?', 'whole half whole whole half whole whole', ['whole half whole whole half whole whole', 'whole whole half whole whole whole half', 'half whole whole half whole whole whole', 'whole whole whole half whole whole half'], 'Natural minor is W-H-W-W-H-W-W.')
  addCount(out, 'scale:major:degrees', '6-8', 'How many notes are in a major scale before it repeats the tonic?', 7, 'A scale has seven different notes before the octave.')

  // Triad spelling.
  for (const [root, spelling, quality] of TRIADS) {
    add(
      out,
      `chord:${root}major:spell`,
      '6-8',
      `Which notes spell a ${root} major triad?`,
      spelling,
      ['C E G', 'D F sharp A', 'E G sharp B', 'F A C', 'G B D', 'A C sharp E'],
      `The ${root} major triad is ${spelling}.`,
    )
    add(
      out,
      `chord:${root}major:quality`,
      '6-8',
      `A triad built on ${root} with the notes ${spelling} is what quality?`,
      quality,
      ['major', 'minor', 'diminished', 'augmented'],
      `${spelling} is the ${root} major triad.`,
    )
  }
  for (const [name, spelling] of MINOR_TRIADS) {
    add(
      out,
      `chord:${name}:spell`,
      '6-8',
      `Which notes spell a ${name} triad?`,
      spelling,
      MINOR_TRIADS.map((entry) => entry[1]),
      `The ${name} triad is ${spelling}.`,
    )
  }

  // Compound meter.
  addCount(out, 'meter:6-8:per-measure', '6-8', 'How many eighth notes are in one measure of 6/8?', 6, '6/8 holds six eighth notes per measure.')
  addCount(out, 'meter:6-8:beats', '6-8', 'How many strong beats are usually felt in 6/8?', 2, '6/8 is felt in two groups of three.')
  addCount(out, 'meter:6-8:two', '6-8', 'How many eighth notes are in two measures of 6/8?', 12, 'Two measures of 6/8 hold twelve eighth notes.')
  add(out, 'meter:6-8:grouping', '6-8', 'In 6/8, how are the eighth notes grouped?', 'in two groups of three', ['in two groups of three', 'in three groups of two', 'in six single beats', 'in four groups'], '6/8 is a compound duple meter: two groups of three.')

  // Rhythm math with dotted values.
  addCount(out, 'dotted:half:eighths', '6-8', 'How many eighth notes fit inside a dotted half note?', 6, 'A dotted half is three beats, so six eighth notes.')
  addCount(out, 'dotted:quarter:eighths', '6-8', 'How many eighth notes fit inside a dotted quarter note?', 3, 'A dotted quarter is one and a half beats, so three eighth notes.')
  addCount(out, 'dotted:half:quarters', '6-8', 'How many quarter notes fit inside a dotted half note?', 3, 'A dotted half is three quarter notes.')
  addCount(out, 'dotted:quarter:beats', '6-8', 'How many beats does a dotted quarter note get in 4/4?', 1.5, 'The dot adds half the value: 1 + 0.5 = 1.5 beats.')

  // Form.
  const form: [string, string][] = [
    ['binary form', 'AB'],
    ['ternary form', 'ABA'],
    ['rondo form', 'ABACA'],
    ['theme and variations', 'a theme repeated with changes'],
    ['sonata form', 'exposition, development and recapitulation'],
    ['canon', 'the same melody entering later in imitation'],
    ['ostinato', 'a short pattern repeated throughout'],
    ['coda', 'a closing section'],
  ]
  for (const [name, meaning] of form) {
    add(out, `form:${name}`, '6-8', `What does ${name} mean in music?`, meaning, form.map((entry) => entry[1]), `${name}: ${meaning}.`)
  }
}

// ---------------------------------------------------------------- 9-12
function grade912(out: Draft[]): void {
  // Seventh chords.
  const sevenths: [string, string][] = [
    ['C major seventh', 'C E G B'],
    ['C dominant seventh', 'C E G B flat'],
    ['C minor seventh', 'C E flat G B flat'],
    ['D minor seventh', 'D F A C'],
    ['G dominant seventh', 'G B D F'],
    ['G major seventh', 'G B D F sharp'],
    ['A minor seventh', 'A C E G'],
    ['F major seventh', 'F A C E'],
  ]
  for (const [name, spelling] of sevenths) {
    add(
      out,
      `seventh:${name}`,
      '9-12',
      `Which notes spell a ${name} chord?`,
      spelling,
      sevenths.map((entry) => entry[1]),
      `A ${name} chord is ${spelling}.`,
    )
  }

  // Inversions.
  const inversions: [string, string][] = [
    ['C major, first inversion', 'E G C'],
    ['C major, second inversion', 'G C E'],
    ['G major, first inversion', 'B D G'],
    ['G major, second inversion', 'D G B'],
    ['F major, first inversion', 'A C F'],
    ['F major, second inversion', 'C F A'],
    ['A minor, first inversion', 'C E A'],
    ['A minor, second inversion', 'E A C'],
  ]
  for (const [name, spelling] of inversions) {
    add(
      out,
      `inversion:${name}`,
      '9-12',
      `Which notes spell ${name}?`,
      spelling,
      inversions.map((entry) => entry[1]),
      `${name} is spelled ${spelling}.`,
    )
  }

  // Compound and wide intervals.
  const compound: [string, number][] = [
    ['minor ninth', 13],
    ['major ninth', 14],
    ['minor tenth', 15],
    ['major tenth', 16],
    ['perfect eleventh', 17],
    ['perfect twelfth', 19],
  ]
  for (const [name, semitones] of compound) {
    addCount(out, `compound:${name}`, '9-12', `How many semitones are in a ${name}?`, semitones, `A ${name} spans ${semitones} semitones.`)
  }

  // Modes.
  for (const [name, meaning] of MODES) {
    add(out, `mode:${name}`, '9-12', `Which scale is described as ${meaning}?`, name, MODES.map((entry) => entry[0]), `${name}: ${meaning}.`)
  }

  // Minor key signatures.
  const minorKeys: [string, string][] = [
    ['A minor', 'no sharps or flats'],
    ['E minor', 'one sharp'],
    ['B minor', 'two sharps'],
    ['F sharp minor', 'three sharps'],
    ['C sharp minor', 'four sharps'],
    ['G sharp minor', 'five sharps'],
    ['D minor', 'one flat'],
    ['G minor', 'two flats'],
    ['C minor', 'three flats'],
    ['F minor', 'four flats'],
    ['B flat minor', 'five flats'],
  ]
  for (const [key, signature] of minorKeys) {
    add(out, `minkey:${key}`, '9-12', `What is the key signature of ${key}?`, signature, minorKeys.map((entry) => entry[1]), `${key} has ${signature}.`)
  }

  // Transposition.
  const transpositions: [string, string, string][] = [
    ['B flat trumpet', 'written C', 'sounds B flat'],
    ['B flat trumpet', 'written D', 'sounds C'],
    ['B flat trumpet', 'written F', 'sounds E flat'],
    ['E flat alto saxophone', 'written C', 'sounds E flat'],
    ['E flat alto saxophone', 'written A', 'sounds C'],
    ['F French horn', 'written C', 'sounds F'],
    ['F French horn', 'written G', 'sounds C'],
  ]
  for (const [instrument, written, sounds] of transpositions) {
    add(
      out,
      `transpose:${instrument}:${written}`,
      '9-12',
      `On a ${instrument}, ${written} ${sounds.startsWith('sounds') ? '' : 'sounds as'} what pitch?`,
      sounds,
      transpositions.map((entry) => entry[2]),
      `A ${instrument} sounds a written ${written.replace('written ', '')} as ${sounds.replace('sounds ', '')}.`,
    )
  }

  // Rhythm math at the sixteenth-note level.
  addCount(out, 'sixteenth:quarter', '9-12', 'How many sixteenth notes are in one quarter note?', 4, 'A quarter note equals four sixteenth notes.')
  addCount(out, 'sixteenth:dotted-quarter', '9-12', 'How many sixteenth notes are in a dotted quarter note?', 6, 'A dotted quarter is one and a half beats, so six sixteenths.')
  addCount(out, 'sixteenth:half', '9-12', 'How many sixteenth notes are in a half note?', 8, 'A half note is two beats, so eight sixteenths.')
  addCount(out, 'sixteenth:whole', '9-12', 'How many sixteenth notes are in a whole note?', 16, 'A whole note is four beats, so sixteen sixteenths.')
  addCount(out, 'meter:5-4', '9-12', 'How many quarter-note beats are in one measure of 5/4?', 5, '5/4 has five quarter-note beats.')
  addCount(out, 'meter:7-8', '9-12', 'How many eighth notes are in one measure of 7/8?', 7, '7/8 has seven eighth notes.')
  addCount(out, 'meter:12-8', '9-12', 'How many eighth notes are in one measure of 12/8?', 12, '12/8 has twelve eighth notes.')

  // Orchestration and range.
  const orchestration: [string, string][] = [
    ['Which string instrument plays the lowest notes?', 'double bass'],
    ['Which brass instrument uses a slide instead of valves?', 'trombone'],
    ['Which woodwind instrument is the lowest of the standard four?', 'bassoon'],
    ['Which instrument tunes the orchestra before a concert?', 'oboe'],
    ['Which percussion instrument can play definite pitches?', 'timpani'],
    ['Which instrument is the highest member of the woodwind family?', 'piccolo'],
    ['Which brass instrument is the highest?', 'trumpet'],
    ['Which string instrument is slightly larger than a violin?', 'viola'],
  ]
  for (const [prompt, answer] of orchestration) {
    add(
      out,
      `orch:${answer}`,
      '9-12',
      prompt,
      answer,
      ['double bass', 'trombone', 'bassoon', 'oboe', 'timpani', 'piccolo', 'trumpet', 'viola', 'cello', 'flute'],
      `The answer is the ${answer}.`,
    )
  }

  // Cadences and harmonic function.
  const cadences: [string, string][] = [
    ['perfect authentic cadence', 'V to I, both in root position, with the tonic in the soprano at the end'],
    ['half cadence', 'a phrase ending on V'],
    ['plagal cadence', 'IV to I'],
    ['deceptive cadence', 'V to vi instead of V to I'],
  ]
  for (const [name, meaning] of cadences) {
    add(out, `cadence:${name}`, '9-12', `What is a ${name}?`, meaning, cadences.map((entry) => entry[1]), `A ${name} is ${meaning}.`)
  }

  // Harmonic series and acoustics.
  add(out, 'acoustics:octave', '9-12', 'An octave has what frequency relationship between the two notes?', 'the upper note is twice the frequency', ['the upper note is twice the frequency', 'the upper note is half the frequency', 'the notes differ by 10 hertz', 'the upper note is three times the frequency'], 'An octave doubles the frequency.')
  add(out, 'acoustics:fifth', '9-12', 'A perfect fifth is closest to which frequency relationship?', 'three to two', ['three to two', 'two to one', 'four to three', 'five to four'], 'A perfect fifth is a 3:2 frequency relationship.')
  add(out, 'acoustics:fourth', '9-12', 'A perfect fourth is closest to which frequency relationship?', 'four to three', ['four to three', 'three to two', 'two to one', 'five to four'], 'A perfect fourth is a 4:3 relationship.')
  add(out, 'acoustics:harmonics', '9-12', 'The series of overtones above a fundamental is called what?', 'the harmonic series', ['the harmonic series', 'the chromatic scale', 'the circle of fifths', 'the overtone cadence'], 'Overtones form the harmonic series.')

  // Circle of fifths.
  add(out, 'circle:up', '9-12', 'Moving up a perfect fifth from C takes you to which key?', 'G', ['G', 'F', 'D', 'A'], 'The circle of fifths moves C to G.')
  add(out, 'circle:down', '9-12', 'Moving down a perfect fifth from C takes you to which key?', 'F', ['F', 'G', 'B flat', 'E'], 'Moving down a fifth from C gives F.')
  add(out, 'circle:sharps', '9-12', 'Each step clockwise around the circle of fifths adds how many sharps?', 'one', ['one', 'two', 'three', 'none'], 'Each clockwise step adds one sharp.')
  add(out, 'circle:flats', '9-12', 'Each step counter-clockwise around the circle of fifths adds how many flats?', 'one', ['one', 'two', 'three', 'none'], 'Each counter-clockwise step adds one flat.')

  // Texture and ensemble terms.
  const texture: [string, string][] = [
    ['monophonic texture', 'one melody with no accompaniment'],
    ['homophonic texture', 'a melody with chordal accompaniment'],
    ['polyphonic texture', 'two or more independent melodies at once'],
    ['symphony', 'a large work for orchestra, usually in four movements'],
    ['concerto', 'a work featuring a solo instrument with orchestra'],
    ['string quartet', 'two violins, a viola and a cello'],
  ]
  for (const [name, meaning] of texture) {
    add(out, `texture:${name}`, '9-12', `What is ${name}?`, meaning, texture.map((entry) => entry[1]), `${name}: ${meaning}.`)
  }
}

// ------------------------------------------------------- 6-8, extended
// Scales, staff reading, key-signature reverses and chord quality. These are
// systematic so every key and every staff position is covered exactly once.
const MAJOR_SCALES: [string, string][] = [
  ['C', 'C D E F G A B'],
  ['G', 'G A B C D E F sharp'],
  ['D', 'D E F sharp G A B C sharp'],
  ['A', 'A B C sharp D E F sharp G sharp'],
  ['E', 'E F sharp G sharp A B C sharp D sharp'],
  ['B', 'B C sharp D sharp E F sharp G sharp A sharp'],
  ['F', 'F G A B flat C D E'],
  ['B flat', 'B flat C D E flat F G A'],
  ['E flat', 'E flat F G A flat B flat C D'],
  ['A flat', 'A flat B flat C D flat E flat F G'],
  ['D flat', 'D flat E flat F G flat A flat B flat C'],
  ['G flat', 'G flat A flat B flat C flat D flat E flat F'],
]

const SHARPS_IN: [string, string][] = [
  ['G major', 'F sharp'],
  ['D major', 'F sharp and C sharp'],
  ['A major', 'F sharp, C sharp and G sharp'],
  ['E major', 'F sharp, C sharp, G sharp and D sharp'],
  ['B major', 'F sharp, C sharp, G sharp, D sharp and A sharp'],
  ['F sharp major', 'F sharp, C sharp, G sharp, D sharp, A sharp and E sharp'],
]

const FLATS_IN: [string, string][] = [
  ['F major', 'B flat'],
  ['B flat major', 'B flat and E flat'],
  ['E flat major', 'B flat, E flat and A flat'],
  ['A flat major', 'B flat, E flat, A flat and D flat'],
  ['D flat major', 'B flat, E flat, A flat, D flat and G flat'],
  ['G flat major', 'B flat, E flat, A flat, D flat, G flat and C flat'],
]

const TRIAD_QUALITY: [string, string][] = [
  ['C E G', 'major'],
  ['A C E', 'minor'],
  ['B D F', 'diminished'],
  ['C E G sharp', 'augmented'],
  ['D F sharp A', 'major'],
  ['D F A', 'minor'],
  ['E G sharp B', 'major'],
  ['E G B', 'minor'],
  ['F A C', 'major'],
  ['F A flat C', 'minor'],
  ['G B D', 'major'],
  ['G B flat D', 'minor'],
]

const TREBLE_LINES: [string, string][] = [
  ['first line', 'E'],
  ['second line', 'G'],
  ['third line', 'B'],
  ['fourth line', 'D'],
  ['fifth line', 'F'],
]

const TREBLE_SPACES: [string, string][] = [
  ['first space', 'F'],
  ['second space', 'A'],
  ['third space', 'C'],
  ['fourth space', 'E'],
]

const BASS_LINES: [string, string][] = [
  ['first line', 'G'],
  ['second line', 'B'],
  ['third line', 'D'],
  ['fourth line', 'F'],
  ['fifth line', 'A'],
]

const BASS_SPACES: [string, string][] = [
  ['first space', 'A'],
  ['second space', 'C'],
  ['third space', 'E'],
  ['fourth space', 'G'],
]

const ARTICULATION: [string, string][] = [
  ['staccato', 'short and detached'],
  ['legato', 'smooth and connected'],
  ['accent', 'a stronger attack on one note'],
  ['slur', 'play the notes in one smooth breath or bow'],
  ['tie', 'hold one note across two note values'],
]

const TRANSPOSING: [string, string][] = [
  ['piccolo', 'sounds an octave higher than written'],
  ['double bass', 'sounds an octave lower than written'],
  ['guitar', 'sounds an octave lower than written'],
  ['B flat trumpet', 'sounds a major second lower than written'],
  ['F French horn', 'sounds a perfect fifth lower than written'],
  ['E flat alto saxophone', 'sounds a major sixth lower than written'],
]

function grade68Extra(out: Draft[]): void {
  for (const [key, notes] of MAJOR_SCALES) {
    add(
      out,
      `scale:${key}:spell`,
      '6-8',
      `Which notes spell the ${key} major scale?`,
      notes,
      MAJOR_SCALES.map((entry) => entry[1]),
      `The ${key} major scale is ${notes}.`,
    )
  }

  for (const [key, count] of MAJOR_SHARPS) {
    add(
      out,
      `key:${key}:which-sharps`,
      '6-8',
      `Which notes are sharp in ${key}?`,
      SHARPS_IN.find((entry) => entry[0] === key)?.[1] ?? 'F sharp',
      SHARPS_IN.map((entry) => entry[1]),
      `${key} uses ${SHARPS_IN.find((entry) => entry[0] === key)?.[1] ?? 'F sharp'}.`,
    )
    addCount(out, `key:${key}:which-count`, '6-8', `How many notes are sharp in the key of ${key}?`, count, `${key} uses ${count} sharp${count === 1 ? '' : 's'}.`)
  }
  for (const [key, count] of MAJOR_FLATS) {
    add(
      out,
      `key:${key}:which-flats`,
      '6-8',
      `Which notes are flat in ${key}?`,
      FLATS_IN.find((entry) => entry[0] === key)?.[1] ?? 'B flat',
      FLATS_IN.map((entry) => entry[1]),
      `${key} uses ${FLATS_IN.find((entry) => entry[0] === key)?.[1] ?? 'B flat'}.`,
    )
    addCount(out, `key:${key}:which-flat-count`, '6-8', `How many notes are flat in the key of ${key}?`, count, `${key} uses ${count} flat${count === 1 ? '' : 's'}.`)
  }

  // Every diatonic interval in C major, both directions.
  const degrees = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
  const intervalBetween: Record<string, string> = {
    'C-D': 'major second',
    'C-E': 'major third',
    'C-F': 'perfect fourth',
    'C-G': 'perfect fifth',
    'C-A': 'major sixth',
    'C-B': 'major seventh',
    'D-E': 'major second',
    'D-F': 'minor third',
    'D-G': 'perfect fourth',
    'D-A': 'perfect fifth',
    'D-B': 'major sixth',
    'E-F': 'minor second',
    'E-G': 'minor third',
    'E-A': 'perfect fourth',
    'E-B': 'perfect fifth',
    'F-G': 'major second',
    'F-A': 'major third',
    'F-B': 'tritone',
    'G-A': 'major second',
    'G-B': 'major third',
    'A-B': 'major second',
  }
  for (let i = 0; i < degrees.length; i += 1) {
    for (let j = i + 1; j < degrees.length; j += 1) {
      const pair = `${degrees[i]}-${degrees[j]}`
      const name = intervalBetween[pair]
      if (!name) continue
      add(
        out,
        `diatonic:${pair}`,
        '6-8',
        `In C major, what interval is ${degrees[i]} up to ${degrees[j]}?`,
        name,
        INTERVALS.map((entry) => entry[0]),
        `${degrees[i]} to ${degrees[j]} is a ${name}.`,
      )
    }
  }

  // Meters beyond the simple ones.
  const meters: [string, number, string][] = [
    ['2/2', 2, 'two half-note beats per measure'],
    ['3/2', 3, 'three half-note beats per measure'],
    ['4/2', 4, 'four half-note beats per measure'],
    ['3/8', 3, 'three eighth notes per measure'],
    ['9/8', 9, 'nine eighth notes per measure, felt in three groups of three'],
    ['12/8', 12, 'twelve eighth notes per measure, felt in four groups of three'],
  ]
  for (const [signature, count, note] of meters) {
    addCount(out, `meter:${signature}:count`, '6-8', `How many ${signature.endsWith('/8') ? 'eighth notes' : 'half-note beats'} are in one measure of ${signature}?`, count, `${signature} has ${note}.`)
    add(out, `meter:${signature}:feel`, '6-8', `How is ${signature} grouped?`, note, meters.map((entry) => entry[2]), `${signature} has ${note}.`)
  }

  // Reading the staff.
  for (const [position, note] of [...TREBLE_LINES, ...TREBLE_SPACES]) {
    add(out, `staff:treble:${position}`, '6-8', `Which note sits on the ${position} of the treble staff?`, note, ['A', 'B', 'C', 'D', 'E', 'F', 'G'], `The ${position} of the treble staff is ${note}.`)
  }
  for (const [position, note] of [...BASS_LINES, ...BASS_SPACES]) {
    add(out, `staff:bass:${position}`, '6-8', `Which note sits on the ${position} of the bass staff?`, note, ['A', 'B', 'C', 'D', 'E', 'F', 'G'], `The ${position} of the bass staff is ${note}.`)
  }

  for (const [term, meaning] of ARTICULATION) {
    add(out, `articulation:${term}`, '6-8', `What does ${term} tell a player to do?`, meaning, ARTICULATION.map((entry) => entry[1]), `${term} means ${meaning}.`)
  }

  for (const [instrument, fact] of TRANSPOSING) {
    add(out, `transposing:${instrument}`, '6-8', `How does a ${instrument} relate to written pitch?`, fact, TRANSPOSING.map((entry) => entry[1]), `A ${instrument} ${fact}.`)
  }

  for (const [notes, quality] of TRIAD_QUALITY) {
    add(out, `quality:${notes}`, '6-8', `A triad spelled ${notes} is what quality?`, quality, ['major', 'minor', 'diminished', 'augmented'], `${notes} is a ${quality} triad.`)
  }

  addCount(out, 'rest:whole:beats', '6-8', 'How many beats does a whole rest get in 4/4?', 4, 'A whole rest fills the measure.')
  addCount(out, 'rest:eighth:beats', '6-8', 'How many eighth notes long is an eighth rest?', 1, 'An eighth rest lasts one eighth note.')
  // Solfège, ensembles and reverse key signatures.
  const solfege: [string, string][] = [
    ['first degree', 'do'],
    ['second degree', 're'],
    ['third degree', 'mi'],
    ['fourth degree', 'fa'],
    ['fifth degree', 'sol'],
    ['sixth degree', 'la'],
    ['seventh degree', 'ti'],
  ]
  for (const [degree, syllable] of solfege) {
    add(out, `solfege:${syllable}`, '6-8', `In movable-do major solfège, which syllable is the ${degree}?`, syllable, solfege.map((entry) => entry[1]), `The ${degree} is ${syllable}.`)
  }

  const ensembles: [string, string][] = [
    ['string quartet', 'two violins, a viola and a cello'],
    ['wind quintet', 'flute, oboe, clarinet, bassoon and horn'],
    ['piano trio', 'piano, violin and cello'],
    ['brass quintet', 'two trumpets, horn, trombone and tuba'],
    ['jazz trio', 'piano, bass and drums'],
    ['choir', 'a group of singers in parts'],
  ]
  for (const [name, players] of ensembles) {
    add(out, `ensemble:${name}`, '6-8', `What makes up a ${name}?`, players, ensembles.map((entry) => entry[1]), `A ${name} is ${players}.`)
  }

  for (const [key, count] of [...MAJOR_SHARPS, ...MAJOR_FLATS]) {
    add(
      out,
      `key:${key}:reverse`,
      '6-8',
      `A key signature with ${count} ${MAJOR_SHARPS.some((entry) => entry[0] === key) ? 'sharp' : 'flat'}${count === 1 ? '' : 's'} belongs to which major key?`,
      key,
      [...MAJOR_SHARPS, ...MAJOR_FLATS].map((entry) => entry[0]),
      `${key} has ${count} ${MAJOR_SHARPS.some((entry) => entry[0] === key) ? 'sharp' : 'flat'}${count === 1 ? '' : 's'}.`,
    )
  }

  // Leading tone and dominant for every major key taught at this level.
  const majorAnchors: [string, string, string][] = [
    ['C major', 'B', 'G'],
    ['G major', 'F sharp', 'D'],
    ['D major', 'C sharp', 'A'],
    ['A major', 'G sharp', 'E'],
    ['E major', 'D sharp', 'B'],
    ['B major', 'A sharp', 'F sharp'],
    ['F major', 'E', 'C'],
    ['B flat major', 'A', 'F'],
    ['E flat major', 'D', 'B flat'],
    ['A flat major', 'G', 'E flat'],
    ['D flat major', 'C', 'A flat'],
    ['G flat major', 'F', 'D flat'],
  ]
  const notePool = ['A', 'A sharp', 'B', 'C', 'C sharp', 'D', 'D sharp', 'E', 'F', 'F sharp', 'G', 'G sharp', 'B flat', 'E flat', 'A flat', 'D flat']
  for (const [key, leading, dominant] of majorAnchors) {
    add(out, `anchor:${key}:leading`, '6-8', `In ${key}, which note is the leading tone?`, leading, notePool, `The leading tone of ${key} is ${leading}.`)
    add(out, `anchor:${key}:dominant`, '6-8', `In ${key}, which note is the dominant?`, dominant, notePool, `The dominant of ${key} is ${dominant}.`)
  }

  addCount(out, 'eightnotes:half', '6-8', 'How many eighth notes are in a half note?', 4, 'A half note is two beats, so four eighth notes.')
  addCount(out, 'eightnotes:whole', '6-8', 'How many eighth notes are in a whole note?', 8, 'A whole note is four beats, so eight eighth notes.')
  addCount(out, 'eightnotes:dotted-half', '6-8', 'How many eighth notes are in a dotted half note?', 6, 'A dotted half is three beats, so six eighth notes.')

  add(out, 'dot:rule', '6-8', 'What does a dot after a note do to its length?', 'adds half of the note’s value', ['adds half of the note’s value', 'doubles the note’s value', 'adds one full beat', 'shortens the note'], 'A dot adds half the value of the note it follows.')
  add(out, 'dot:double', '6-8', 'A double dot adds how much to a note?', 'half the value, then a quarter more', ['half the value, then a quarter more', 'twice the value', 'one full beat', 'nothing'], 'The second dot adds half of the first dot’s added value.')
}

// ------------------------------------------------------ 9-12, extended
const ROMAN_KEYS: [string, string[]][] = [
  ['C major', ['C major', 'D minor', 'E minor', 'F major', 'G major', 'A minor']],
  ['G major', ['G major', 'A minor', 'B minor', 'C major', 'D major', 'E minor']],
  ['D major', ['D major', 'E minor', 'F sharp minor', 'G major', 'A major', 'B minor']],
  ['A major', ['A major', 'B minor', 'C sharp minor', 'D major', 'E major', 'F sharp minor']],
  ['F major', ['F major', 'G minor', 'A minor', 'B flat major', 'C major', 'D minor']],
  ['B flat major', ['B flat major', 'C minor', 'D minor', 'E flat major', 'F major', 'G minor']],
  ['E flat major', ['E flat major', 'F minor', 'G minor', 'A flat major', 'B flat major', 'C minor']],
]

const ROMAN_LABELS = ['tonic (I)', 'supertonic (ii)', 'mediant (iii)', 'subdominant (IV)', 'dominant (V)', 'submediant (vi)']

const SEVENTH_EXTRA: [string, string][] = [
  ['D dominant seventh', 'D F sharp A C'],
  ['A dominant seventh', 'A C sharp E G'],
  ['E dominant seventh', 'E G sharp B D'],
  ['B dominant seventh', 'B D sharp F sharp A'],
  ['F dominant seventh', 'F A C E flat'],
  ['B flat dominant seventh', 'B flat D F A flat'],
  ['E flat dominant seventh', 'E flat G B flat D flat'],
  ['A flat dominant seventh', 'A flat C E flat G flat'],
]

const INVERSION_EXTRA: [string, string][] = [
  ['D major, first inversion', 'F sharp A D'],
  ['D major, second inversion', 'A D F sharp'],
  ['E major, first inversion', 'G sharp B E'],
  ['E major, second inversion', 'B E G sharp'],
  ['B flat major, first inversion', 'D F B flat'],
  ['B flat major, second inversion', 'F B flat D'],
  ['E flat major, first inversion', 'G B flat E flat'],
  ['E flat major, second inversion', 'B flat E flat G'],
]

const SPECIAL_CHORDS: [string, string][] = [
  ['C suspended fourth', 'C F G'],
  ['G suspended second', 'G A D'],
  ['C augmented', 'C E G sharp'],
  ['B diminished', 'B D F'],
  ['F sharp diminished', 'F sharp A C'],
  ['D diminished seventh', 'D F A flat C flat'],
  ['A half-diminished seventh', 'A C E flat G'],
  ['C added ninth', 'C E G D'],
]

const RATIOS: [string, string][] = [
  ['minor third', '6 to 5'],
  ['major third', '5 to 4'],
  ['perfect fourth', '4 to 3'],
  ['perfect fifth', '3 to 2'],
  ['minor sixth', '8 to 5'],
  ['major sixth', '5 to 3'],
]

const IRREGULAR_METERS: [string, string][] = [
  ['5/8', 'three plus two, or two plus three'],
  ['7/8', 'two plus two plus three'],
  ['9/8', 'three groups of three'],
  ['11/8', 'three plus three plus three plus two'],
]

const FORM_DEEP: [string, string][] = [
  ['exposition', 'the first section of sonata form, presenting the themes'],
  ['development', 'the middle of sonata form, where themes are transformed'],
  ['recapitulation', 'the return of the themes in the home key'],
  ['ritornello', 'a recurring orchestral passage in a Baroque concerto'],
  ['fugue', 'a contrapuntal form built on a subject and its answer'],
  ['through-composed', 'music with no repeated sections'],
  ['strophic', 'the same music repeated for each verse'],
  ['motif', 'a short musical idea that is developed'],
]

const COUNTERPOINT: [string, string][] = [
  ['first species counterpoint', 'note against note'],
  ['second species counterpoint', 'two notes against one'],
  ['third species counterpoint', 'four notes against one'],
  ['fourth species counterpoint', 'suspensions with syncopation'],
  ['fifth species counterpoint', 'florid counterpoint mixing the earlier species'],
  ['imitation', 'one voice repeats a phrase stated by another'],
  ['inversion of a melody', 'the melody turned upside down'],
  ['retrograde', 'the melody played backward'],
]

const SCALES_TYPES: [string, string][] = [
  ['chromatic scale', 'twelve semitones in order'],
  ['whole-tone scale', 'only whole steps'],
  ['pentatonic scale', 'five notes per octave'],
  ['blues scale', 'a minor pentatonic with an added lowered fifth'],
  ['harmonic minor scale', 'natural minor with a raised seventh'],
  ['melodic minor scale', 'natural minor with a raised sixth and seventh ascending'],
]

function grade912Extra(out: Draft[]): void {
  for (const [key, chords] of ROMAN_KEYS) {
    for (let i = 0; i < chords.length; i += 1) {
      add(
        out,
        `roman:${key}:${i}`,
        '9-12',
        `In ${key}, which chord is the ${ROMAN_LABELS[i]}?`,
        chords[i],
        chords,
        `In ${key}, the ${ROMAN_LABELS[i]} chord is ${chords[i]}.`,
      )
    }
  }

  for (const [name, spelling] of SEVENTH_EXTRA) {
    add(out, `seventh:${name}`, '9-12', `Which notes spell a ${name} chord?`, spelling, [...SEVENTH_EXTRA.map((entry) => entry[1]), 'C E G B'], `A ${name} chord is ${spelling}.`)
  }
  for (const [name, spelling] of INVERSION_EXTRA) {
    add(out, `inversion:${name}`, '9-12', `Which notes spell ${name}?`, spelling, INVERSION_EXTRA.map((entry) => entry[1]), `${name} is spelled ${spelling}.`)
  }
  for (const [name, spelling] of SPECIAL_CHORDS) {
    add(out, `chord:${name}`, '9-12', `Which notes spell a ${name} chord?`, spelling, SPECIAL_CHORDS.map((entry) => entry[1]), `A ${name} chord is ${spelling}.`)
  }

  for (const [interval, ratio] of RATIOS) {
    add(out, `ratio:${interval}`, '9-12', `In just intonation, a ${interval} has which frequency ratio?`, ratio, RATIOS.map((entry) => entry[1]), `A just ${interval} is ${ratio}.`)
  }

  for (const [meter, grouping] of IRREGULAR_METERS) {
    add(out, `irregular:${meter}`, '9-12', `Which is one possible grouping of eighth notes in ${meter}?`, grouping, IRREGULAR_METERS.map((entry) => entry[1]), `${grouping} is one possible grouping in ${meter}; the score and accents determine the grouping.`)
  }

  for (const [term, meaning] of FORM_DEEP) {
    add(out, `form:${term}`, '9-12', `What is ${term} in musical form?`, meaning, FORM_DEEP.map((entry) => entry[1]), `${term}: ${meaning}.`)
  }
  for (const [term, meaning] of COUNTERPOINT) {
    add(out, `counterpoint:${term}`, '9-12', `What is ${term}?`, meaning, COUNTERPOINT.map((entry) => entry[1]), `${term}: ${meaning}.`)
  }
  for (const [term, meaning] of SCALES_TYPES) {
    add(out, `scale:${term}`, '9-12', `Which scale is described as ${meaning}?`, term, SCALES_TYPES.map((entry) => entry[0]), `${term}: ${meaning}.`)
  }

  // Interval inversion: number and quality flip.
  const inversionsOf: [string, string][] = [
    ['major second', 'minor seventh'],
    ['major third', 'minor sixth'],
    ['perfect fourth', 'perfect fifth'],
    ['minor third', 'major sixth'],
    ['major sixth', 'minor third'],
    ['minor seventh', 'major second'],
    ['perfect fifth', 'perfect fourth'],
    ['tritone', 'tritone'],
  ]
  for (const [interval, inverted] of inversionsOf) {
    add(out, `invinterval:${interval}`, '9-12', `What is the inversion of a ${interval}?`, inverted, inversionsOf.map((entry) => entry[1]), `Inverting a ${interval} gives a ${inverted}.`)
  }

  // Modes and their parent major scale.
  const modeParent: [string, string][] = [
    ['D Dorian', 'C major'],
    ['E Phrygian', 'C major'],
    ['F Lydian', 'C major'],
    ['G Mixolydian', 'C major'],
    ['A Aeolian', 'C major'],
    ['B Locrian', 'C major'],
    ['G Dorian', 'F major'],
  ]
  for (const [mode, parent] of modeParent) {
    add(
      out,
      `modeparent:${mode}`,
      '9-12',
      `Which major scale shares its notes with ${mode}?`,
      parent,
      MAJOR_SCALES.map((entry) => `${entry[0]} major`),
      `${mode} uses the notes of ${parent}.`,
    )
  }

  // Leading tone of every minor key (the raised seventh).
  const minorLeading: [string, string][] = [
    ['A minor', 'G sharp'],
    ['E minor', 'D sharp'],
    ['B minor', 'A sharp'],
    ['F sharp minor', 'E sharp'],
    ['C sharp minor', 'B sharp'],
    ['D minor', 'C sharp'],
    ['G minor', 'F sharp'],
    ['C minor', 'B natural'],
  ]
  for (const [key, note] of minorLeading) {
    add(
      out,
      `leading:${key}`,
      '9-12',
      `In ${key}, which note is the leading tone?`,
      note,
      ['G sharp', 'D sharp', 'A sharp', 'E sharp', 'B sharp', 'C sharp', 'F sharp', 'B natural'],
      `The leading tone of ${key} is ${note}.`,
    )
  }

  // Secondary dominants: V of V.
  const secondary: [string, string][] = [
    ['C major', 'D major'],
    ['G major', 'A major'],
    ['D major', 'E major'],
    ['F major', 'G major'],
    ['B flat major', 'C major'],
    ['A major', 'B major'],
  ]
  for (const [key, chord] of secondary) {
    add(
      out,
      `secondary:${key}`,
      '9-12',
      `In ${key}, which chord is the secondary dominant of V?`,
      chord,
      secondary.map((entry) => entry[1]),
      `In ${key}, V of V is ${chord}.`,
    )
  }

  // Score order and orchestral layout.
  const scoreOrder: [string, string][] = [
    ['Which family is listed at the top of a full orchestral score?', 'woodwinds'],
    ['Which family sits nearest the conductor in a standard orchestra?', 'strings'],
    ['Where do the horns usually sit in an orchestra?', 'behind the woodwinds'],
    ['Which section normally sits at the back of the orchestra?', 'percussion and brass'],
    ['In a string quartet score, which instrument is on top?', 'first violin'],
    ['In a choral score, which part is on top?', 'soprano'],
  ]
  for (const [prompt, answer] of scoreOrder) {
    add(out, `score:${answer}`, '9-12', prompt, answer, ['woodwinds', 'strings', 'behind the woodwinds', 'percussion and brass', 'first violin', 'soprano'], `The answer is ${answer}.`)
  }

  // Harmonic function.
  const functions: [string, string][] = [
    ['a secondary dominant', 'a dominant chord that temporarily tonicizes another chord'],
    ['a pivot chord', 'a chord shared by the old and new key during a modulation'],
    ['an augmented sixth chord', 'a chromatic chord that pushes toward the dominant'],
    ['a Neapolitan chord', 'a major triad built on the lowered second degree'],
  ]
  for (const [name, meaning] of functions) {
    add(out, `function:${name}`, '9-12', `What is ${name}?`, meaning, functions.map((entry) => entry[1]), `${name} is ${meaning}.`)
  }

  addCount(out, 'sixteenth:dotted-half', '9-12', 'How many sixteenth notes are in a dotted half note?', 12, 'A dotted half is three beats, so twelve sixteenths.')
  addCount(out, 'sixteenth:dotted-whole', '9-12', 'How many sixteenth notes are in a dotted whole note?', 24, 'A dotted whole is six beats, so twenty-four sixteenths.')
  addCount(out, 'meter:5-8', '9-12', 'How many eighth notes are in one measure of 5/8?', 5, '5/8 holds five eighth notes.')
  addCount(out, 'meter:11-8', '9-12', 'How many eighth notes are in one measure of 11/8?', 11, '11/8 holds eleven eighth notes.')

  // Relative major, voice ranges, clefs and cadence recognition.
  const relativeMajor: [string, string][] = [
    ['A minor', 'C major'],
    ['E minor', 'G major'],
    ['B minor', 'D major'],
    ['F sharp minor', 'A major'],
    ['C sharp minor', 'E major'],
    ['D minor', 'F major'],
    ['G minor', 'B flat major'],
    ['C minor', 'E flat major'],
    ['F minor', 'A flat major'],
  ]
  for (const [minor, major] of relativeMajor) {
    add(out, `relative:${minor}`, '9-12', `What is the relative major of ${minor}?`, major, relativeMajor.map((entry) => entry[1]), `${minor} shares its key signature with ${major}.`)
  }

  const clefs: [string, string][] = [
    ['viola', 'alto clef'],
    ['cello', 'bass clef'],
    ['flute', 'treble clef'],
    ['bassoon', 'bass clef'],
    ['trombone', 'bass clef'],
    ['piccolo', 'treble clef'],
  ]
  for (const [instrument, clef] of clefs) {
    add(out, `clef:${instrument}`, '9-12', `Which clef does a ${instrument} normally read?`, clef, ['treble clef', 'bass clef', 'alto clef', 'tenor clef'], `A ${instrument} normally reads the ${clef}.`)
  }

  const voices: [string, string][] = [
    ['soprano', 'the highest female voice'],
    ['alto', 'the lower female voice'],
    ['tenor', 'the higher male voice'],
    ['bass', 'the lowest male voice'],
  ]
  for (const [voice, range] of voices) {
    add(out, `voice:${voice}`, '9-12', `Which voice part is ${range}?`, voice, voices.map((entry) => entry[0]), `The ${voice} is ${range}.`)
  }

  const cadenceByProgression: [string, string][] = [
    ['V to I, both in root position, ending with tonic in the soprano', 'perfect authentic cadence'],
    ['IV to I', 'plagal cadence'],
    ['V to vi', 'deceptive cadence'],
    ['a phrase stopping on V', 'half cadence'],
  ]
  for (const [progression, cadence] of cadenceByProgression) {
    add(out, `cadprog:${cadence}`, '9-12', `Which cadence is ${progression}?`, cadence, cadenceByProgression.map((entry) => entry[1]), `${progression} is a ${cadence}.`)
  }

  const seventhQuality: [string, string][] = [
    ['C E G B', 'major seventh chord'],
    ['C E G B flat', 'dominant seventh chord'],
    ['C E flat G B flat', 'minor seventh chord'],
    ['B D F A flat', 'diminished seventh chord'],
    ['A C E flat G', 'half-diminished seventh chord'],
    ['C E G sharp B', 'augmented major seventh chord'],
  ]
  for (const [notes, quality] of seventhQuality) {
    add(out, `seventhquality:${notes}`, '9-12', `A seventh chord spelled ${notes} is what quality?`, quality, seventhQuality.map((entry) => entry[1]), `${notes} is a ${quality}.`)
  }
}

export function buildMusic(): Draft[] {
  const out: Draft[] = []
  k2(out)
  grade35(out)
  grade68(out)
  grade68Extra(out)
  grade912(out)
  grade912Extra(out)
  return out
}
