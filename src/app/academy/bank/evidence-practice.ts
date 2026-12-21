// Applied upper-school practice. All quantitative assumptions are supplied;
// these are hypothetical evaluation models, not operational risk predictions.
import { draft, numeric, type Draft } from './core'

export function seniorCyberEvidence(): Draft[] {
  const out: Draft[] = []
  const add = (key: string, prompt: string, answer: number, reason: string) => out.push({ ...numeric(key, prompt, answer, [1,-1,5,10], reason), band: '9-12' })
  for (let i = 0; i < 8; i++) {
    const trueAlerts = 20 + 5 * i, falseAlerts = 80 - 5 * i
    add(`senior-cyber-alert:${i}`, `A security review confirms ${trueAlerts} true alerts and ${falseAlerts} false alerts. Of all alerts reviewed, what percent were true alerts?`, trueAlerts, `Use all reviewed alerts as the denominator: ${trueAlerts} ÷ (${trueAlerts} + ${falseAlerts}) × 100 = ${trueAlerts}%. This is alert precision, not detection rate.`)
    const missed = 5 + i, detected = 45 + 9 * i
    add(`senior-cyber-detection:${i}`, `A controlled security test produces ${detected} detected incidents and ${missed} missed incidents. What percent of actual incidents were detected, rounded to two decimal places?`, detected / (detected + missed) * 100, `Actual test incidents include detected and missed cases. Detection rate = ${detected} ÷ ${detected + missed} × 100, rounded to two decimals.`)
    const interval = 30 + 10 * i, target = 20
    add(`senior-cyber-rpo:${i}`, `Backups finish every ${interval} minutes. Assume a failure can happen just before the next backup, with no other recovery copy. The data-loss target is ${target} minutes. By how many minutes can this plan exceed the target?`, interval - target, `Worst-case recoverable-data gap approaches ${interval} minutes. Compared with the ${target}-minute target, the planning gap is ${interval - target} minutes.`)
    const restore = 25 + i, check = 10 + i, network = 15 + i
    add(`senior-cyber-rto:${i}`, `A recovery drill first restores data in ${restore} minutes. Then a ${check}-minute validation and ${network}-minute network check run in parallel. Service returns after both finish. What is total recovery time?`, restore + network, `After restoration, wait for the longer parallel check: ${restore} + max(${check}, ${network}) = ${restore + network} minutes. Data recovery alone is not complete service recovery.`)
    const impact = 10000 + 1000 * i, probability = 2 + i
    add(`senior-cyber-risk:${i}`, `For a hypothetical planning model, one event has a ${probability}% yearly probability and a $${impact} loss if it occurs. Ignore all other outcomes. What is the expected yearly loss in dollars?`, impact * probability / 100, `Expected loss in this stated model is probability × loss: ${probability}/100 × ${impact}. It is an average across modeled outcomes, not a guaranteed yearly bill.`)
    const jobs = 10 + i, perJob = 3, capacity = 2
    add(`senior-cyber-backlog:${i}`, `A patch exercise has ${jobs} independent systems. Each of two technicians handles one system at a time, taking ${perJob} hours per system. Ignore dependencies and setup. What is the minimum elapsed time in hours?`, Math.ceil(jobs / capacity) * perJob, `Each technician handles one system at a time. The team needs ceil(${jobs}/2) waves of ${perJob} hours. Independence and two available technicians are explicit assumptions.`)
  }
  return out
}

export function seniorDebateEvidence(): Draft[] {
  const out: Draft[] = []
  const add = (key: string, prompt: string, answer: number, reason: string) => out.push({ ...numeric(key, prompt, answer, [1,-1,5,10], reason), band: '9-12' })
  const topics = ['a park plan', 'a library plan', 'a bus plan', 'a lunch plan', 'a sports plan', 'a garden plan', 'a theater plan', 'a recycling plan', 'a walking plan']
  for (let i = 0; i < 9; i++) {
    const before = 20 + 2 * i, after = before + 10
    add(`senior-debate-percentage-points:${i}`, `Support for ${topics[i]} rose from ${before}% to ${after}%. A speaker calls this a ten-percent relative increase. What is the actual relative percent increase, rounded to two decimal places?`, 1000 / before, `The change is 10 percentage points. Relative change divides that change by the starting percentage: 10 ÷ ${before} × 100. The two measures are different.`)
    const aYes = 30 + i, aTotal = 50, bYes = 10 + i, bTotal = 50 + 10 * i
    add(`senior-debate-weighted-poll:${i}`, `A poll about ${topics[i]} has ${aYes} supporters among ${aTotal} students in group A and ${bYes} among ${bTotal} in B. What percent of all respondents support it, rounded to two decimals?`, 100 * (aYes + bYes) / (aTotal + bTotal), `Combine people, not the two group percentages: (${aYes} + ${bYes}) ÷ (${aTotal} + ${bTotal}) × 100.`)
    const n = 100 + 20 * i, count = 5 + i
    add(`senior-debate-denominator:${i}`, `A speaker reports ${count} complaints about ${topics[i]} but omits that ${n} people used the service. What percent of users complained, rounded to two decimal places?`, 100 * count / n, `Use the stated user population as denominator: ${count} ÷ ${n} × 100. This rate alone does not establish whether a complaint is justified.`)
    const benefit = 80 + i, cost = 40 + i, weight = 3
    add(`senior-debate-weighted-choice:${i}`, `For ${topics[i]}, a panel explicitly defines score = 3 × benefit rating − cost rating. One option has benefit ${benefit} and cost ${cost}. What score follows from that stated rule?`, weight * benefit - cost, `Apply the published rule: 3 × ${benefit} − ${cost}. The score follows the panel’s chosen weights; those weights still require justification.`)
    const start = 200 + 10 * i, end = start + 20
    add(`senior-debate-axis:${i}`, `A graph about ${topics[i]} shows a count rising from ${start} to ${end}, with its vertical axis starting at ${start - 1}. What is the actual percent increase, rounded to two decimals?`, 2000 / start, `Ignore the apparent bar height and calculate from the values: (${end} − ${start}) ÷ ${start} × 100.`)
    out.push({ ...draft(`senior-debate-validity:${i}`, `For ${topics[i]}, the stated rule is: if a proposal meets the budget, it may be considered. The proposal may be considered. Must it meet the budget?`, 'No; the stated rule does not make meeting the budget necessary', ['Yes; the consequence proves its only possible cause', 'Yes; every considered proposal must have unanimous support', 'No; the proposal must be over budget'], 'The rule gives a sufficient condition, not a necessary one. Affirming the consequence does not establish the antecedent.'), band: '9-12' })
  }
  return out
}
