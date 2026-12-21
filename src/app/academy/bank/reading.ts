import { vocabularyReason } from './teaching'
// Reading: vocabulary in five question shapes, plus grammar, mechanics,
// figurative language and comprehension passages.

import { draft, type Draft } from './core'

// These pools contain related words taught elsewhere in the same bank.
// Exclude alternatives from the answer's semantic neighborhood so a seed
// cannot make two defensible synonyms/opposites appear in the same item.
const SEMANTIC_NEIGHBORS = [
  ['huge', 'colossal', 'immense', 'enormous', 'gigantic', 'massive', 'vast'],
  ['brave', 'bold', 'fearless', 'daring', 'courageous'],
  ['cowardly', 'timid', 'bashful', 'afraid'],
  ['quick', 'rapid', 'swift', 'fast', 'lively', 'energetic', 'brisk'],
  ['slow', 'sluggish', 'inactive', 'idle'],
  ['rough', 'uneven', 'jagged'],
  ['gentle', 'mild', 'soft'],
  ['harsh', 'severe', 'ferocious', 'fierce'],
  ['strong', 'sturdy', 'robust'],
  ['steady', 'stable', 'stability', 'firm'],
  ['rigid', 'stiff'],
  ['quiet', 'silent', 'stillness', 'silence'],
  ['calm', 'serene', 'peaceful'],
  ['tired', 'weary', 'exhausted'],
  ['construct', 'build', 'assemble', 'create', 'invent', 'produce', 'generate'],
  ['examine', 'inspect', 'observe', 'scrutinize', 'notice'],
  ['explain', 'clarify', 'describe', 'depict', 'elaborate', 'interpret', 'reword'],
  ['smart', 'clever', 'witty', 'amusing'],
  ['idea', 'thought', 'concept', 'plan', 'method', 'procedure'],
  ['reliable', 'dependable', 'faithful', 'loyal'],
  ['eager', 'enthusiastic', 'keen'],
]
export function distinctReadingOptions(answer: string, pool: string[]): string[] {
  const neighbors = new Set(SEMANTIC_NEIGHBORS.filter(group => group.includes(answer)).flat())
  return pool.filter(option => option === answer || !neighbors.has(option))
}

type Word = [string, string, string, string, string, string]
// word, meaning, synonym, antonym, part of speech, fill-in sentence

