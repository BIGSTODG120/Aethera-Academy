// Authored reasons for choosing a method. The generator still owns the exact
// quantities, equations and answer; these notes explain what that working means.
import type { Draft, SubjectId } from './core'
import { knowledgeReason } from './knowledge-reasons'
import { earlyReason } from './early-reasons'

type Guide = { labs: string[]; families: string[]; why: string; example?: string }
const GUIDES: Guide[] = []
const guide = (labs: string, families: string, why: string, example?: string) =>
  GUIDES.push({ labs: labs.split('|'), families: families.split('|'), why, example })

guide('math|engineering|trades', 'area|x-area', 'Area counts the square units covering the inside. Multiply the number of equal rows by the number of squares in each row.', 'A rectangle with 3 rows of 4 square tiles covers 12 square units.')
guide('math|engineering|trades', 'perim|x-perim|fence|trim|x-trim', 'Perimeter is the distance around the outside. A rectangle has two lengths and two widths, so add both pairs.', 'A rectangle 3 units by 2 units has an edge walk of 3 + 2 + 3 + 2 = 10 units.')
guide('math|construction', 'vol|y-concrete|x-concrete', 'Volume measures space in three dimensions. Find the area of one layer, then multiply by the height or depth. Matching length units give cubic units.', 'A box 2 units by 3 units has 6 squares in one layer; 4 layers hold 24 cubic units.')
guide('math', 'tri', 'A triangle covers half of a rectangle with the same base and perpendicular height. Multiply base by height, then take half.')
guide('math|money', 'int|si|y-interest|x-interest', 'Simple interest is calculated on the original amount each year. Change the annual percent to a decimal, multiply by the starting money, then multiply by the number of years. This finds interest alone, not the final balance.', 'At 5% simple interest, $100 earns $5 each year; after 2 years the interest is $10 and the balance is $110.')
guide('math|money', 'a-comp|ci', 'Compound growth applies the rate to the updated balance each period. Multiply the starting balance by one plus the decimal rate, once for each period. This includes the original money.')
guide('math|money', 'pct|x-pct|tip|tax|x-tax', 'Percent means out of one hundred. Divide the rate by 100, then multiply by the whole amount. When the question asks for a total with tax, add the tax to the original price.')
guide('math|money', 'disc|final|x-discount', 'A discount is money taken off the original price. First find the stated percent of the price; then subtract that saving to find what is paid.', 'A 10% discount on $20 saves $2, so the sale price is $18.')
guide('math|money', 'unit|x-unit', 'A unit price is the cost of one item. Share the total cost equally among the stated number of items, keeping dollars per item as the unit.')
guide('math', 'avg|x-mean|a-mean', 'The mean is an equal share of the total. Add all the values, then divide by how many values there are. A mean need not be one of the listed values.')
guide('math', 'a-median', 'The median depends on order, not the total. Sort from smallest to largest and find the middle; with two middle values, average those two.')
guide('math', 'frac|x-frac', 'The denominator tells how many equal parts make the whole. Divide by that number to find one part, then multiply by the numerator to take the required number of parts.')
guide('math', 'fradd', 'Matching denominators name parts of the same size. Add the number of parts in the numerators and keep that shared denominator; simplify if the numerator and denominator share a factor.')
guide('math', 'a-lin', 'Keep an equation balanced by doing the same operation to both sides. Undo addition or subtraction first, then undo multiplication or division. Substitute the value back to check.')
guide('math', 'a-sys', 'Use both equations together. Adding or subtracting suitable equations can cancel one variable; solve the remaining equation and check the value in the original system.')
guide('math', 'a-slope', 'Slope compares vertical change with horizontal change. Subtract the y-values and divide by the corresponding change in x, using the same point order in both differences.')
guide('math', 'a-fn', 'A function rule tells what to do with its input. Replace every x with the given value, keep parentheses around negative inputs, then follow the order of operations.')
guide('math', 'a-quad', 'A product is zero when at least one factor is zero. Factor the quadratic, set each factor equal to zero, and check the resulting roots in the original expression.')
guide('math', 'a-exp|a-expq', 'With the same nonzero base, multiplying combines repeated factors and dividing cancels matching factors. That is why multiplication adds exponents and division subtracts them.')
guide('math', 'sq', 'Squaring means multiplying the number by itself. It does not mean doubling the number.')
guide('math', 'a-sci', 'Scientific notation uses a coefficient from 1 up to, but not including, 10. Count how many places the decimal moves and use the matching power of ten.')
guide('math', 'a-prob', 'For equally likely outcomes, probability is favorable outcomes divided by all possible outcomes. Count the whole set as well as the requested part.')
guide('math', 'ratio', 'A ratio compares equal-sized parts. Find the amount in one part using the known quantity, then multiply by the number of parts needed.')
guide('math', 'a-pctchg', 'Percent change compares the change with the starting value. Subtract to find the change, divide by the original amount, then multiply by 100.')
guide('math', 'order', 'Multiplication and division are done before addition and subtraction unless parentheses change the order. Work left to right among operations of equal priority.')
guide('math', 'dec|money', 'Match equal place values before adding. Line up decimal points so tenths meet tenths and hundredths meet hundredths; zeroes can fill empty places.')
guide('math', 'round10|round100|x-round', 'Rounding chooses the nearest multiple of the requested place value. Compare the distances to the neighboring multiples; a halfway value rounds up for these positive-number tasks.')
guide('science|math|logistics', 'spd|speed|y-speed|x-speed', 'Average speed shares the total distance across the total travel time. Divide distance by time and keep distance per unit of time as the answer unit.')
guide('science', 'dist', 'At the stated steady speed, the same distance is covered each hour. Multiply that hourly distance by the number of hours.')
guide('science', 'time', 'Time tells how many travel periods fit into the total distance. Divide distance by speed, with compatible distance and time units.')
guide('science', 'den|x-density', 'Density is mass in each unit of volume. Divide total mass by volume. The result is mass per cubic unit, not total mass or total volume.')
guide('science', 'force|x-force', 'Net force depends on both mass and acceleration. Multiply them using kilograms and meters per second squared; the resulting force is in newtons.')
guide('science', 'work|x-work', 'For a force acting along the motion, work is force times the distance moved. A force without displacement does no mechanical work in this model.')
guide('science', 'power|x-power', 'Power measures how quickly work is done. Divide work by elapsed time; joules per second are watts.')
guide('science', 'ohm|x-ohm', 'Ohm’s law relates voltage, current and resistance. For the stated current through the resistor, multiply amperes by ohms to find volts.')
guide('science', 'press|x-pressure', 'Pressure is force spread over area. Divide the force by the area; spreading the same force over more area gives less pressure.')
guide('science', 'mom|x-momentum', 'Momentum combines mass and velocity. Multiply them and keep kilograms times meters per second as the unit.')
guide('science', 'wave|x-wave', 'Frequency counts wave cycles per second and wavelength measures the length of a cycle. Multiply them to find the distance the wave travels per second.')
guide('science', 'acc|x-accel', 'Acceleration describes a change in speed over time. Subtract the starting speed from the final speed before dividing by the elapsed time.')
guide('science', 'disp', 'The rise in water level measures the submerged object’s displaced volume. Subtract the starting reading from the final reading, keeping the volume unit.')
guide('science', 'conc', 'To express mass per 100 mL, first divide the stated solute mass by the solution volume, then scale that ratio to 100 mL. This is a mass-per-volume measure.')
guide('science', 'tempdiff', 'A temperature change is final temperature minus starting temperature. Subtracting a negative starting value adds its magnitude.')
guide('science', 'c2f', 'Celsius and Fahrenheit have different step sizes and zero points. Multiply the Celsius temperature by 9/5 first, then add 32.')
guide('science', 'f2c', 'Undo the Fahrenheit zero-point shift first by subtracting 32. Then multiply by 5/9 to change the step size, rounding only as requested.')
guide('science|engineering', 'conv|cm-mm|mm-cm|m-cm|km-m', 'A conversion changes the unit, not the actual quantity. Use the stated relationship between units; more smaller units fit into the same length or amount.')
guide('science', 'avg4', 'Add all four measurements, then divide the total by four. This makes each measurement contribute once to the mean; retain the measurement unit.')
guide('science', 'avgspeed', 'The travel intervals in this task have equal durations, so the two speeds have equal weight in the average. Unequal durations would require total distance divided by total time.')
guide('science', 'pop', 'Each doubling multiplies the current population by two. Repeat that multiplication for every stated doubling, rather than multiplying by the number of doublings.')
guide('science', 'kg', 'This task uses the stated approximate conversion between kilograms and pounds. Multiply by that conversion factor and keep the requested rounding.')
guide('science', 'moon', 'This simplified model uses the stated average days per lunar cycle. Multiply the number of cycles by that average; actual cycles vary slightly.')
guide('science', 'circ', 'Circumference is the distance around a circle. Multiply its radius by two to get the diameter, then multiply by the stated value of pi.')
guide('science|health|ai|debate|engineering|money|logistics|trades|construction', 'heart|plant|cal|pulse|steps|sleep|x-beats|x-breaths|x-water|x-sleep|y-water|y-move|y-sleep|breath|sugar|screen|exercise|wash|water|tok|x-pace|qa|x-audience|x-fit|x-savings|wage|yearly|x-bulk|x-labor|labor|lumber|x-clips|clips|x-material|x-shipcost|x-pick|x-truck', 'Use the rate or amount stated in this problem for each equal group or time interval. Multiply for a total; divide when finding how much belongs to one equal group. Use only the quantities and units stated in the problem.')
guide('health', 'waterleft|servings|fever|growth', 'Compare the starting or reference amount with the change described in the question. Add an increase or subtract what has already been counted, keeping the same units.')
guide('health', 'cubes|liters', 'Express the quantities in compatible units first. Use the stated amount per group to convert the total without changing the actual quantity.')
guide('money', 'monthly|budget|profit', 'Money left over is income minus the stated spending or costs. Count each cost once. Profit is the part left after costs, not the full amount received.')
guide('money', 'pctsave', 'The savings percentage compares saved money with total income. Divide saved money by income and multiply by 100; reversing that fraction answers a different question.')
guide('money', 'goal', 'Find how many equal savings periods are needed to reach the goal. Divide the target by the amount saved each period; use whole periods if only complete periods are allowed.')
guide('engineering', 'gear|y-gear|x-gear', 'Meshing gears pass the same number of teeth at their contact. Multiply driving turns by driving teeth, then divide by driven teeth. A larger driven gear makes fewer turns.')
guide('engineering', 'scale|x-scale', 'A scale factor compares a drawing or model with the real object. Multiply by the stated factor when converting from the small drawing to the larger real length.')
guide('engineering', 'series|y-series|x-series', 'Series components sit one after another in the same current path. Their resistances add, so include each resistor once.')
guide('engineering', 'pulley|x-pulley', 'In the ideal model, the load is shared by the supporting rope sections. Divide the load by that count. Real systems need extra effort because of friction.')
guide('engineering', 'lever|ramp', 'Ideal mechanical advantage compares the load with the effort, or ramp length with its rise. It describes a force tradeoff; it does not create extra energy.')
guide('engineering', 'loop|turn|load', 'Identify what one complete repeat contributes, then combine the stated repeats. Keep the requested unit and distinguish a count from a length or angle.')
guide('trades', 'cut|x-cut', 'Divide usable board length by the length of one equal piece. This ideal count ignores material lost to the saw cut; real cutting plans allow for that loss.')
guide('trades', 'paint|x-paint', 'Coverage tells how much area one liter paints. Divide total area by that coverage. The stated model assumes the listed coverage and number of coats.')
guide('trades', 'tile', 'Find floor area first, then divide by the area of one tile. Keep both areas in the same square units; real orders also allow for cuts and waste.')
guide('trades', 'pipe', 'Use the relationship between centimeters and meters. Dividing a centimeter length by 100 expresses the same length in meters.')
guide('trades', 'fraction', 'Compare lengths using equal-sized fractional parts. Rewrite the fractions with a common denominator, then compare their numerators.')
guide('construction', 'x-drywall', 'Divide the total area by the area covered by one sheet. A fraction of a sheet may require buying a whole sheet; real layouts also consider cuts and joints.')
guide('construction', 'x-roof', 'Use the stated coverage per package. Divide required coverage by package coverage and round up when whole packages must be bought.')
guide('construction', 'x-studs', 'First count the gaps needed across the length, rounding up if needed. A row of gaps needs one more stud than gaps because both ends need support.')
guide('construction', 'x-rebar', 'Divide the required total length by the length of one bar, then round up to a whole bar. The simplified task excludes overlap and cutting waste.')
guide('logistics', 'y-lead|x-lead', 'Lead time counts elapsed days after the order day. Add those elapsed days to the stated day number; the order day is the starting point, not an extra elapsed day.')
guide('logistics', 'y-pallet|x-pallet', 'Each pallet holds the stated number of boxes. Divide total boxes by that capacity; if a remainder needs its own pallet, round up.')
guide('logistics', 'x-fuel', 'Fuel efficiency here is distance per liter. Divide the travel distance by that efficiency to find liters, then apply the stated rounding.')
guide('music', 'circle', 'Count five letter names inclusively: C-D-E-F-G goes up a fifth, while C-B-A-G-F goes down a fifth. In conventional major-key signatures, the sharp-key sequence C-G-D-A-E-B-F#-C# adds one sharp per step; the flat-key sequence C-F-Bb-Eb-Ab-Db-Gb-Cb adds one flat per step.')
guide('music', 'rhythm|clap|note|value|cmp|dotted|dot|eightnotes|sixteenth', 'Use the note value named as one beat. Add the durations, not just the number of symbols. A dot adds half of the original note’s value.')
guide('music', 'interval|compound|diatonic|step|invinterval', 'An interval describes the distance between pitches. Count letter names inclusively for its number and semitone steps for its quality; each adjacent piano key is one semitone.')
guide('music', 'chord|quality|seventh|inversion', 'A triad is built from a root, third and fifth; a seventh chord adds a seventh. An inversion changes the lowest note, not which chord tones belong to the chord.')
guide('music', 'meter|beat', 'A time signature organizes durations into measures. In simple meters, the top number counts beats and the bottom identifies the note value; compound meters group subdivisions differently.')
guide('ai', 'rule|seq|alt|geo|two', 'Compare each neighboring pair, not just the first change. Test the proposed rule at every step; alternating operations must be used in the same order throughout.')
guide('ai', 'sort', 'A classification rule draws a boundary between groups. Compare the value with the exact boundary and check whether equality belongs to one side or the other.')
guide('ai', 'bool', 'AND requires both parts to be true; OR needs at least one; NOT reverses a truth value. Evaluate the stated operation rather than treating all connecting words alike.')
guide('ai', 'logic', 'Use only the rule and the stated fact. A rule that says if A then B lets you infer B when A is given; it does not automatically let you infer A from B.')
guide('math', 'pattern|k2-pattern|k2-skip2|k2-odd-one', 'A pattern follows a rule. Compare the changes or repeating group all the way through, then use the same rule one more time.')
guide('math', 'k2-more|k2-less|k2-count-on|k2-count-back|k2-number-line', 'Start at the number you are given. Moving forward means counting on; moving backward means counting back. Count only the requested steps, not the starting number again.')
guide('math', 'k2-even|k2-odd|parity', 'Make pairs with the whole objects. An even number makes complete pairs; an odd number leaves one object without a partner.')
guide('math', 'k2-coins|e-coin|e-coinn', 'Coins have different values. Use the value of each coin, not its size, then count the cents together. A penny is 1 cent and a nickel is 5 cents.')
guide('math', 'k2-count-dots', 'Touch or point to each dot once while saying the counting numbers in order. The last number you say tells how many dots there are.')
guide('math', 'k2-numeral', 'A number word and a numeral can name the same amount. For example, the word three and the numeral 3 both name three objects.')
guide('math', 'k2-corners|e-shape', 'A corner is where two straight sides meet. Follow the edge once and count each corner without counting your starting corner twice.')
guide('math', 'k2-half', 'A half is one of two equal parts. Split the whole fairly, then put the two parts back together to check that they make the original whole.')
guide('math', 'k2-sort', 'Sort by the same feature each time. Name what three objects have in common, then find the object that does not share that feature.')
guide('math', 'e-ordn|e-ord', 'An ordinal word names a place in order. Start at the front: first, second, third. It tells position, while a counting number tells how many.')
guide('math', 'e-ten', 'One ten is a group of ten ones. Count the groups of ten, then any extra ones, rather than counting every group as one single object.')
guide('math', 'e-double', 'Double means two equal groups. Start with one amount and add the same amount again; doubling is not adding just one.')
guide('money', 'coins|k2-coin-sum|k2-more-coins|k2-pennies|k2m-coin-make', 'Find each coin’s value first. Count that value once for each coin, then combine the cents. More coins do not always mean more money.')
guide('money', 'k2-change|k2-more-saving|k2-save|k2-more-saving', 'Work out what is added to or taken from the starting money. Count cents one at a time for a small change, or subtract the cost from the amount paid.')
guide('social', 'cap|state|ccap|rcountry', 'A capital is the place where a state or national government has its main seat. It need not be the largest city. Learn the named capital and the place it belongs to as a pair.')
guide('social', 'city', 'A city is located within a larger state or region. Find the city name first, then the state containing it; a state and its cities are different levels on a map.')
guide('social', 'abbr', 'U.S. postal abbreviations use two capital letters to identify a state. The abbreviation stands for the full state name; it is not a city or a separate state.')
guide('social', 'nick', 'A state nickname is an extra name associated with that state. It is different from the state’s official name and from the name of its capital.')
guide('social', 'ccur', 'A currency is money used for payments. Match the named country with its currency; some currencies are shared by several countries, so a currency name is not always unique to one country.')
guide('social', 'ccon|region', 'A continent or reference region groups places on a map. Use the grouping named in the question: some countries span continents, and other reference systems may use different regions.')
guide('social', 'tz', 'Use the stated time-zone offsets and compare the same moment in both places. A place ahead of the reference has a later clock time; a place behind has an earlier one.')
guide('social', 'k2-weekday|k2-month', 'Days and months follow an order that repeats. Say the nearby names in order, then move one place after the name in the question.')
guide('social', 'k2-then-now|k2x-then-now', 'Compare how the same need was met long ago and how it is often met now. A new tool can change the method while the need stays the same.')
guide('social', 'k2-job-tool|k2-helper|k2x-job-more', 'Match the job with what the person does, then choose a tool or action that helps with that work. For example, firefighters use hoses to put water on fires.')
guide('social', 'k2-place|k2x-town-place', 'Think about what happens in that community place. A library lends books; a fire station houses fire crews and trucks. Choose the place whose job matches the question.')
guide('social', 'k2-need|k2-rules|k2-rule|k2x-rule-why|k2-vote', 'People in a group need ways to stay safe and share fairly. Check who the choice helps and how it lets others take part, rather than choosing only what one person wants.')
guide('social', 'k2-map|k2-map-direction|k2x-map-word', 'A map is a picture of places. Its key explains the symbols and its direction marker tells which way is north. Check those clues instead of guessing from the color alone.')
guide('cyber', 'social|threat|supply|flag|flag3|mail', 'Identify the clue in this particular request or event. A warning sign is a reason to stop and check through a trusted route, not proof by itself that a person or service is malicious.')
guide('cyber', 'phishreal|domain3', 'A name in a message is not proof of the sender’s identity. Compare the address with the trusted reference, and open the reference independently instead of following an unexpected link.')
guide('cyber', 'pii|pii3|priv|safe3', 'Private information can identify, locate, or expose someone. Share only what a task really needs, with an appropriate trusted person; an app asking for permission does not mean it needs that information.')
guide('cyber', 'acct|breach|twofa', 'Choose a recovery or sign-in action you can verify through the service’s official route. An unexpected request deserves a pause; help from a trusted adult is appropriate for a child’s account.')
guide('cyber', 'access', 'Least privilege gives a person only the access needed for the stated task. A limited task does not require control over unrelated accounts, files, or settings.')
guide('cyber', 'bak', 'A backup is a separate recovery copy. Check that a recent usable copy exists before relying on it, and restore through a trusted process rather than an unexpected message.')
guide('cyber', 'habit|habit3', 'A reused password can expose more than one account when one service is compromised. Use a different long secret for each account and a trusted password manager where available.')
guide('ai', 'learn|aicon', 'Distinguish the information used for learning from the task done afterward. Labeled training examples pair inputs with expected outputs; a procedure is the ordered set of steps used to do a task.')
guide('ai', 'eth|human|prompt', 'Name the intended audience and purpose, then check the result against them. A model can assist with a draft or pattern, but a person still checks evidence, privacy, context, and effects on others.')
guide('debate', 'pace|x-pace|audience|fit', 'Use the stated rate or equal-sized groups. Multiply rate by time for a total, divide words by words per minute for time, or multiply rows by seats per row for capacity.')
guide('debate', 'k2-help|k2-kindness|k2-feelings', 'Look at what the other person needs. Ask or offer help without forcing them, and involve a trusted adult if someone is hurt or unsafe.')
guide('debate', 'k2-turn|k2-group|k2-fair|d35-share', 'Taking turns lets each person have a chance. Agree who goes first and when to swap, so being louder or faster is not what decides.')
guide('debate', 'k2-words|k2-apology|k2-fix', 'Kind words name what happened and show respect. If you caused a problem, an apology should be followed by a practical way to help repair it; the other person may still need time.')
guide('debate', 'd35-ask|k2-question', 'A useful question asks for the missing information. A why question seeks a reason; a how question seeks a method. Listen to the reply before asking the next question.')
guide('debate', 'd68-structure|structure|d35-plan', 'An audience needs to know the main question and how each reason connects to it. State the point, support it with evidence, and explain the connection rather than listing unrelated facts.')
guide('debate', 'd912-media|d912-ethics|evidence', 'Compare the strength of a claim with the evidence actually supplied. A small or limited study cannot establish every cause or every population; include limits and avoid a misleading headline.')
guide('debate', 'd68-deliver|d35-listen|listen', 'A pause gives listeners time to understand and speakers time to organize a thought. Listen to the whole point before responding, and check that your reply addresses what was actually said.')
guide('debate', 'd68-negotiate|negotiate', 'Before accepting a deal, clarify what is included, what each side needs, and which terms could change. Understanding the terms matters more than rushing to a yes or no.')
guide('music', 'key|minkey|mode|modeparent', 'A key signature marks notes that are usually sharpened or flattened. Major scales follow whole, whole, half, whole, whole, whole, half steps; relative minor keys share a signature but have a different home note.')
guide('music', 'staff|clef', 'Read a staff from the bottom upward. A clef sets the pitch of a reference line, so the same line can name different notes in different clefs; first identify the clef.')
guide('music', 'anchor|leading', 'The leading tone sits a semitone below the tonic and tends to lead upward to it. In a minor key it is raised when needed; the natural seventh is not always a leading tone.')
guide('music', 'scale|solfege|roman', 'Scale degrees count from the tonic, the home note. In movable-do major, that note is do; Roman numerals label chords built on the degrees rather than their absolute pitch names.')
guide('music', 'inst|fam|k2-instrument|ensemble', 'Instrument families group instruments by how their sound is made. Strings vibrate, woodwinds use an air stream, brass uses vibrating lips, and percussion is struck, shaken, or scraped.')
guide('music', 'dyn|k2-dynamics|tempo|pitch', 'Keep three different sound ideas apart: dynamics means loudness, tempo means speed, and pitch means how high or low a note sounds.')
guide('music', 'form', 'Letters label musical sections. The same letter means a section returns or is recognizably similar; a new letter marks a contrasting section. Read the sequence of sections, not just the number of letters.')
guide('music', 'transpose|transposing', 'Written pitch and sounding pitch can differ on a transposing instrument. Apply the instrument’s stated interval in the correct direction, rather than assuming written C always sounds as concert C.')
guide('music', 'acoustics|acoustic|ratio', 'Pitch is related to vibration frequency. Doubling a frequency raises it by an octave; changing vibrating length or a frequency ratio changes the relationship between pitches.')
guide('music', 'secondary|cadence', 'First identify the tonic and the chord roots. A dominant leads toward a tonic; a secondary dominant temporarily points toward another chord. A cadence also depends on inversion and the final melody note.')
guide('music', 'rest|articulation|counterpoint', 'Duration, articulation, and texture describe different things. A rest measures silence; articulation tells how notes are played; counterpoint describes how melodic lines fit together.')
guide('construction', 'construction', 'Match the action to the stated site condition, drawing, or safety rule. Real site work needs qualified supervision and a checked plan; a classroom choice does not authorize hazardous work.')
guide('logistics', 'logistics', 'Trace the goods from origin to destination. Identify the relevant step, document, or time limit before choosing; a plan must account for capacity and timing as well as distance.')
guide('math', 'multi', 'Each box or group contains the same number. Find how much is in one group, then multiply by the number of groups; adding the two numbers would count something different.')
guide('math', 'e-cmp|k2-compare-size', 'Compare the same feature on both things. For a count, the larger number names more objects. For a size, compare ordinary examples of the things named, not a toy with a full-sized object.')
guide('math', 'k2-left-right|k2-position', 'Use the thing named as your reference point. Under means below it, above means higher than it, and left or right depends on the viewpoint given.')
guide('math', 'k2-shape-world', 'Match the outline, not the color or what the object is used for. A circle is round; a triangle has three straight sides; a rectangle has four right corners.')
guide('math', 'k2-time-day|e-time', 'Connect the time words with what happens in a day. Morning comes after night; evening comes later. On an exact hour, the minute hand is at twelve.')
guide('reading', 'k2-rhyme', 'Say both words slowly and listen from the vowel to the end. Rhyming words share that ending sound even when their first sounds differ; matching only the last letter is not enough.')
guide('reading', 'k2-sound|k2-start', 'Say the words slowly and listen to their first sound. The matching words begin with the same sound even though the rest of each word can be different.')
guide('reading', 'k2-alphabet', 'Say the alphabet in order around the given letter. Move to the next letter in that order, rather than choosing a letter because it looks similar.')
guide('reading', 'k2-word-count', 'Point to each written word as you say it once. Spaces separate the words in these sentences; punctuation attached to a word is not an extra word.')
guide('reading', 'k2-sight', 'Read the whole sentence with the chosen word. Its letters and meaning must both fit; recognizing a word’s outline alone is not enough.')
guide('reading', 'purpose', 'An author may aim to inform, explain steps, persuade, or entertain. Match the kind of text and its goal: instructions tell how to do something, while persuasion tries to influence a choice.')
guide('reading', 'frag', 'A complete sentence needs a complete thought with a subject and a verb, apart from an understood subject in a command. A fragment leaves a necessary part unfinished even if it ends with a period.')
guide('reading', 'idiom', 'An idiom has a shared meaning that is not simply the literal meaning of each word. Use the whole expression in its context, rather than imagining only its word-for-word picture.')
guide('reading', 'spell', 'Spelling identifies the word’s actual letter sequence, including letters that are not obvious from speech. Say the word, compare the letters in order, and check the written form rather than adding extra letters.')
guide('science', 'k2-animal-eat', 'Animals need food their bodies can use. Plants or other animals can be food; stones, glass, and plastic do not nourish them. Some animals eat more than one kind of food.')
guide('science', 'k2-animal-home', 'Animals use places that meet their needs, including shelter and space for young. A nest, hive, or den is a kind of home; it is not always the only place that animal spends time.')
guide('science', 'k2-animal-body|k2-animal-cover|k2-animal-move', 'Look at the animal’s body and what it can do. Body parts and coverings help it move or live in its surroundings; a covering is not the same as the place it lives.')
guide('science', 'k2-sense|k2-senses', 'Choose the sense that gives the information asked for: eyes see, ears hear, the nose smells, the tongue tastes, and skin feels touch. Never taste an unknown substance to identify it.')
guide('science', 'k2-material-origin', 'A material comes from a source before it is made into an object. Wood comes from trees, while a finished table is an object someone made using material.')
guide('science', 'k2-plant-needs|k2-plant', 'Plants need water to keep their parts working, and green growing plants use light to make food. Roots take up water; leaves use much of the light.')
guide('science', 'k2-seasons|k2-seasons-before', 'The seasons follow a repeating order in this lesson: spring, summer, fall, winter, then spring again. Find the named season and move one place in the requested direction.')
guide('science', 'k2-weather-sign|k2-weather-wear', 'Match the choice with the weather described. Waterproof clothing helps keep rain off; warmer clothing slows heat loss in cold weather. A weather clue is not a guarantee of what will happen.')
guide('science', 'k2-tool', 'A tool helps with a particular observation. A magnifier makes details look larger; a thermometer measures temperature. Choose by the job the tool does.')
guide('science', 'k2-baby-animal', 'Some young animals have a special name, such as calf for a young cow. Match the young animal with its adult rather than choosing another animal’s baby name.')
guide('science', 'k2-pet-care', 'A pet depends on suitable food, fresh water, shelter, and gentle care. Choose what meets the animal’s need, and ask a responsible adult when it is hurt or unwell.')
guide('science', 'k2-hot-cold|k2-light', 'Light lets us see, and blocking a light source can make a shadow. Heat changes temperature. Light and heat can come from the same source but are not the same idea.')
guide('science', 'k2-living', 'Living things grow and carry out life processes. A plant is living even though it does not walk; a moving toy is not living just because it moves.')
guide('health', 'k2-food-group|k2-food-choice', 'Food groups describe foods with shared nutritional roles. Variety matters: one food does not supply everything a growing body needs.')
guide('health', 'k2-body-parts|k2-body', 'Match the body part with its job. Legs help you stand and move; the heart moves blood. A job is what the part does, not just where it is.')
guide('health', 'k2-feelings', 'Look at the situation and what the person says. People can feel differently about the same event, so ask and listen rather than assuming you know exactly how someone feels.')
guide('health', 'k2-safety|k2-sun', 'Think about the hazard and how the choice reduces it. A helmet protects the head in a fall; sun protection reduces exposure. Safety equipment helps but does not remove every risk.')
guide('money', 'k2m-earn|k2-saving|k2m-borrow|k2-money-word', 'Earning brings money in through work, saving keeps money for later, and borrowing means using something with an agreement to return or repay it. These are different actions.')
guide('money', 'k2m-fair|k2m-give', 'A fair share gives each person the agreed amount or turn. Giving lets someone else have something; borrowing comes with an agreement to give it back.')
guide('money', 'k2-coin-name|k2-coin-value|k2-compare-coins|k2m-coin-more', 'A penny is one cent, a nickel five cents, a dime ten cents, and a quarter twenty-five cents. Compare those values rather than the coins’ physical sizes.')
guide('money', 'k2-shop|k2-two-items', 'Compare the total cost with the money available. Count each item’s price once. If the cost is more than the money you have, that money is not enough.')
guide('engineering', 'k2-build|k2-steady-build|k2-tower', 'A wide, firm base supports a model so it is less likely to tip. Put heavier parts low and test gently; tall parts alone do not make a build steady.')
guide('engineering', 'k2-ramp-ease|k2-ramp', 'A ramp raises something gradually over a longer path. A gentler ramp can need less pushing force; a steeper ramp changes how a rolling object moves. Test only small safe models.')
guide('engineering', 'k2-wheel|k2-wheel-roll', 'A wheel rolls instead of dragging its whole surface along the ground. Rolling can reduce the force needed to move a load on a suitable surface.')
guide('engineering', 'k2-tool-purpose|k2-tool|k2-safety-gear', 'Choose a tool or protective item by its job. Scissors cut paper, rulers measure length, and goggles protect eyes. Ask a grown-up before using a tool you have not learned to use safely.')
guide('engineering', 'k2-build-steps|k2-plan-build', 'A plan shows what you intend to make and how the parts fit. Check the plan and the needed materials before building, then compare the model with the plan.')
guide('engineering', 'k2-fasten|k2-join-it', 'A join holds parts together. Glue sticks suitable surfaces together; thread stitches fabric; a screw turns into matching material. Choose a join that suits both the material and the task.')
guide('engineering', 'k2-material|k2-material-fit', 'Different materials suit different jobs. Glass can let light through, cloth bends, and many metals are strong. Compare the property needed here rather than choosing only a familiar material.')
guide('engineering', 'k2-fix-it', 'Find what is wrong before changing anything. A flat air-filled tire needs air, but a broken part may need replacement. Ask an adult before trying a repair.')
guide('engineering', 'k2-machine-see|k2-simple-machine', 'A machine changes or helps a task. A seesaw turns around a support, a ramp provides a slope, and some devices use electrical power. Identify the action named in the question.')
guide('math', 'e-story', 'The story combines an amount you start with and an amount added. Make a group for each amount, put the groups together, and count each item once.')
guide('math', 'prime', 'A prime number is a whole number greater than one with exactly two positive factors: one and itself. A composite has another factor pair; one is neither prime nor composite.')
guide('math', 'cmp', 'Compare fractions using equal-sized parts, a common denominator, or sufficiently precise values. A larger denominator alone does not make a fraction larger.')
guide('math', 'min', 'One hour contains sixty minutes. To change minutes into hours, divide by sixty; to change hours into minutes, multiply by sixty.')
guide('reading', 'k2-opposite', 'Opposites express contrasting ideas, such as hot and cold or up and down. Check the meaning used here: an old object can contrast with a new one, while an old person can contrast with a young one.')
guide('reading', 'morph', 'An affix is a meaningful word part. A prefix attaches at the beginning of a base and a suffix at the end. Identify that part and see how it changes the base word’s meaning.')
guide('reading', 'fig', 'A figurative expression creates an image instead of reporting only a literal fact. Identify what is compared, exaggerated, or given a human quality, then match that pattern with the device name.')
guide('science', 'k2-animal-sound', 'Animal sounds have names we use in speech and stories: a cow moos and a dog barks. Match the sound with the animal, not with where that animal lives.')
guide('health', 'group', 'This lesson uses food groups. Fruits include foods such as apples and oranges; dairy includes milk and yogurt; protein foods include eggs and beans. Foods in different groups can share nutrients, so one nutrient alone does not decide the group.')
guide('money', 'need', 'A need supports basic wellbeing in the situation. A warm coat can be a need in cold weather; an extra toy may be a want. Context matters more than simply whether something is pleasant.')
guide('social', 'land', 'A landmark can help locate a place on a map. Match the named structure or natural feature with its location; the location, builder, and country’s language are different facts.')
guide('social', 'k2-transport', 'Choose the vehicle by where and how it travels. Boats move on water, trains follow rails, and road vehicles use roads. Some vehicles combine more than one kind of travel.')
guide('social', 'k2-sign', 'A sign gives a message using its words, shape, or picture. A stop sign tells road users to stop; a warning sign asks them to notice a hazard. Read the specific sign before choosing an action.')
guide('social', 'k2x-family-word', 'Follow the relationships one step at a time. A grandparent is a parent’s parent; a sibling is a brother or sister. Family names can differ, so use the relationships actually stated.')
guide('social', 'k2x-landform|k2-town', 'Use the feature named in the question. A mountain rises above surrounding land, a valley is low land between higher areas, and a town or city is a community rather than a landform.')
guide('cyber', 'scam', 'An unexpected request for private information, money, or access is a reason to pause. Do not use the sender’s own link to verify it; a trusted adult or an independently opened official service can help.')
guide('cyber', 'wifi', 'A network name alone does not prove who operates it. Check the actual network and use established protected services; avoid sending sensitive information through a connection you cannot verify.')
guide('cyber', 'mal', 'Unexpected software behavior can signal a problem, but one symptom is not a complete diagnosis. Stop risky activity, use trusted protection tools, and seek appropriate help rather than installing an unknown “fix.”')
guide('cyber', 'crypto', 'First identify the goal. A digital signature is used to verify a signer and message integrity; encryption protects message confidentiality. Keep private keys private and use established tools for the intended task.')
guide('ai', 'senior-ai-recall', 'Recall asks what share of actual positives were detected. Its denominator includes detected positives and missed positives; false positives belong to a different group.')
guide('ai', 'senior-ai-loss', 'For this observed total loss, multiply each type of error count by its stated cost. Add the two contributions. This is a total for the listed decisions, not a probability-weighted average.')
guide('engineering', 'senior-engineering-expansion', 'Thermal expansion depends on original length, the stated coefficient, and temperature change. Keep the coefficient’s units consistent, then add the specified installation clearance.')
guide('trades', 'senior-trades-mix', 'A mixture’s unit cost is a weighted average. Multiply each quantity by its own unit price, add the costs, then divide by the combined quantity; do not average prices as if the quantities were equal.')
guide('trades', 'estimate', 'An estimate uses an appropriate scale and unit. A doorway is measured in meters, while a pencil is conveniently measured in centimeters. The expected classroom size is approximate, not the only real-world size.')
guide('construction', 'senior-construction-bid-crossover', 'Each bid has a fixed part and a cost per unit of work. Set their total costs equal to find a crossover, then compare the totals on either side of that value.')
guide('logistics', 'senior-logistics-carrier-crossover', 'Compare complete transport costs for the same load. Solve the stated inequality and round to an allowed whole number when needed, then check the boundary and the neighboring case.')
guide('money', 'senior-money-fees', 'Use the same comparison period and usage for both plans. Combine fixed and usage fees before comparing totals; a smaller monthly fee alone need not mean a smaller total cost.')
guide('music', 'orch|score', 'In a standard orchestral score, related instruments are grouped. Woodwinds usually appear above brass, percussion, and strings. Within a family, lower-pitched instruments generally appear below higher-pitched ones.')

