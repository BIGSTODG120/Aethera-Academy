import { expect, test } from 'bun:test'
import { seniorFuture } from '../src/app/academy/bank/future-senior'
import type { SubjectId } from '../src/app/academy/bank/core'

// Parse the displayed quantities, not the generator key, to check each model.
const oracle: Record<string, (n:number[])=>number> = {
  precision: ([tp,fp]) => tp/(tp+fp)*100,
  recall: ([tp,_fp,fn]) => tp/(tp+fn)*100,
  loss: ([miss,falseAlarm,missCost,alarmCost]) => miss*missCost+falseAlarm*alarmCost,
  split: ([people,train,validation]) => people*(1-(train+validation)/100),
  gap: ([totalA,detectedA,totalB,detectedB]) => Math.abs(detectedA/totalA-detectedB/totalB)*100,
  energy: ([watts,percent,seconds]) => watts*seconds*(percent/100),
  clearance: ([hole,holeTolerance,shaft,shaftTolerance]) => hole-shaft-holeTolerance-shaftTolerance,
  stress: ([load,area,safety]) => safety*(load/area),
  circuit: ([volts,r1,r2]) => (volts/(r1+r2))*r2,
  expansion: ([length,coefficient,delta,extra]) => length*coefficient*delta+extra,
  margin: ([materials,hours,rate,margin]) => (materials+hours*rate)/(1-margin/100),
  'break-even': ([fixed,price,variable]) => Math.ceil(fixed/(price-variable)),
  mix: ([litersA,priceA,litersB,priceB]) => (litersA*priceA+litersB*priceB)/(litersA+litersB),
  overtime: ([hours,rate,regular,multiplier]) => Math.min(hours,regular)*rate+Math.max(0,hours-regular)*rate*multiplier,
  waste: ([usable,waste,pack]) => Math.ceil(usable*(1+waste/100)/pack),
  'concrete-bid': ([length,width,depth,percent,price]) => length*width*depth*(1+percent/100)*price,
  'critical-path': ([foundation,framing,utility,finishing]) => foundation+Math.max(framing,utility)+finishing,
  coats: ([area,coats,coverage,can]) => Math.ceil((area*coats/coverage)/can),
  tolerance: ([nominal,tolerance,current]) => current-(nominal-tolerance),
  'bid-crossover': ([fixedA,unitA,fixedB,unitB]) => (fixedB-fixedA)/(unitA-unitB),
  reorder: ([daily,days,safety]) => safety+daily*days,
  service: ([_shipped,delivered,onTime]) => 100*onTime/delivered,
  'truck-cost': ([boxes,capacity,trip]) => Math.ceil(boxes/capacity)*trip,
  'carrier-crossover': ([pickup,rateA,rateB]) => Math.ceil(pickup/(rateB-rateA)),
  'route-time': ([distanceA,speedA,distanceB,speedB,stop]) => stop+distanceA/speedA+distanceB/speedB,
}

for (const subject of ['ai','engineering','trades','construction','logistics'] as SubjectId[]) {
  test(`${subject}: 40 upper-school applied questions across five independent models`, () => {
    const rows=seniorFuture(subject)
    expect(rows).toHaveLength(40)
    const families=new Set<string>()
    for(const row of rows) {
      const family=row.key.slice(`senior-${subject}-`.length).split(':')[0]
      families.add(family)
      const numbers=(row.prompt.match(/\d+(?:\.\d+)?/g)??[]).map(Number)
      const expected=Math.round(oracle[family](numbers)*100)/100
      expect(Number(row.answer),row.prompt).toBeCloseTo(expected,6)
      expect(row.band).toBe('9-12')
      expect(row.distractors).not.toContain(row.answer)
      expect(row.prompt).toContain('?')
    }
    expect(families.size).toBe(5)
  })
}