const WORDS: Word[] = [
  ['abundant', 'more than enough', 'plentiful', 'scarce', 'adjective', 'The garden had ___ tomatoes.'],
  ['ancient', 'very old', 'aged', 'modern', 'adjective', 'The museum showed ___ pottery.'],
  ['brave', 'showing courage', 'fearless', 'cowardly', 'adjective', 'The ___ firefighter entered the building.'],
  ['calm', 'peaceful and quiet', 'serene', 'agitated', 'adjective', 'The lake was ___ at dawn.'],
  ['cautious', 'careful to avoid danger', 'wary', 'reckless', 'adjective', 'She was ___ crossing the icy bridge.'],
  ['curious', 'wanting to know more', 'inquisitive', 'indifferent', 'adjective', 'The ___ child asked a dozen questions.'],
  ['delicate', 'easily broken', 'fragile', 'sturdy', 'adjective', 'Handle the ___ glass with care.'],
  ['enormous', 'very large', 'huge', 'tiny', 'adjective', 'An ___ whale surfaced beside the boat.'],
  ['fierce', 'very strong and aggressive', 'ferocious', 'gentle', 'adjective', 'A ___ storm hit the coast.'],
  ['gigantic', 'extremely large', 'colossal', 'minuscule', 'adjective', 'A ___ balloon floated overhead.'],
  ['gloomy', 'dark and sad', 'dreary', 'cheerful', 'adjective', 'The ___ weather matched his mood.'],
  ['grateful', 'feeling thankful', 'appreciative', 'ungrateful', 'adjective', 'I am ___ for your help.'],
  ['humble', 'not proud or boastful', 'modest', 'arrogant', 'adjective', 'He stayed ___ after winning.'],
  ['jagged', 'rough and sharp-edged', 'uneven', 'smooth', 'adjective', 'The ___ rocks cut through the waves.'],
  ['lively', 'full of energy', 'energetic', 'dull', 'adjective', 'The ___ music made everyone dance.'],
  ['loyal', 'always supportive', 'faithful', 'disloyal', 'adjective', 'A ___ friend keeps your secrets.'],
  ['massive', 'very big and heavy', 'immense', 'slight', 'adjective', 'A ___ boulder blocked the trail.'],
  ['mysterious', 'hard to explain', 'puzzling', 'obvious', 'adjective', 'A ___ light glowed in the woods.'],
  ['nimble', 'quick and light in movement', 'agile', 'clumsy', 'adjective', 'The ___ cat crossed the fence.'],
  ['patient', 'able to wait calmly', 'tolerant', 'impatient', 'adjective', 'Be ___ while the bread rises.'],
  ['peculiar', 'strange or unusual', 'odd', 'ordinary', 'adjective', 'A ___ smell came from the kitchen.'],
  ['polite', 'showing good manners', 'courteous', 'rude', 'adjective', 'The ___ clerk greeted every customer.'],
  ['precise', 'exact and accurate', 'exact', 'vague', 'adjective', 'Use a ___ measurement for the recipe.'],
  ['rapid', 'very fast', 'swift', 'slow', 'adjective', 'The river had a ___ current.'],
  ['reliable', 'able to be trusted', 'dependable', 'unreliable', 'adjective', 'She is a ___ teammate.'],
  ['reluctant', 'unwilling to do something', 'hesitant', 'eager', 'adjective', 'He was ___ to speak first.'],
  ['scarce', 'hard to find', 'rare', 'abundant', 'adjective', 'Fresh water was ___ in the desert.'],
  ['shabby', 'worn and untidy', 'ragged', 'neat', 'adjective', 'He wore a ___ old coat.'],
  ['silent', 'making no sound', 'quiet', 'noisy', 'adjective', 'The library was completely ___.'],
  ['sincere', 'honest and genuine', 'heartfelt', 'fake', 'adjective', 'Her ___ apology surprised him.'],
  ['slender', 'thin or narrow', 'slim', 'stout', 'adjective', 'A ___ branch bent in the wind.'],
  ['sturdy', 'strong and solid', 'robust', 'flimsy', 'adjective', 'The ___ table held the heavy box.'],
  ['swift', 'happening quickly', 'rapid', 'sluggish', 'adjective', 'A ___ reply arrived within minutes.'],
  ['tidy', 'neat and organized', 'orderly', 'messy', 'adjective', 'Keep your desk ___.'],
  ['timid', 'shy and easily frightened', 'bashful', 'bold', 'adjective', 'The ___ rabbit hid in the grass.'],
  ['weary', 'very tired', 'exhausted', 'refreshed', 'adjective', 'After the hike we felt ___.'],
  ['witty', 'clever and funny', 'amusing', 'dull', 'adjective', 'She made a ___ remark.'],
  ['vivid', 'bright and clear', 'striking', 'faint', 'adjective', 'He described a ___ sunset.'],
  ['vast', 'extremely wide', 'immense', 'narrow', 'adjective', 'A ___ plain stretched to the horizon.'],
  ['urgent', 'needing immediate action', 'pressing', 'trivial', 'adjective', 'The note said the matter was ___.'],
  ['begin', 'to start', 'commence', 'finish', 'verb', 'We will ___ the lesson at nine.'],
  ['build', 'to make something', 'construct', 'demolish', 'verb', 'They will ___ a birdhouse.'],
  ['collect', 'to gather things', 'accumulate', 'scatter', 'verb', 'We ___ shells on the beach.'],
  ['convince', 'to make someone believe', 'persuade', 'discourage', 'verb', 'He tried to ___ me to join.'],
  ['create', 'to make something new', 'invent', 'destroy', 'verb', 'Artists ___ new worlds on paper.'],
  ['depart', 'to leave', 'exit', 'arrive', 'verb', 'The train will ___ at noon.'],
  ['explain', 'to make clear', 'clarify', 'confuse', 'verb', 'Please ___ the rule again.'],
  ['gather', 'to bring together', 'assemble', 'separate', 'verb', 'The class will ___ in the hall.'],
  ['improve', 'to make better', 'enhance', 'worsen', 'verb', 'Practice will ___ your spelling.'],
  ['observe', 'to watch carefully', 'notice', 'ignore', 'verb', 'We ___ the ants for an hour.'],
  ['predict', 'to say what will happen', 'forecast', 'recall', 'verb', 'Can you ___ the next step?'],
  ['repair', 'to fix something broken', 'mend', 'break', 'verb', 'Dad will ___ the bicycle.'],
  ['reveal', 'to show something hidden', 'disclose', 'conceal', 'verb', 'The map will ___ the path.'],
  ['select', 'to choose', 'choose', 'reject', 'verb', '___ one book for tonight.'],
  ['examine', 'to look at closely', 'inspect', 'overlook', 'verb', 'Scientists ___ the sample.'],
  ['assemble', 'to put together', 'construct', 'dismantle', 'verb', 'We ___ the shelf in an hour.'],
  ['avoid', 'to stay away from', 'evade', 'approach', 'verb', '___ the puddle on the path.'],
  ['demand', 'to ask firmly', 'insist', 'offer', 'verb', 'She will ___ a fair answer.'],
  ['describe', 'to tell what something is like', 'depict', 'conceal', 'verb', '___ the scene in three words.'],
  ['explore', 'to travel and learn about', 'investigate', 'avoid', 'verb', 'We will ___ the cave.'],
  ['produce', 'to make or create', 'generate', 'consume', 'verb', 'These trees ___ shade.'],
  ['suggest', 'to offer an idea', 'propose', 'demand', 'verb', 'I ___ we start early.'],
  ['compare', 'to examine similarities and differences', 'liken', 'ignore', 'verb', '___ the two maps.'],
  ['journey', 'a trip from one place to another', 'voyage', 'stay', 'noun', 'The ___ took three days.'],
  ['courage', 'the ability to face fear', 'bravery', 'cowardice', 'noun', 'She showed ___ during the storm.'],
  ['freedom', 'the power to act as you choose', 'liberty', 'captivity', 'noun', 'The poem celebrates ___.'],
  ['friendship', 'a bond between friends', 'companionship', 'hostility', 'noun', 'Their ___ lasted decades.'],
  ['gratitude', 'the feeling of being thankful', 'thankfulness', 'resentment', 'noun', 'He wrote a note of ___.'],
  ['hardship', 'difficult conditions', 'difficulty', 'ease', 'noun', 'The family survived years of ___.'],
  ['knowledge', 'information you have learned', 'wisdom', 'ignorance', 'noun', 'Reading builds ___.'],
  ['liberty', 'the state of being free', 'freedom', 'slavery', 'noun', 'The statue stands for ___.'],
  ['memory', 'the ability to remember', 'recollection', 'amnesia', 'noun', 'That song brings back a ___.'],
  ['patience', 'the ability to wait calmly', 'tolerance', 'impatience', 'noun', 'Fishing requires ___.'],
  ['promise', 'a statement that you will do something', 'pledge', 'threat', 'noun', 'He kept his ___.'],
  ['respect', 'consideration for others', 'regard', 'contempt', 'noun', 'Treat every teammate with ___.'],
  ['silence', 'the absence of sound', 'stillness', 'noise', 'noun', 'The ___ after the bell was total.'],
  ['strength', 'the quality of being strong', 'power', 'weakness', 'noun', 'The bridge has great ___.'],
  ['struggle', 'a hard effort against difficulty', 'conflict', 'surrender', 'noun', 'The plant survived its ___ with drought.'],
  ['victory', 'a win', 'triumph', 'defeat', 'noun', 'The team celebrated its ___.'],
  ['wisdom', 'good judgment from experience', 'insight', 'foolishness', 'noun', 'Her grandmother offered ___.'],
  ['discovery', 'finding something new', 'finding', 'loss', 'noun', 'The ___ changed medicine.'],
  ['adventure', 'an exciting experience', 'quest', 'routine', 'noun', 'Their ___ began at dawn.'],
  ['balance', 'an even distribution', 'stability', 'imbalance', 'noun', 'Keep your ___ on the beam.'],
  ['detail', 'a small part of something', 'feature', 'summary', 'noun', 'Notice every ___ in the drawing.'],
  ['effort', 'work you put into something', 'exertion', 'idleness', 'noun', 'Success takes daily ___.'],
  ['honesty', 'the quality of being truthful', 'truthfulness', 'deceit', 'noun', '___ builds trust.'],
  ['idea', 'a thought or plan', 'concept', 'fact', 'noun', 'She had a bright ___.'],
  ['limit', 'the point where something stops', 'boundary', 'expanse', 'noun', 'The speed ___ is 25.'],
  ['method', 'a way of doing something', 'procedure', 'guess', 'noun', 'Use the same ___ each time.'],
  ['notice', 'a written announcement', 'bulletin', 'silence', 'noun', 'The ___ was posted by the door.'],
  ['opinion', 'a personal belief', 'view', 'fact', 'noun', 'That is my ___ , not a fact.'],
  ['problem', 'a difficulty to solve', 'issue', 'solution', 'noun', 'We solved the ___ together.'],
  ['purpose', 'the reason for doing something', 'aim', 'accident', 'noun', 'What is the ___ of this letter?'],
  ['reason', 'a cause or explanation', 'cause', 'effect', 'noun', 'Give one ___ for your answer.'],
  ['result', 'what happens because of something', 'outcome', 'cause', 'noun', 'The ___ surprised everyone.'],
  ['season', 'one of four parts of the year', 'period', 'instant', 'noun', 'Autumn is my favorite ___.'],
  ['signal', 'a sign that gives information', 'cue', 'silence', 'noun', 'The whistle was the ___ to start.'],
  ['source', 'where something comes from', 'origin', 'destination', 'noun', 'Cite your ___ in the report.'],
  ['subject', 'the topic being discussed', 'topic', 'aside', 'noun', 'The ___ of the lesson is rivers.'],
  ['summary', 'a short restatement', 'overview', 'detail', 'noun', 'Write a ___ of the chapter.'],
  ['symbol', 'something that stands for something else', 'emblem', 'literal', 'noun', 'The dove is a ___ of peace.'],
  ['tradition', 'a custom passed down', 'custom', 'novelty', 'noun', 'The family has a holiday ___.'],
  ['value', 'the worth of something', 'worth', 'triviality', 'noun', 'The coin has little ___.'],
  ['wonder', 'a feeling of amazement', 'awe', 'boredom', 'noun', 'They stared in ___.'],
  ['benefit', 'a helpful result', 'advantage', 'drawback', 'noun', 'Exercise has a health ___.'],
  ['challenge', 'a difficult task', 'obstacle', 'ease', 'noun', 'The puzzle was a real ___.'],
  ['community', 'a group living in one place', 'neighborhood', 'isolation', 'noun', 'The whole ___ helped clean up.'],
  ['decision', 'a choice you make', 'choice', 'indecision', 'noun', 'It was a hard ___.'],
  ['example', 'something that shows a pattern', 'instance', 'exception', 'noun', 'Give one ___ of a mammal.'],
  ['fossil', 'a preserved trace of ancient life', 'remnant', 'living thing', 'noun', 'They found a dinosaur ___.'],
  ['invention', 'something newly created', 'creation', 'tradition', 'noun', 'The wheel was a great ___.'],
  ['resource', 'something useful you can use', 'asset', 'waste', 'noun', 'Water is a precious ___.'],
  ['solution', 'an answer to a problem', 'answer', 'problem', 'noun', 'She found a clever ___.'],
  ['talent', 'a natural ability', 'gift', 'weakness', 'noun', 'He has a ___ for drawing.'],
  ['atlas', 'a book of maps', 'map book', 'novel', 'noun', 'Find the country in the ___.'],
  ['compass', 'a tool that finds direction', 'direction finder', 'clock', 'noun', 'Use the ___ to find north.'],
  ['diary', 'a daily written record', 'journal', 'poster', 'noun', 'She wrote in her ___ nightly.'],
  ['echo', 'a sound that bounces back', 'reverberation', 'silence', 'noun', 'We heard an ___ in the canyon.'],
  ['adapt', 'to change to fit new conditions', 'adjust', 'resist', 'verb', 'Animals ___ to their habitat.'],
  ['bold', 'brave and confident', 'daring', 'timid', 'adjective', 'She made a ___ choice.'],
  ['brisk', 'quick and energetic', 'lively', 'sluggish', 'adjective', 'We took a ___ walk.'],
  ['clever', 'quick to understand', 'smart', 'foolish', 'adjective', 'That was a ___ solution.'],
  ['dense', 'packed closely together', 'thick', 'sparse', 'adjective', 'The forest was very ___.'],
  ['eager', 'very keen to do something', 'enthusiastic', 'reluctant', 'adjective', 'The puppy was ___ to play.'],
  ['faint', 'very slight or weak', 'dim', 'strong', 'adjective', 'We heard a ___ sound.'],
  ['gentle', 'soft and kind', 'mild', 'rough', 'adjective', 'Use a ___ touch.'],
  ['harsh', 'unkind or severe', 'severe', 'mild', 'adjective', 'The ___ wind stung our faces.'],
  ['idle', 'not working or moving', 'inactive', 'busy', 'adjective', 'The engine stayed ___.'],
  ['keen', 'very interested', 'eager', 'indifferent', 'adjective', 'She is ___ to learn.'],
  ['mild', 'not severe', 'gentle', 'harsh', 'adjective', 'It was a ___ winter.'],
  ['narrow', 'not wide', 'slim', 'wide', 'adjective', 'The path was ___.'],
  ['plain', 'simple and not decorated', 'simple', 'ornate', 'adjective', 'He wore a ___ shirt.'],
  ['quick', 'fast', 'rapid', 'slow', 'adjective', 'Give a ___ answer.'],
  ['rigid', 'stiff and not bending', 'stiff', 'flexible', 'adjective', 'The board was ___.'],
  ['steady', 'firm and not shaking', 'stable', 'unsteady', 'adjective', 'Keep the ladder ___.'],
  ['tense', 'nervous and unable to relax', 'anxious', 'calm', 'adjective', 'The room felt ___.'],
  ['uneven', 'not level or smooth', 'rough', 'level', 'adjective', 'The ground was ___.'],
  ['vacant', 'empty', 'empty', 'occupied', 'adjective', 'The seat was ___.'],
  ['warm', 'slightly hot', 'heated', 'cool', 'adjective', 'The soup is still ___.'],
  ['yield', 'to produce or give way', 'produce', 'withhold', 'verb', 'These fields ___ corn.'],
  ['zone', 'an area with a special purpose', 'area', 'whole', 'noun', 'This is a quiet ___.'],
  ['grasp', 'to hold firmly', 'grip', 'release', 'verb', 'Please ___ the rope.'],
  ['wander', 'to move without a fixed path', 'roam', 'stay', 'verb', 'We ___ through the market.'],
]