export function methodFor(subject: string, family: string): Guide | undefined {
  return GUIDES.find(item => item.labs.includes(subject) && item.families.includes(family))
}

const tidyNumber = (n: number) => Number(n.toPrecision(12)).toString()
function arithmetic(item: Draft): string | null {
  const m = item.prompt.match(/^What is (-?\d+(?:\.\d+)?)\s*([+−×÷])\s*(-?\d+(?:\.\d+)?)\?$/)
  if (!m) return null
  const a = Number(m[1]), b = Number(m[3]), op = m[2], result = Number(item.answer)
  if (!Number.isFinite(result)) return null
  const expected = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b
  if (!Number.isFinite(expected) || Math.abs(expected - result) > 1e-8) return null
  if (op === '+') {
    const tens = Math.trunc(b / 10) * 10, ones = b - tens
    return tens > 0 && ones > 0 ? `Split ${b} into ${tens} and ${tidyNumber(ones)}. First, ${a} + ${tens} = ${tidyNumber(a + tens)}. Then add ${tidyNumber(ones)} to get ${item.answer}. Check: ${item.answer} − ${b} = ${a}.` : `Addition joins the two amounts. ${a} + ${b} = ${item.answer}. Check by taking ${b} away from the total: ${item.answer} − ${b} = ${a}.`
  }
  if (op === '−') {
    const tens = Math.trunc(b / 10) * 10, ones = b - tens
    const steps = tens > 0 && ones > 0 ? `Split ${b} into ${tens} and ${tidyNumber(ones)}. Subtract in parts: ${a} − ${tens} = ${tidyNumber(a - tens)}, then ${tidyNumber(a - tens)} − ${tidyNumber(ones)} = ${item.answer}.` : `Start with ${a} and take away ${b}: ${a} − ${b} = ${item.answer}.`
    return `${steps} Check by adding back what was taken away: ${item.answer} + ${b} = ${a}.`
  }
  if (op === '×') {
    if (!a || !b) return `Zero equal groups contain no items, and groups of zero also contain no items. That is why any number multiplied by zero gives zero: ${a} × ${b} = 0.`
    if (a < 0 || b < 0) return `Multiply the magnitudes first: ${Math.abs(a)} × ${Math.abs(b)} = ${tidyNumber(Math.abs(a * b))}. One negative factor gives a negative product; two negative factors give a positive product. Here ${a} × ${b} = ${item.answer}.`
    const tens = Math.trunc(a / 10) * 10, ones = a - tens
    const steps = tens > 0 && ones > 0 ? `Split ${a} into ${tens} and ${tidyNumber(ones)}. Multiply each part by ${b}: ${tens} × ${b} = ${tidyNumber(tens * b)} and ${tidyNumber(ones)} × ${b} = ${tidyNumber(ones * b)}. Add the partial products: ${tidyNumber(tens * b)} + ${tidyNumber(ones * b)} = ${item.answer}.` : `Multiplication combines equal groups. ${a} groups of ${b} give ${item.answer}.`
    return `${steps} Check with division: ${item.answer} ÷ ${a} = ${b}.`
  }
  return `Division asks how many groups of ${b} fit in ${a}. There are ${item.answer} groups. Check with multiplication: ${item.answer} × ${b} = ${a}.`
}

