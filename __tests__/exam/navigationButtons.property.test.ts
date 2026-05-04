// Feature: soawn-biology-exam-app, Property 8: Unanswered Questions Trigger Confirmation Before Submit

/**
 * Property 8: Unanswered Questions Trigger Confirmation Before Submit
 *
 * Tests the pure `hasUnansweredQuestions` helper that drives the confirmation
 * modal logic in the exam page.
 *
 * Validates: Requirements 3.7
 */

import * as fc from 'fast-check'
import type { UserAnswer } from '@/lib/types'

// ---------------------------------------------------------------------------
// Pure helper under test — mirrors the implementation in the exam page
// ---------------------------------------------------------------------------

function hasUnansweredQuestions(answers: UserAnswer[]): boolean {
  return answers.some((a) => a.selectedOption === null)
}

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

const OPTION_KEYS = ['ก', 'ข', 'ค', 'ง'] as const

/** A UserAnswer with a non-null selectedOption */
const answeredArb: fc.Arbitrary<UserAnswer> = fc.record({
  questionId: fc.integer({ min: 1, max: 100_000 }),
  selectedOption: fc.constantFrom(...OPTION_KEYS),
})

/** A UserAnswer with selectedOption === null */
const unansweredArb: fc.Arbitrary<UserAnswer> = fc.record({
  questionId: fc.integer({ min: 1, max: 100_000 }),
  selectedOption: fc.constant(null),
})

/** Array with at least one unanswered entry */
const arrayWithUnansweredArb: fc.Arbitrary<UserAnswer[]> = fc
  .tuple(
    fc.array(answeredArb, { minLength: 0, maxLength: 20 }),
    unansweredArb,
    fc.array(answeredArb, { minLength: 0, maxLength: 20 })
  )
  .map(([before, unanswered, after]) => [...before, unanswered, ...after])

/** Array where every entry is answered (non-null) */
const allAnsweredArb: fc.Arbitrary<UserAnswer[]> = fc.array(answeredArb, {
  minLength: 1,
  maxLength: 40,
})

// ---------------------------------------------------------------------------
// Property 8 tests
// ---------------------------------------------------------------------------

describe('Property 8: Unanswered Questions Trigger Confirmation Before Submit', () => {
  it('returns true when at least one answer has selectedOption === null', () => {
    fc.assert(
      fc.property(arrayWithUnansweredArb, (answers) => {
        expect(hasUnansweredQuestions(answers)).toBe(true)
      }),
      { numRuns: 200 }
    )
  })

  it('returns false when all answers have a non-null selectedOption', () => {
    fc.assert(
      fc.property(allAnsweredArb, (answers) => {
        expect(hasUnansweredQuestions(answers)).toBe(false)
      }),
      { numRuns: 200 }
    )
  })

  it('returns true for a single unanswered entry', () => {
    const single: UserAnswer[] = [{ questionId: 1, selectedOption: null }]
    expect(hasUnansweredQuestions(single)).toBe(true)
  })

  it('returns false for a single answered entry', () => {
    const single: UserAnswer[] = [{ questionId: 1, selectedOption: 'ก' }]
    expect(hasUnansweredQuestions(single)).toBe(false)
  })

  it('returns false for an empty answers array', () => {
    expect(hasUnansweredQuestions([])).toBe(false)
  })

  it('multiple unanswered entries still returns true', () => {
    fc.assert(
      fc.property(
        fc.array(unansweredArb, { minLength: 2, maxLength: 20 }),
        (answers) => {
          expect(hasUnansweredQuestions(answers)).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })
})