const MEANINGS = WORDS.map((w) => w[1])
const SYNONYMS = WORDS.map((w) => w[2])
const ANTONYMS = WORDS.map((w) => w[3])
const LEXICON = WORDS.map((w) => w[0])
const PARTS: Record<string, string[]> = { adjective: ['adjective', 'noun', 'verb', 'adverb'] }

const IRREGULAR_PLURALS: [string, string][] = [
  ['child', 'children'],
  ['man', 'men'],
  ['woman', 'women'],
  ['mouse', 'mice'],
  ['goose', 'geese'],
  ['tooth', 'teeth'],
  ['foot', 'feet'],
  ['ox', 'oxen'],
  ['person', 'people'],
  ['leaf', 'leaves'],
  ['knife', 'knives'],
  ['wolf', 'wolves'],
  ['shelf', 'shelves'],
  ['half', 'halves'],
  ['life', 'lives'],
  ['thief', 'thieves'],
  ['cactus', 'cactuses'],
  ['fungus', 'funguses'],
  ['crisis', 'crises'],
  ['analysis', 'analyses'],
  ['datum', 'data'],
  ['medium', 'media'],
  ['curriculum', 'curricula'],
  ['appendix', 'appendices'],
  ['deer', 'deer'],
  ['sheep', 'sheep'],
  ['fish', 'fish'],
  ['series', 'series'],
  ['species', 'species'],
  ['moose', 'moose'],
]

