import { draft, type Draft, shuffleWith } from './bank/core'

export type WordLevel = 'starting' | 'building' | 'extending'
export interface FrequentWord { word: string; sentence: string; note: string; level: WordLevel; wrong: string[] }

// Original examples, not a reproduced commercial word list. These sets pair
// common words with spelling instruction and connected text. They are practice
// supports, not a diagnostic reading level or a replacement for phonics.
// Approach: Reading Rockets / UFLI; sources linked in docs/content-audit.md.
type Row = [string, string, string, string, string, string]
const STARTING: Row[] = [
  ['the', '___ dog is asleep.', 'The letters th work together. The last sound can change in speech.', 'teh', 'th', 'hte'],
  ['a', 'I see ___ cat.', 'This one-letter word often has a relaxed vowel sound in a sentence.', 'aa', 'ay', 'ah'],
  ['I', '___ am glad.', 'Use a capital I when you write about yourself.', 'eye', 'ai', 'ii'],
  ['is', 'The ball ___ red.', 'The s sounds like /z/ in this word.', 'iz', 'iss', 'si'],
  ['it', 'The dog ran. ___ was fast.', 'Blend the short i sound and /t/. The capital starts a sentence.', 'itt', 'ti', 'iit'],
  ['in', 'The toy is ___ the box.', 'Blend the short i sound and /n/.', 'inn', 'ni', 'iin'],
  ['on', 'The cup is ___ the table.', 'Blend the vowel sound and /n/.', 'onn', 'noo', 'oon'],
  ['at', 'We are ___ home.', 'Blend short a and /t/.', 'att', 'ta', 'aat'],
  ['and', 'I have a pen ___ a book.', 'Listen for /a/, /n/, and /d/.', 'annd', 'adn', 'nad'],
  ['to', 'We walk ___ school.', 'The o can sound like /oo/ in this word.', 'too', 'tow', 'ot'],
  ['of', 'The lid ___ the box is blue.', 'Here f sounds like /v/.', 'ov', 'fo', 'off'],
  ['you', 'Can ___ help me?', 'The letters ou make the /oo/ sound here.', 'yoo', 'yu', 'uoy'],
  ['my', 'This is ___ hat.', 'At the end of this word, y sounds like long i.', 'mi', 'mye', 'ym'],
  ['we', '___ are a team.', 'The e has its long sound.', 'wee', 'ew', 'whee'],
  ['he', 'Sam is here. ___ can help.', 'The e has its long sound.', 'hee', 'eh', 'hie'],
  ['she', 'Ana is here. ___ can help.', 'The letters sh make one sound; e has its long sound.', 'shee', 'seh', 'hes'],
  ['me', 'Please help ___.', 'The e has its long sound.', 'mee', 'em', 'mie'],
  ['be', 'Please ___ kind.', 'The e has its long sound.', 'bee', 'eb', 'bey'],
  ['can', 'I ___ hop.', 'Blend /k/, short a, and /n/.', 'kan', 'cann', 'cna'],
  ['not', 'This is ___ my bag.', 'Blend /n/, the vowel, and /t/.', 'nott', 'nto', 'knot'],
  ['up', 'Look ___ at the sky.', 'Blend short u and /p/.', 'upp', 'pu', 'uup'],
  ['so', 'It is cold, ___ I wear a coat.', 'The o has its long sound.', 'sow', 'soo', 'os'],
  ['go', 'We ___ to the park.', 'The o has its long sound.', 'gow', 'goo', 'og'],
  ['no', 'There are ___ cookies left.', 'The o has its long sound.', 'know', 'noh', 'nno'],
]
const BUILDING: Row[] = [
  ['was', 'She ___ at school yesterday.', 'The a does not have its usual short sound; s sounds like /z/.', 'waz', 'wsa', 'wass'],
  ['are', 'We ___ ready.', 'The final e is silent in this word.', 'ar', 'aer', 'arr'],
  ['said', 'She ___ hello.', 'The letters ai make the short e sound here.', 'sed', 'sadi', 'saied'],
  ['have', 'I ___ a book right now.', 'The a is short even though this word ends with e.', 'hav', 'haev', 'hvae'],
  ['they', '___ are my friends.', 'The letters ey sound like long a here.', 'thay', 'tehy', 'thei'],
  ['there', 'Put the box over ___.', 'This word names a place. Notice th and the spelling ere.', 'their', 'they’re', 'ther'],
  ['their', 'The children put on ___ coats.', 'This spelling shows belonging to them.', 'there', 'they’re', 'thier'],
  ['come', 'Please ___ here.', 'The o sounds like short u; the final e is silent.', 'coame', 'coem', 'cmoe'],
  ['some', 'May I have ___ milk?', 'The o sounds like short u; the final e is silent.', 'sum', 'soem', 'smoe'],
  ['one', 'I have ___ nose.', 'Listen for the /w/ sound at the start of this special spelling.', 'won', 'oen', 'wun'],
  ['two', 'A pair of socks has ___ socks.', 'The w is silent in this number word.', 'too', 'to', 'tow'],
  ['do', 'What ___ you need?', 'The o sounds like /oo/.', 'doo', 'od', 'du'],
  ['does', 'What ___ she need?', 'The letters oe sound like short u here; s sounds like /z/.', 'duz', 'dose', 'deos'],
  ['what', '___ is your name?', 'Notice wh together and the vowel sound in your own voice.', 'wut', 'waht', 'whta'],
  ['where', '___ is my hat?', 'This question word asks about a place.', 'were', 'wear', 'wher'],
  ['who', '___ is at the door?', 'The w is silent; o sounds like /oo/.', 'hoo', 'woh', 'whow'],
  ['were', 'They ___ here yesterday.', 'Compare were with are; the spellings and sounds differ.', 'wer', 'wre', 'werr'],
  ['from', 'The gift came ___ my aunt.', 'The o has a relaxed sound in everyday speech.', 'form', 'frum', 'fomr'],
  ['your', 'Is this ___ hat?', 'This spelling shows belonging to you.', 'you’re', 'yore', 'yoru'],
  ['with', 'I went ___ my friend.', 'The letters th work together at the end.', 'wih', 'wiht', 'wth'],
  ['all', 'We ___ sat down.', 'The letters ll follow the vowel in this short word.', 'awl', 'al', 'lla'],
  ['little', 'The puppy is very ___.', 'Clap the two syllables; notice the ending tle.', 'littel', 'litle', 'litlle'],
  ['because', 'I wear a coat ___ it is cold.', 'Read both syllables and notice the spelling cause.', 'becaus', 'becuase', 'becase'],
  ['again', 'Please read it ___.', 'The ai may sound like short e or long a in U.S. speech.', 'agen', 'agian', 'agane'],
]
const EXTENDING: Row[] = [
  ['could', 'Yesterday I ___ not find my shoe.', 'The l is silent; ou has the vowel sound in good.', 'coud', 'cuold', 'cood'],
  ['would', 'I ___ like a glass of water.', 'The l is silent. Compare would, could, and should.', 'woud', 'wuold', 'wood'],
  ['should', 'You ___ wash your hands before eating.', 'The l is silent; sh makes one sound.', 'shoud', 'shuold', 'shood'],
  ['people', 'Many ___ came to the fair.', 'Notice the spelling eo and the ending ple.', 'peple', 'peopel', 'peeple'],
  ['every', 'I read ___ day.', 'Notice the spelling ery at the end.', 'evry', 'everi', 'eveyr'],
  ['many', 'How ___ books do you have?', 'The a sounds like short e in this word.', 'meny', 'manny', 'mnay'],
  ['any', 'Are there ___ apples left?', 'The a sounds like short e in this word.', 'eny', 'anny', 'ayn'],
  ['before', 'Wash your hands ___ lunch.', 'Read the two parts be and fore.', 'befor', 'befoer', 'bifore'],
  ['after', 'We clean up ___ lunch.', 'Read both syllables; notice the ending er.', 'aftr', 'aftar', 'aftre'],
  ['through', 'We walked ___ the tunnel.', 'The letters ough sound like /oo/ here.', 'throo', 'throug', 'thruogh'],
  ['thought', 'I ___ the book was funny.', 'The letters ough have a different sound than in through.', 'thout', 'thoght', 'thuoght'],
  ['enough', 'We have ___ chairs for everyone.', 'Here gh sounds like /f/.', 'enuf', 'enogh', 'enuogh'],
  ['friend', 'My best ___ is kind.', 'The letters ie sound like short e here.', 'freind', 'frend', 'friende'],
  ['family', 'My ___ eats dinner together.', 'Read each syllable; notice the ending ily.', 'famly', 'famliy', 'familee'],
  ['different', 'A square and a circle are ___ shapes.', 'Notice the double f and the ending ent.', 'diffrent', 'diferent', 'differant'],
  ['always', 'I ___ brush my teeth before bed.', 'Notice al at the start and ways at the end.', 'allways', 'alwasy', 'alwayz'],
  ['once', 'We visited the zoo ___ last year.', 'Like one, this word starts with a /w/ sound.', 'wunce', 'onec', 'ons'],
  ['only', 'I have ___ one pencil left.', 'The o has its long sound; y ends the word.', 'onley', 'olny', 'onli'],
  ['also', 'I like apples. I ___ like pears.', 'Read the two syllables; the final o is long.', 'allso', 'aslo', 'alsoe'],
  ['very', 'The water is ___ cold.', 'Notice the single r and the y at the end.', 'verry', 'veyr', 'veri'],
  ['about', 'This book is ___ animals.', 'The letters ou have the sound in out.', 'abuot', 'abowt', 'abaut'],
  ['around', 'We walked ___ the pond.', 'Read a and round; ou makes the sound in out.', 'aruond', 'arownd', 'arond'],
  ['another', 'May I have ___ turn?', 'Read the parts a, noth, and er.', 'anothr', 'anohter', 'annother'],
  ['together', 'We worked ___ on the puzzle.', 'Read all three syllables and notice th together.', 'togther', 'togehter', 'togeather'],
]

