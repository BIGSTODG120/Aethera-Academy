// The published size of the bank: every distinct prompt the fourteen labs
// build. It sits on its own so the pages that print the headline number can
// read it without importing the generators that build the bank, which keeps
// them out of the bundle every route loads.
//
// 22,026 is a measured number, not a target: the labs hold 22,096 questions,
// and 70 prompts are written in two labs (interest in math and money, speed in
// math and science), so they count once. tests/quests.test.ts recomputes this
// from the pools and fails if the number here drifts from them.
export const BANK_SIZE = 22_026