const IDIOMS: [string, string][] = [
  ['break the ice', 'start a conversation'],
  ['piece of cake', 'very easy'],
  ['hit the books', 'study hard'],
  ['under the weather', 'feeling sick'],
  ['spill the beans', 'reveal a secret'],
  ['once in a blue moon', 'very rarely'],
  ['cost an arm and a leg', 'be very expensive'],
  ['on the same page', 'in agreement'],
  ['bite the bullet', 'face something difficult'],
  ['let the cat out of the bag', 'reveal a surprise'],
  ['raining cats and dogs', 'raining heavily'],
  ['see eye to eye', 'agree completely'],
  ['a piece of the puzzle', 'one part of the answer'],
  ['burn the midnight oil', 'work late into the night'],
  ['break a leg', 'good luck'],
  ['pull someone’s leg', 'tease someone'],
  ['throw in the towel', 'give up'],
  ['the ball is in your court', 'it is your turn to act'],
  ['cut corners', 'do something poorly to save time'],
  ['get cold feet', 'become nervous'],
  ['in hot water', 'in trouble'],
  ['a blessing in disguise', 'something good that seemed bad'],
  ['butterflies in your stomach', 'feeling nervous'],
  ['look before you leap', 'think before acting'],
]

const HOMOPHONES: [string, string, string][] = [
  ['there', 'their', 'They parked the car over ___.'],
  ['your', 'you’re', 'Is this ___ backpack?'],
  ['its', 'it’s', 'The dog wagged ___ tail.'],
  ['to', 'too', 'I want ___ come along.'],
  ['than', 'then', 'She is taller ___ her brother.'],
  ['accept', 'except', 'Please ___ the invitation.'],
  ['affect', 'effect', 'Rain can ___ the game.'],
  ['brake', 'break', 'Press the ___ slowly.'],
  ['deer', 'dear', 'A ___ crossed the road.'],
  ['hear', 'here', 'Can you ___ the bell?'],
  ['piece', 'peace', 'She ate one ___ of cake.'],
  ['write', 'right', 'Please ___ your name.'],
  ['sea', 'see', 'We swam in the ___.'],
  ['their', 'there', 'The students raised ___ hands.'],
  ['whether', 'weather', 'I do not know ___ to go.'],
  ['whose', 'who’s', '___ jacket is this?'],
  ['quiet', 'quite', 'The room was very ___.'],
  ['passed', 'past', 'He ___ the ball.'],
  ['principal', 'principle', 'The school ___ gave a speech.'],
  ['stationery', 'stationary', 'She bought writing paper at the ___ store.'],
]


const HOMOPHONE_REASONS: Record<string, string> = {
  there: '“There” names a place; “their” shows belonging.',
  your: '“Your” shows belonging; “you’re” means “you are”.',
  its: '“Its” shows belonging; “it’s” means “it is” or “it has”.',
  to: 'Use “to” before the verb “come”; “too” means also or more than needed.',
  than: 'Use “than” in a comparison; “then” refers to time or order.',
  accept: '“Accept” means receive or agree; “except” means leaving out.',
  affect: 'Here “affect” is a verb meaning influence.',
  brake: 'A brake slows or stops a vehicle.',
  deer: 'A deer is an animal; “dear” can mean beloved.',
  hear: '“Hear” means notice a sound; “here” names a place.',
  piece: 'A piece is one part of something.',
  write: '“Write” means form letters or words.',
  sea: 'The sea is a large body of salt water.',
  their: '“Their” shows that something belongs to them.',
  whether: '“Whether” introduces alternatives; weather means conditions outside.',
  whose: '“Whose” asks about belonging; “who’s” means “who is” or “who has”.',
  quiet: '“Quiet” means making little noise; “quite” means rather or completely.',
  passed: '“Passed” is the past tense of “pass”.',
  principal: 'A principal leads a school; a principle is a rule or belief.',
  stationery: '“Stationery” means writing materials; “stationary” means not moving.',
}