export const FREQUENT_WORDS: FrequentWord[] = ([['starting', STARTING], ['building', BUILDING], ['extending', EXTENDING]] as const)
  .flatMap(([level, rows]) => rows.map(([word, sentence, note, ...wrong]) => ({ word, sentence, note, wrong, level })))

export function frequentWordQuestions(): Draft[] {
  return FREQUENT_WORDS.map((entry) => ({
    ...draft(`frequent-${entry.level}:${entry.word}`, `Choose the correctly spelled word: ${entry.sentence}`, entry.word,
      entry.wrong, `${entry.sentence.replace('___', entry.sentence.startsWith('___') ? entry.word[0].toUpperCase() + entry.word.slice(1) : entry.word)} ${entry.note}`),
    band: entry.level === 'extending' ? '3-5' : 'K-2',
  }))
}

export function frequentDeck(level: WordLevel, seed: number, seen: readonly string[] = []): FrequentWord[] {
  const pool = FREQUENT_WORDS.filter((entry) => entry.level === level)
  const known = new Set(seen)
  return [...shuffleWith(pool.filter((entry) => !known.has(entry.word)), `word:${seed}`),
    ...pool.filter((entry) => known.has(entry.word)).sort((a, b) => seen.lastIndexOf(a.word) - seen.lastIndexOf(b.word))].slice(0, 8)
}
