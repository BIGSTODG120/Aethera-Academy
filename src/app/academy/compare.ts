// Plain, brand-free comparison used on the welcome page and the services page.
// No competitor names or scraped prices: the paid column describes the common
// shape of a subscription, the Aethera column describes what this app does.
export const COMPARE: { claim: string; paid: string; ours: string }[] = [
  { claim: 'Price for one child', paid: '$79–$159 a year (published family plans, Nov 2026)', ours: 'Free' },
  { claim: 'Free-tier question limit', paid: 'A small number per day', ours: 'No cap' },
  { claim: 'Practice written for the AI era', paid: 'Mostly math and reading drills', ours: 'AI logic, cyber defense, money, engineering, trades, construction, logistics' },
  { claim: 'Learners per subscription', paid: 'One child', ours: 'Unlimited on this device' },
  { claim: 'What a child earns', paid: 'Points that unlock nothing without a purchase', ours: 'Tokens for frames, pins and gear — earned, never bought' },
  { claim: 'Where the record lives', paid: 'Their servers', ours: 'This device only' },
  { claim: 'Ads or upsells inside a lesson', paid: 'Subscription prompts', ours: 'None' },
]