const SUBJECT_VERB: [string, string][] = [
  ['The dogs ___ loudly.', 'bark'],
  ['The dog ___ loudly.', 'barks'],
  ['She ___ to school every day.', 'walks'],
  ['They ___ to school every day.', 'walk'],
  ['My sister ___ a song.', 'sings'],
  ['My sisters ___ a song.', 'sing'],
  ['The cat ___ on the mat.', 'sleeps'],
  ['The cats ___ on the mat.', 'sleep'],
  ['He ___ his homework.', 'finishes'],
  ['We ___ our homework.', 'finish'],
  ['The bus ___ at noon.', 'arrives'],
  ['The buses ___ at noon.', 'arrive'],
  ['The bird ___ south.', 'flies'],
  ['The birds ___ south.', 'fly'],
  ['Ana ___ the answer.', 'knows'],
  ['They ___ the answer.', 'know'],
  ['The river ___ quickly.', 'flows'],
  ['Rivers ___ quickly.', 'flow'],
  ['The teacher ___ the lesson.', 'explains'],
  ['Teachers ___ the lesson.', 'explain'],
  ['It ___ cold outside.', 'feels'],
  ['They ___ cold outside.', 'feel'],
  ['The baby ___ at night.', 'cries'],
  ['The babies ___ at night.', 'cry'],
  ['The team ___ practice.', 'has'],
  ['The teams ___ practice.', 'have'],
  ['She ___ a red pen.', 'uses'],
  ['They ___ red pens.', 'use'],
  ['The machine ___ loudly.', 'hums'],
  ['Machines ___ loudly.', 'hum'],
]

const CAPITALIZE: [string, string, string][] = [
  ['which sentence is capitalized correctly?', 'My aunt lives in Denver, Colorado.', 'my aunt lives in Denver, colorado.'],
  ['which sentence is capitalized correctly?', 'We visited the Grand Canyon in June.', 'we visited the grand canyon in june.'],
  ['which sentence is capitalized correctly?', 'On Monday, Mr. Lee will teach science.', 'on monday, mr. lee will teach science.'],
  ['which sentence is capitalized correctly?', 'The Amazon River flows through Brazil.', 'the amazon river flows through brazil.'],
  ['which sentence is capitalized correctly?', 'I read Charlotte’s Web last summer.', 'i read charlotte’s web last summer.'],
  ['which sentence is capitalized correctly?', 'My family celebrates Diwali in October.', 'my family celebrates diwali in october.'],
  ['which sentence is capitalized correctly?', 'We drove north on Interstate 95.', 'we drove north on interstate 95.'],
  ['which sentence is capitalized correctly?', 'The Pacific Ocean is very deep.', 'the pacific ocean is very deep.'],
  ['which sentence is capitalized correctly?', 'On Saturday, Coach Diaz called practice.', 'on saturday, coach diaz called practice.'],
  ['which sentence is capitalized correctly?', 'We read The Hobbit in English class.', 'we read the hobbit in english class.'],
  ['which sentence is capitalized correctly?', 'Ms. Ortiz teaches at Lincoln Elementary School.', 'ms. ortiz teaches at lincoln elementary school.'],
  ['which sentence is capitalized correctly?', 'My birthday is in February.', 'my birthday is in february.'],
]

const PART_REASON: Record<string, string> = {
  noun: 'A noun names a person, place, thing, or idea. Here the word names what the sentence is about.',
  verb: 'A verb expresses an action or a state. Ask what happens or what someone does.',
  adjective: 'An adjective describes a noun. Ask what kind, which one, or how much of something the sentence describes.',
  adverb: 'An adverb adds information about a verb, adjective, or another adverb, such as how, when, or to what degree.',
}
const PUNCTUATION_REASON: Record<string, string> = {
  '.': 'A period (.) ends a plain telling sentence. “The dog is asleep.” tells something; it does not ask a question. A question mark ends a question, and an exclamation point can show strong feeling.',
  '?': 'A question mark (?) ends a sentence that asks something. “Where is my book?” asks for information. Read the words first, then use the mark that matches that job.',
  '!': 'An exclamation point (!) can show excitement, surprise, or another strong feeling. Compare the calm “We won.” with the excited “We won!” The words and context help you decide.',
  ',': 'Commas separate the items in a list so readers can see where one item ends and another begins. For example: “We packed apples, water, and bread.”',
  '’': 'An apostrophe can show belonging. In “Mia’s book,” the apostrophe and s show that the book belongs to Mia. Apostrophes also have other jobs, such as marking missing letters in contractions.',
  ';': 'A semicolon can connect two closely related complete sentences without a joining word. “It rained; the game stopped.” Each side could stand as a sentence by itself.',
  ':': 'A colon can introduce a list after a complete introductory clause. “Bring these items: a hat, a coat, and boots.” The words before the colon prepare the reader for what follows.',
  '“ ”': 'Quotation marks surround someone’s exact words. In “Mia said, ‘Come here,’” the inner marks show the words Mia spoke. The marks belong around the quoted words, not around the speaker’s name.',
  '—': 'A dash can set off an extra thought or a sudden break. “My brother—who loves music—sang.” The added thought can be removed while the main sentence still makes sense.',
}
const SENTENCE_REASON: Record<string, string> = {
  'The door is open.': 'This sentence tells a fact about the door, so it is a statement. It gives information instead of asking a question or asking someone to act.',
  'Is the door open?': '“Is” begins a request for information about the door. Someone could answer yes or no, so this is a question; the question mark supports that meaning.',
  'Close the door!': '“Close” asks the listener to do something, so this is a command. The listener is the understood “you.” The exclamation point makes the request forceful; it does not change the sentence’s main job.',
  'What a surprise that was!': 'This sentence expresses a strong feeling of surprise, so it is an exclamation. It does not ask for information even though it begins with “What.”',
  'Please pass the salt.': '“Pass” asks the listener to do an action, so this is a command. “Please” makes the request polite. A command can end with a period and does not have to sound angry.',
  'Where are my shoes?': '“Where” asks for the location of the shoes. The sentence needs an answer, so it is a question. The question mark matches that asking job.',
  'The rain stopped.': 'This sentence tells what happened to the rain, so it is a statement. You can check its meaning by asking whether it tells something or asks someone to do something.',
  'That car is enormous!': 'The sentence expresses a strong reaction to the car’s size, so the expected choice is exclamation. The exclamation point supports that excited reading; the words still give information about the car.',
  'How tall is that tree?': '“How tall” asks for information about the tree’s height. Someone could answer with a measurement, so this is a question rather than a command.',
  'Bring your notebook.': '“Bring” asks the listener to do an action, so this is a command. The sentence means “You bring your notebook.” A command may end with a period; it does not need an exclamation point.',
}

