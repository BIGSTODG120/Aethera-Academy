import { describe, expect, test } from 'bun:test'

import { QUESTION_BAND } from '../src/app/academy/bank'
import { buildQuest } from '../src/app/academy/curriculum'
import { labsForGrade } from '../src/app/academy/curriculum'
import type { QuestionBand } from '../src/app/academy/bank/difficulty'
import { getStandard } from '../src/app/academy/standards'

// Flashcards deal a 20-card round. A card must never appear twice inside one
// round, at any band, in any lab — including the labs that only open later.

const US = getStandard('US')
const BANDS: QuestionBand[] = ['K-2', '3-5', '6-8', '9-12']
const DECK = 20
const normalise = (text: string) => text.toLowerCase().replace(/\s+/g, ' ').replace(/[“”]/g, '"').trim()

describe('flashcard decks', () => {
  for (const band of BANDS) {
    test(`${band} deals 20 distinct, in-band cards in every open lab`, () => {
      const failures: string[] = []
      for (const lab of labsForGrade(band)) {
        for (let round = 0; round < 3; round += 1) {
          const deck = buildQuest(lab.id, US, DECK, [], band)
          if (deck.length !== DECK) failures.push(`${lab.id}: dealt ${deck.length} cards`)
          if (new Set(deck.map((card) => card.id)).size !== deck.length) failures.push(`${lab.id}: repeated id`)
          if (new Set(deck.map((card) => normalise(card.prompt))).size !== deck.length) {
            const seen = new Set<string>()
            for (const card of deck) {
              const key = normalise(card.prompt)
              if (seen.has(key)) failures.push(`${lab.id}: repeated prompt — ${card.prompt}`)
              seen.add(key)
            }
          }
          for (const card of deck) {
            if (QUESTION_BAND[card.id] !== band) failures.push(`${lab.id}: off-band card (${QUESTION_BAND[card.id]}) — ${card.prompt}`)
            if (card.options.length !== 4) failures.push(`${lab.id}: ${card.options.length} options — ${card.prompt}`)
            if (!card.options.includes(card.answer)) failures.push(`${lab.id}: answer missing — ${card.prompt}`)
          }
        }
      }
      expect(failures.slice(0, 10)).toEqual([])
      expect(failures.length).toBe(0)
    })
  }
})