export function teachingExplanation(subject: SubjectId, item: Draft): string {
  const family = item.key.split(':')[0]
  if (subject === 'reading') {
    if (['main','detail','infer'].includes(family)) {
      const passage=item.prompt.split(/What is the main idea\?|Which detail is stated in the passage\?|Which conclusion is supported by this passage\?/)[0].trim()
      const evidence=passage.match(/.*?[.!?](?=\s|$)|.+$/g)?.map(s=>s.trim()).filter(Boolean)??[passage]
      if(family==='detail')return `A stated detail must actually appear in the passage, without adding a guess. The passage says: “${item.answer}” Point to those words to check the choice.`
      const clues=[evidence[0],evidence[evidence.length-1]].filter((s,i,a)=>a.indexOf(s)===i)
      return `${family==='main'?'The main idea connects the important details, rather than naming only one small fact.':'A supported conclusion must fit the evidence, without claiming more than the passage tells us.'} Evidence: ${clues.map(s=>`“${s}”`).join(' and ')} These details support this choice: ${item.answer}.`
    }
    if (/^(?:k2-)?plural(?:-extra)?$/.test(family)) {
      const noun=item.prompt.match(/“([^”]+)”/)?.[1]??(/fish/.test(item.prompt)?'fish':item.key.split(':')[1])
      const form=item.answer
      if(form===noun)return `This noun can keep the same form for one or more than one: one ${noun}, two ${form}. The number word tells how many. ${noun==='fish'?'“Fishes” can also refer to different species.':''}`.trim()
      const rule=/[^aeiou]y$/.test(noun)&&form.endsWith('ies')?'For this noun, change the final consonant plus y ending to ies.':/f(?:e)?$/.test(noun)&&form.endsWith('ves')?'For this noun, the final f or fe changes to ves; other nouns can follow different patterns.':form===noun+'s'?'Add s to name more than one.':form===noun+'es'?'Add es so the ending can be pronounced after this final sound.':'This noun has an irregular plural instead of the usual s ending.'
      return `${rule} Compare one ${noun} with two ${form}. Use the plural form when naming more than one.`
    }
    if(family==='sv') {
      const subjectText=item.prompt.match(/:\s*(.*?)\s+_+/)?.[1]??'The subject'
      const base=new Set(['bark','walk','sing','sleep','finish','arrive','fly','know','flow','explain','feel','cry','have','use','hum'])
      const singular=!base.has(item.answer)
      return `Find the subject: “${subjectText}”. ${singular?'It takes a third-person singular present-tense verb, usually with an s or es ending; have changes to has.':'It takes the base present-tense form here, without the third-person singular ending.'} Read the completed sentence: ${item.prompt.slice(item.prompt.indexOf(':')+1).trim().replace('___',item.answer)} The verb agrees with the subject, not with another nearby word.`
    }
    if(['k2-mark','k2-punctuation'].includes(family)) {
      const named=item.answer==='.'?'period':item.answer==='?'?'question mark':'exclamation point'
      const why=item.answer==='.'?'A plain telling sentence gives information.':item.answer==='?'?'An asking sentence needs a reply with information.':'A strong feeling or forceful call can use an exclamation point.'
      return `${why} The matching mark is a ${named} (${item.answer}). Read the words to decide their job before choosing a mark. ${item.explanation}`
    }
  }
  const early = earlyReason(subject, family, item.prompt, item.answer)
  if (early) return early
  const fact = knowledgeReason(subject, family, item.answer)
  if (fact) return fact
  const worked = subject === 'math' ? arithmetic(item) : null
  if (worked) return worked
  const method = methodFor(subject, family)
  const echo = /is the (?:engineering answer here|right (?:choice|answer|idea|comparison|step)(?: there| here)?|.* idea here)|is what that|is (?:food|the word) for that|is that body part|is the (?:tool|material|shape) (?:made |that |for)|is the .* that fits|is the ramp doing its job/i.test(item.explanation)
  return method ? `${method.why} ${echo ? `Here, the matching choice is “${item.answer}”.` : item.explanation}` : item.explanation
}

export function vocabularyReason(word: string, meaning: string, sentence: string, relation = 'meaning', choice = ''): string {
  const completed = sentence.replace('___', sentence.startsWith('___') ? word[0].toUpperCase() + word.slice(1) : word)
  const start = `“${word}” means ${meaning}.`
  const link = relation === 'synonym' ? ` “${choice}” expresses a similar idea in this sense; synonyms need not fit every possible context.`
    : relation === 'opposite' ? ` “${choice}” expresses the contrasting idea here. Compare the meanings, rather than choosing a word that only sounds different.`
    : relation === 'fill' ? ' Use that meaning as the clue, then read the whole sentence with the word in place.' : ''
  return `${start}${link} Example: “${completed}”`
}