const PUNCTUATE: [string, string, string, string, string][] = [
  ['Which punctuation mark ends a question?', '?', '.', '!', ','],
  ['Which punctuation mark shows excitement?', '!', '.', ',', ';'],
  ['Which punctuation mark separates items in a list?', ',', '.', '?', ':'],
  ['Which punctuation mark shows possession?', '’', ',', '!', '—'],
  ['Which punctuation mark joins two related complete sentences?', ';', ',', '?', '!'],
  ['Which punctuation mark introduces a list?', ':', ',', '.', '?'],
  ['Which mark usually ends a plain telling sentence?', '.', '!', '?', '—'],
  ['Which punctuation marks a quotation?', '“ ”', ';', ':', '—'],
  ['Which punctuation shows an aside or pause?', '—', '.', '?', '!'],
]

const PASSAGES: [string, string, string, string, string][] = [
  [
    'Maya planted three seeds in small cups and kept them on the windowsill. She watered them every other day and wrote down the height of each plant. After two weeks, the cup near the window had the tallest plant.',
    'Maya recorded plant growth, and the plant nearest the window grew tallest',
    'Seeds need to be planted in winter',
    'Cups should be kept in a cupboard',
    'Watering hurts plants',
  ],
  [
    'The town library was closing early because the roof leaked. Volunteers moved the books to the community center, which stayed open late. By Friday, every book was dry and the library reopened.',
    'A community worked together to save the library books',
    'Libraries never have roofs',
    'Volunteers should not handle books',
    'The community center was closed',
  ],
  [
    'Bees visit flowers to collect nectar. As they move from flower to flower, pollen sticks to their legs and travels with them. This helps plants make seeds.',
    'Bees help plants reproduce by carrying pollen',
    'Bees make honey from pollen',
    'Flowers eat bees',
    'Seeds grow on bee legs',
  ],
  [
    'Diego checked the bus schedule twice before leaving. When he arrived, the bus was late by ten minutes, so he still caught it. He decided to leave home five minutes earlier next time.',
    'Planning ahead helps even when things go wrong',
    'Buses are always on time',
    'Diego missed the bus',
    'The schedule was wrong',
  ],
  [
    'The old bridge had been closed for a year. Engineers replaced the wooden planks with steel and added new railings. Now cyclists and walkers can cross safely again.',
    'Repairs made the bridge safe to use',
    'The bridge was rebuilt in a week',
    'The bridge was never used',
    'Cyclists are not allowed on bridges',
  ],
  [
    'Making cans from recycled aluminum uses less energy than making aluminum from raw ore. A school collected 2,000 cans in a month to send for recycling.',
    'Recycling cans saves energy',
    'Televisions should be left on',
    'Aluminum cannot be recycled',
    'Schools waste energy',
  ],
  [
    'When the power went out, the neighbors shared flashlights and checked on the elderly couple next door. By midnight the lights were back, and everyone had hot soup together.',
    'Neighbors helped each other during a power outage',
    'The power was never restored',
    'Flashlights are dangerous',
    'The elderly couple stayed outside',
  ],
  [
    'Kai wanted to learn to juggle. He started with one ball, then two, practicing ten minutes a day. After a month he could juggle three balls without dropping them.',
    'Small daily practice builds a new skill',
    'Juggling requires four balls',
    'Kai gave up after a week',
    'Practicing for hours is the only way',
  ],
  [
    'Some deserts are cold at night because sand does not hold heat well. The temperature can drop from hot afternoon to freezing after dark.',
    'Deserts can be cold at night',
    'Deserts are always hot',
    'Sand stores heat forever',
    'Night is warmer than day',
  ],
  [
    'The city added a bike lane along Main Street. Within six months, the number of cyclists rose and traffic accidents involving bicycles fell.',
    'Cycling increased and bicycle accidents fell after the bike lane was added',
    'Bike lanes caused more accidents',
    'Cyclists stopped using Main Street',
    'The city removed the bike lane',
  ],
  [
    'Jada kept a journal of the weather for a month. She noticed that every day with low clouds and falling pressure later had rain.',
    'Weather patterns can help predict rain',
    'Journals cause rain',
    'Pressure never changes',
    'Clouds prevent rain',
  ],
  [
    'A library robot sorts returned books onto the right shelves. It reads the label, moves along the aisle, and places the book in order.',
    'The robot uses labels to sort books',
    'The robot writes new books',
    'The robot reads stories aloud',
    'The robot sorts readers',
  ],
]

