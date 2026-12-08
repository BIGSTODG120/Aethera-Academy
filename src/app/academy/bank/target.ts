// The published size of the bank. It sits on its own so the pages that print
// the headline number can read it without importing the generators that build
// the bank, which keeps them out of the bundle every route loads.
export const BANK_SIZE = 20_000
