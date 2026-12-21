import { numeric, type Draft, type SubjectId } from './core'

/** Applied upper-school practice: select a denominator, model constraints,
 * compare alternatives, or solve for a decision variable. Numbers vary within
 * each of five distinct families; the task is not promoted by number size. */
export function seniorFuture(subject: SubjectId): Draft[] {
  const rows: Draft[] = []
  const add = (family: string, i: number, prompt: string, answer: number, why: string) => {
    rows.push({ ...numeric(`senior-${subject}-${family}:${i}`, prompt, answer, [1,-1,5,-5], why), band: '9-12' })
  }
  for (let i=0; i<8; i++) {
    if (subject === 'ai') {
      const tp=30+5*i, fp=10+i, fn=20+2*i
      add('precision',i,`A test set has ${tp} true positives, ${fp} false positives and ${fn} false negatives. Precision is the fraction of positive predictions that are correct. What is precision as a percent, rounded to the nearest hundredth?`,100*tp/(tp+fp),`Positive predictions = ${tp}+${fp}. Precision = ${tp}/(${tp}+${fp}) × 100, excluding false negatives from this denominator.`)
      add('recall',i,`A screening model has ${tp} true positives, ${fp} false positives and ${fn} false negatives. Recall is the fraction of actual positives detected. What is recall as a percent, rounded to the nearest hundredth?`,100*tp/(tp+fn),`Actual positives = ${tp}+${fn}. Recall = ${tp}/(${tp}+${fn}) × 100.`)
      const miss=40+2*i, falseAlarm=60+3*i, missCost=8+i, alarmCost=2
      add('loss',i,`A classifier misses ${miss} positive cases and raises ${falseAlarm} false alarms. Each miss has a loss of ${missCost} points; each false alarm loses ${alarmCost}. Correct decisions lose zero. What is total loss?`,miss*missCost+falseAlarm*alarmCost,`Add the two kinds of loss: ${miss} × ${missCost} + ${falseAlarm} × ${alarmCost}.`)
      const total=1000+100*i, train=60, validation=20
      add('split',i,`A dataset contains ${total} distinct people. Keep each person's records in only one partition to prevent person-level leakage. Training uses ${train}% of people and validation uses ${validation}%. How many people remain for the held-out test set?`,total*(100-train-validation)/100,`Test share = 100 − ${train} − ${validation} = 20%; multiply ${total} by 0.20. Partition by person, not by individual record.`)
      const a=80+i,b=70+i, positives=100
      add('gap',i,`On a held-out test set, group A has ${positives} actual positives and ${a} detected positives; group B has ${positives} actual positives and ${b} detected positives. What is the absolute recall gap in percentage points?`,100*Math.abs(a/positives-b/positives),`Recall is detected ÷ actual positives. Subtract the two percentages; a gap alone does not establish its cause or prove fairness.`)
    }
    if (subject === 'engineering') {
      const input=500+100*i,eff=60+2*i,seconds=20
      add('energy',i,`A motor uses ${input} W of electrical input and is ${eff}% efficient. Assume constant power and no other losses. How many joules of useful mechanical energy does it deliver in ${seconds} seconds?`,input*eff/100*seconds,`Useful power = ${input} × ${eff}/100 W; multiply by ${seconds} seconds.`)
      const target=20+i,tol=.2,shaft=target-.4
      add('clearance',i,`A hole diameter is ${target} ± ${tol} mm. A shaft diameter is ${shaft} ± 0.1 mm. Clearance is hole diameter minus shaft diameter. What is the minimum possible clearance in millimeters?`,(target-tol)-(shaft+.1),`For minimum clearance, subtract the largest shaft from the smallest hole: (${target} − ${tol}) − (${shaft} + 0.1).`)
      const load=1200+100*i,area=60,factor=3
      add('stress',i,`A bar carries a ${load} N tensile load across ${area} mm². Design stress equals load divided by area. The required safety factor is ${factor}. What minimum material strength in N/mm² meets that factor?`,load/area*factor,`Stress = ${load}/${area}; required strength = ${factor} × stress. This simplified model ignores stress concentrations.`)
      const volts=12+2*i,r1=4,r2=8
      add('circuit',i,`An ideal ${volts} V source powers series resistors of ${r1} Ω and ${r2} Ω. Using Ohm's law, what voltage in volts is across the ${r2} Ω resistor, rounded to the nearest hundredth?`,volts*r2/(r1+r2),`Series current = ${volts}/(${r1}+${r2}) A; voltage across the selected resistor = current × ${r2}.`)
      const length=2+i,expansion=.02,delta=50
      add('expansion',i,`A metal rail is ${length} m long. Its expansion coefficient is ${expansion} mm per meter per °C. The temperature increases ${delta} °C. A joint must allow this expansion plus 2 mm extra clearance. What minimum joint gap in millimeters is needed?`,length*expansion*delta+2,`Expansion = ${length} × ${expansion} × ${delta} mm; add 2 mm clearance.`)
    }
    if (subject === 'trades') {
      const material=200+20*i,hours=4+i,rate=30,margin=20
      add('margin',i,`A repair uses $${material} of materials and ${hours} labor hours at $${rate} per hour. There are no other costs or taxes. Profit must be ${margin}% of the quoted selling price, not a markup on cost. What price in dollars should be quoted?`,(material+hours*rate)/(1-margin/100),`Cost = ${material}+${hours} × ${rate}. If profit is ${margin}% of price, cost is 80% of price; divide cost by 0.8.`)
      const fixed=300+30*i,price=50,variable=20
      add('break-even',i,`A workshop pays $${fixed} in fixed costs. Each repair sells for $${price} and uses $${variable} of variable costs. What minimum whole number of repairs covers all fixed and variable costs?`,Math.ceil(fixed/(price-variable)),`Each repair contributes ${price}-${variable} = $30 toward fixed costs. Divide ${fixed} by 30 and round up.`)
      const a=30+2*i,b=70+2*i,small=2,large=5
      add('mix',i,`A finishing mixture uses ${small} liters priced at $${a} per liter and ${large} liters priced at $${b} per liter. Assume volumes add and no material is lost. What is the average material cost per liter in dollars, rounded to the nearest hundredth?`,(small*a+large*b)/(small+large),`Use a volume-weighted average: (${small} × ${a} + ${large} × ${b})/(${small}+${large}).`)
      const total=42+i,regular=40,base=20
      add('overtime',i,`A job takes ${total} labor hours. Pay is $${base}/hour for the first ${regular} hours and 1.5 times that rate afterward. What is total labor cost in dollars?`,regular*base+(total-regular)*base*1.5,`Regular cost = ${regular} × ${base}; overtime hours = ${total}-${regular}, paid at $30/hour.`)
      const needed=90+10*i,pack=12,waste=10
      add('waste',i,`A job needs ${needed} usable fasteners. Plan to buy ${waste}% more than that requirement for waste, rounding purchases up to complete packs of ${pack}. How many packs must be bought?`,Math.ceil(needed*(1+waste/100)/pack),`Increase the usable requirement by ${waste}%, divide by ${pack}, then round up to a whole pack.`)
    }
    if (subject === 'construction') {
      const l=6+i,w=4,d=.15,waste=10,price=120
      add('concrete-bid',i,`A rectangular slab is ${l} m by ${w} m by ${d} m. Order ${waste}% extra concrete for waste. Concrete costs $${price}/m³ with no other fees. What is the material cost in dollars?`,l*w*d*(1+waste/100)*price,`Geometric volume = ${l} × ${w} × ${d}; multiply by 1.10, then by ${price}.`)
      const a=2+i,b=5+i,c=3,finish=2
      add('critical-path',i,`After a ${a}-day foundation task, framing takes ${b} days and a separate utility task takes ${c} days; those two tasks start together. Finishing takes ${finish} days and can start only after both are complete. With no delays, how many days does the whole project take?`,a+Math.max(b,c)+finish,`The parallel stage takes the longer duration: max(${b},${c}). Total = ${a} + max(${b},${c}) + ${finish}.`)
      const area=100+10*i,rate=12,liters=5,coats=2
      add('coats',i,`A wall area of ${area} m² needs ${coats} coats. Coverage is ${rate} m² per liter per coat. Paint is sold only in ${liters}-liter cans. Ignoring waste, what minimum number of cans is needed?`,Math.ceil(area*coats/rate/liters),`Required liters = ${area} × ${coats}/${rate}; divide by ${liters} and round up to whole cans.`)
      const target=300+i,plus=2,part=target+1
      add('tolerance',i,`A cut length must be ${target} ± ${plus} mm. One piece measures ${part} mm. What is the largest additional amount in millimeters that can be removed while keeping it within tolerance?`,part-(target-plus),`Minimum acceptable length = ${target}-${plus}. Subtract it from the current length ${part}.`)
      const fixedA=200+20*i,unitA=30,fixedB=500+20*i,unitB=20
      add('bid-crossover',i,`For the same work, bid A charges $${fixedA} plus $${unitA} per panel. Bid B charges $${fixedB} plus $${unitB} per panel. No other charges apply. At what number of panels are the bids equal?`,(fixedB-fixedA)/(unitA-unitB),`Set ${fixedA}+${unitA}n = ${fixedB}+${unitB}n. Then n = (${fixedB}-${fixedA})/(${unitA}-${unitB}).`)
    }
    if (subject === 'logistics') {
      const daily=30+5*i,lead=4,stock=50
      add('reorder',i,`Expected demand is ${daily} units/day and supplier lead time is ${lead} days. Policy sets the reorder point to expected lead-time demand plus ${stock} units of safety stock. What is the reorder point in units?`,daily*lead+stock,`Expected demand during lead time = ${daily} × ${lead}; add ${stock} safety units.`)
      const total=200+10*i,delivered=180+8*i,onTime=160+7*i
      add('service',i,`A warehouse shipped ${total} orders. Of these, ${delivered} have arrived, and ${onTime} arrived on time. Define on-time delivery rate over delivered orders only. What is that rate as a percent, rounded to the nearest hundredth?`,100*onTime/delivered,`The stated denominator is delivered orders, not all shipments: ${onTime}/${delivered} × 100.`)
      const boxes=500+20*i,per=120,cost=80
      add('truck-cost',i,`A shipment has ${boxes} boxes. Each truck can carry at most ${per} boxes, and each truck trip costs $${cost}. No truck can make a second trip today. What is the minimum total trucking cost in dollars?`,Math.ceil(boxes/per)*cost,`Round ${boxes}/${per} up to a whole truck, then multiply by $${cost}.`)
      const fixed=60+5*i,parcelRate=2,express=5
      add('carrier-crossover',i,`Carrier A charges $${fixed} per pickup plus $${parcelRate} per parcel. Carrier B has no pickup fee and charges $${express} per parcel. What minimum whole number of parcels makes A no more expensive than B?`,Math.ceil(fixed/(express-parcelRate)),`Solve ${fixed}+${parcelRate}n ≤ ${express}n; n ≥ ${fixed}/(${express}-${parcelRate}), then round up.`)
      const first=100+10*i,second=50+5*i,rate1=50,rate2=25,stop=.5
      add('route-time',i,`A route has a ${first} km highway leg at ${rate1} km/h and a ${second} km local leg at ${rate2} km/h, plus a ${stop}-hour unloading stop. Assume constant speeds. What is the total time in hours?`,first/rate1+second/rate2+stop,`Add leg times and the stop: ${first}/${rate1} + ${second}/${rate2} + ${stop}. Do not average speeds without weighting distance.`)
    }
  }
  return rows
}