export function buildReading(): Draft[] {
  const out: Draft[] = []

  for (const [word, meaning, synonym, antonym, part, sentence] of WORDS) {
    out.push(draft(`def:${word}`, `What does “${word}” mean?`, meaning, MEANINGS, vocabularyReason(word, meaning, sentence)))
    out.push(draft(`syn:${word}`, `Which word is closest to “${word}” meaning “${meaning}”?`, synonym, distinctReadingOptions(synonym, SYNONYMS), vocabularyReason(word, meaning, sentence, 'synonym', synonym)))
    if (part !== 'noun' || ['courage', 'freedom', 'friendship', 'gratitude', 'hardship', 'knowledge', 'liberty', 'patience', 'respect', 'silence', 'strength', 'victory', 'wisdom', 'balance', 'effort', 'honesty', 'decision'].includes(word)) out.push(draft(`ant:${word}`, `Which word is the opposite of “${word}”?`, antonym, distinctReadingOptions(antonym, ANTONYMS), vocabularyReason(word, meaning, sentence, 'opposite', antonym)))
    out.push(draft(`fill:${word}`, `Choose the word meaning “${meaning}”: ${sentence}`, word, distinctReadingOptions(word, LEXICON), vocabularyReason(word, meaning, sentence, 'fill')))
    out.push(
      draft(
        `pos:${word}`,
        `In “${sentence.replace('___', word)}”, what part of speech is “${word}”?`,
        part,
        PARTS[part] ?? ['noun', 'verb', 'adjective', 'adverb'],
        `In this sentence, “${word}” is ${part === 'adjective' ? 'an' : 'a'} ${part}. ${PART_REASON[part] ?? 'Use the job the word does in the sentence.'} Read the example: “${sentence.replace('___', word)}”`,
      ),
    )
  }

  for (const [singular, plural] of IRREGULAR_PLURALS) {
    out.push({
      ...draft(
        `plural:${singular}`,
        `What is ${singular === 'fish' ? 'the usual plural for fish of the same kind' : `the plural of “${singular}”`}?`,
        plural,
        [singular, `${singular}s`, `${singular}es`, `${plural}s`, `${singular}ies`].filter((form) => form !== plural && !({ medium: ['mediums'], curriculum: ['curriculums'], appendix: ['appendixes'], datum: ['datums'] } as Record<string, string[]>)[singular]?.includes(form)),
        `For more than one ${singular}${singular === 'fish' ? ' of the same kind' : ''}, use “${plural}”.${singular === 'fish' ? ' “Fishes” can refer to different species.' : ''}`,
      ),
      band: ['crisis', 'analysis', 'datum', 'medium', 'curriculum', 'appendix', 'species'].includes(singular) ? '6-8' : ['ox', 'half', 'life', 'thief', 'cactus', 'fungus', 'series'].includes(singular) ? '3-5' : 'K-2',
    })
  }

  for (const [idiom, meaning] of IDIOMS) {
    out.push(
      draft(`idiom:${idiom}`, `What does “${idiom}” mean?`, meaning, IDIOMS.map((pair) => pair[1]), `“${idiom}” means ${meaning}.`),
    )
  }

  for (const [correct, wrong, sentence] of HOMOPHONES) {
    const options = [correct, wrong, 'they’re', 'weather', 'been']
    out.push(
      draft(
        `homo:${correct}:${sentence}`,
        `Choose the correct word: ${sentence}`,
        correct,
        options.filter((option) => option !== correct),
        `Read the completed sentence: ${sentence.replace('___', correct)} ${HOMOPHONE_REASONS[correct] ?? `“${correct}” fits this meaning.`}`,
      ),
    )
  }

  for (const [sentence, verb] of SUBJECT_VERB) {
    const third: Record<string, string> = { bark: 'barks', walk: 'walks', sing: 'sings', sleep: 'sleeps', finish: 'finishes', arrive: 'arrives', fly: 'flies', know: 'knows', flow: 'flows', explain: 'explains', feel: 'feels', cry: 'cries', have: 'has', use: 'uses', hum: 'hums' }
    const base = Object.keys(third).find((base) => base === verb || third[base] === verb)!
    const oppositeForm = verb === base ? third[base] : base
    const options = [verb, oppositeForm, 'am', 'be']
    out.push(
      draft(`sv:${sentence}`, `Choose the present-tense verb that agrees with the subject: ${sentence}`, verb, options, `The subject and verb must agree: ${verb}.`),
    )
  }

  for (const [, correct, wrong] of CAPITALIZE) {
    // Multi-part proper names, book titles, honorifics and named highways are
    // upper-elementary practice; K-2 keeps its letter and sentence-mark tasks.
    out.push(
      { ...draft(
        `cap:${correct}`,
        `Which sentence has the correct capitalization? Fix: “${wrong}”`,
        correct,
        [wrong, correct.replace(/^./, (c) => c.toLowerCase()), correct.replace(/\b\w/g, (c) => c.toUpperCase())],
        `Capitalize proper nouns and the first word. “${correct}” is correct.`,
      ), band: '3-5' },
    )
  }

  for (const [prompt, answer, ...others] of PUNCTUATE) {
    out.push(draft(`punc:${answer}:${prompt}`, prompt, answer, others, PUNCTUATION_REASON[answer]))
  }

  for (const [passage, main, ...others] of PASSAGES) {
    out.push(
      draft(
        `main:${passage.slice(0, 24)}`,
        `${passage} What is the main idea?`,
        main,
        others,
        `The passage is mostly about: ${main}.`,
      ),
    )
    out.push(
      draft(
        `detail:${passage.slice(0, 24)}`,
        `${passage} Which detail is stated in the passage?`,
        passage.split('. ')[0] + '.',
        others,
        `The passage states: ${passage.split('. ')[0]}.`,
      ),
    )
  }

  const PURPOSES: [string, string][] = [
    ['A recipe for pancakes', 'To instruct'],
    ['A poster inviting families to a fair', 'To persuade'],
    ['A news report about a storm', 'To inform'],
    ['A funny story about a dog', 'To entertain'],
    ['A manual for a camera', 'To instruct'],
    ['A letter asking the city to fix a park', 'To persuade'],
    ['An article explaining how volcanoes work', 'To inform'],
    ['A poem about the sea', 'To entertain'],
    ['Directions for building a shelf', 'To instruct'],
    ['An advertisement for a new bike', 'To persuade'],
  ]
  for (const [text, purpose] of PURPOSES) {
    out.push(
      draft(
        `purpose:${text}`,
        `What is the author’s purpose for: “${text}”?`,
        purpose,
        ['To instruct', 'To persuade', 'To inform', 'To entertain'],
        `This text is written to ${purpose.replace('To ', '').toLowerCase()}.`,
      ),
    )
  }

  const FIGURATIVE: [string, string, string][] = [
    ['The wind whispered through the trees.', 'Personification', 'The wind cannot whisper, so it is given a human action.'],
    ['Her smile was sunshine.', 'Metaphor', 'It compares her smile to sunshine without “like” or “as”.'],
    ['He is as fast as a cheetah.', 'Simile', 'It uses “as” to compare.'],
    ['The classroom was a zoo.', 'Metaphor', 'It compares the classroom to a zoo directly.'],
    ['The thunder grumbled overhead.', 'Personification', 'Thunder is given the human action of grumbling.'],
    ['I have told you a million times.', 'Hyperbole', 'It exaggerates for effect.'],
    ['The leaves danced in the wind.', 'Personification', 'Leaves are given the human action of dancing.'],
    ['Her voice was velvet.', 'Metaphor', 'It compares a voice to velvet directly.'],
    ['The old car coughed and sputtered.', 'Personification', 'The car is given human actions.'],
    ['It was as quiet as a library.', 'Simile', 'It uses “as” to compare.'],
  ]
  for (const [line, device, why] of FIGURATIVE) {
    out.push(
      draft(
        `fig:${line}`,
        `Which figurative device is used here: “${line}”`,
        device,
        ['Simile', 'Metaphor', 'Personification', 'Hyperbole'],
        why,
      ),
    )
  }

  const SPELLING: [string, string][] = [
    ['receive', 'recieve'],
    ['believe', 'beleive'],
    ['separate', 'seperate'],
    ['definitely', 'definately'],
    ['because', 'becuase'],
    ['friend', 'freind'],
    ['necessary', 'neccessary'],
    ['beautiful', 'beautifull'],
    ['tomorrow', 'tommorow'],
    ['library', 'libary'],
    ['calendar', 'calender'],
    ['surprise', 'suprise'],
    ['important', 'importent'],
    ['different', 'diffrent'],
    ['beginning', 'begining'],
    ['writing', 'writeing'],
    ['science', 'sience'],
    ['thought', 'thougt'],
    ['enough', 'enuff'],
    ['minute', 'minit'],
  ]
  for (const [correct, wrong] of SPELLING) {
    out.push(
      draft(`spell:${correct}`, `Correct the spelling “${wrong}”.`, correct, [wrong, correct.split('').reverse().join(''), `${correct}e`], `“${correct}” is the correct spelling.`),
    )
  }

  // Reverse definitions: meaning → word.
  for (const [word, meaning, , , , sentence] of WORDS) {
    out.push(draft(`rev:${word}`, `Which word means “${meaning}”?`, word, distinctReadingOptions(word, LEXICON), vocabularyReason(word, meaning, sentence)))
  }

  // Prefixes and suffixes.
  const MORPHEMES: [string, string, string][] = [
    ['un-', 'not or the opposite', 'unhappy'],
    ['re-', 'again', 'rewrite'],
    ['pre-', 'before', 'preview'],
    ['dis-', 'not or away', 'disagree'],
    ['mis-', 'wrongly', 'misspell'],
    ['over-', 'too much', 'overcook'],
    ['under-', 'too little', 'underestimate'],
    ['multi-', 'many', 'multicolored'],
    ['auto-', 'self', 'automatic'],
    ['bio-', 'life', 'biology'],
    ['tele-', 'far away', 'telephone'],
    ['sub-', 'under', 'submarine'],
    ['-less', 'without', 'fearless'],
    ['-ful', 'full of', 'helpful'],
    ['-able', 'can be done', 'washable'],
    ['-tion', 'the act of', 'creation'],
    ['-ness', 'the state of', 'kindness'],
    ['-ment', 'the result of', 'movement'],
    ['-er', 'a person who does', 'teacher'],
    ['-est', 'the most', 'fastest'],
  ]
  for (const [affix, meaning, example] of MORPHEMES) {
    out.push(
      draft(
        `morph:${affix}`,
        `What does the affix “${affix}” mean in “${example}”?`,
        meaning,
        MORPHEMES.map((row) => row[1]),
        `“${affix}” means ${meaning}, as in “${example}”.`,
      ),
    )
  }

  const SENTENCE_TYPES: [string, string, string][] = [
    ['The door is open.', 'Statement', 'The door is open'],
    ['Is the door open?', 'Question', 'Is the door open'],
    ['Close the door!', 'Command', 'Close the door'],
    ['What a surprise that was!', 'Exclamation', 'What a surprise that was'],
    ['Please pass the salt.', 'Command', 'Please pass the salt'],
    ['Where are my shoes?', 'Question', 'Where are my shoes'],
    ['The rain stopped.', 'Statement', 'The rain stopped'],
    ['That car is enormous!', 'Exclamation', 'That car is enormous'],
    ['How tall is that tree?', 'Question', 'How tall is that tree'],
    ['Bring your notebook.', 'Command', 'Bring your notebook'],
  ]
  for (const [sentence, answer] of SENTENCE_TYPES) {
    out.push(
      draft(
        `stype:${sentence}`,
        `What type of sentence is “${sentence}”?`,
        answer,
        ['Statement', 'Question', 'Command', 'Exclamation'],
        SENTENCE_REASON[sentence],
      ),
    )
  }

  // Inference from passages.
  for (const [passage, main] of PASSAGES) {
    out.push(
      draft(
        `infer:${passage.slice(0, 24)}`,
        `${passage} Which conclusion is supported by this passage?`,
        main,
        [
          'The author dislikes the topic',
          'The story happens in the future',
          'Nothing can be inferred',
        ],
        `The passage supports this conclusion: ${main}.`,
      ),
    )
  }

  // Complete sentences vs fragments.
  const FRAGMENTS: [string, string][] = [
    ['Ran to the store.', 'Fragment'],
    ['She ran to the store.', 'Complete sentence'],
    ['After the long game.', 'Fragment'],
    ['We ate lunch outside.', 'Complete sentence'],
    ['The tallest tree in the park.', 'Fragment'],
    ['The dog barked loudly.', 'Complete sentence'],
    ['Because it was raining.', 'Fragment'],
    ['They built a new bridge.', 'Complete sentence'],
    ['Under the old oak tree.', 'Fragment'],
    ['The choir sang beautifully.', 'Complete sentence'],
    ['When the bell rang.', 'Fragment'],
    ['My brother fixed the bike.', 'Complete sentence'],
  ]
  for (const [sentence, answer] of FRAGMENTS) {
    out.push(
      draft(
        `frag:${sentence}`,
        `Is “${sentence}” a complete sentence or a fragment?`,
        answer,
        ['Complete sentence', 'Fragment', 'Both', 'Neither'],
        `${sentence} is a ${answer.toLowerCase()}.`,
      ),
    )
  }

  // Hand-set bands per question family. Vocabulary is tier-2 by design, so it
  // starts at grade 3; grammar, mechanics and sentence work carry K-2.
  const FAMILY_BAND: Record<string, Draft['band']> = {
    def: '3-5',
    syn: '3-5',
    ant: '3-5',
    fill: '3-5',
    pos: '3-5',
    rev: '3-5',
    use: '3-5',
    plural: 'K-2',
    idiom: '3-5',
    homo: '3-5',
    sv: '3-5',
    cap: 'K-2',
    punc: 'K-2',
    main: '3-5',
    detail: '3-5',
    purpose: '3-5',
    fig: '6-8',
    spell: '3-5',
    morph: '3-5',
    stype: 'K-2',
    infer: '6-8',
    frag: '3-5',
  }
  return out.map((question) => ({
    ...question,
    band: question.band ?? FAMILY_BAND[question.key.split(':')[0]],
  }))
}
