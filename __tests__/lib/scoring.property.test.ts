// Feature: soawn-biology-exam-app, Property 9: Score Calculation Correctly Counts Correct Answers

/**
 * Property 9: Score Calculation Correctly Counts Correct Answers
 * Validates: Requirements 4.1
 *
 * For any array of questions and a corresponding array of user answers,
 * calculateScore() SHALL return:
 *   1. `score` equal to the exact count of answers where selectedOption === question.answer
 *   2. `percentage` equal to Math.round((score / totalQuestions) * 100)
 *   3. When totalQuestions === 0, `percentage` is 0
 *   4. `score` is always between 0 and totalQuestions (inclusive)
 *   5. `sessionId` in result matches the input sessionId
 */

import * as fc from 'fast-check'
import { calculateScore } from '@/lib/scoring'
import type { Question, UserAnswer } from '@/lib/types'

// Valid Thai option keys used in the question bank
const OPTION_KEYS = ['ก', 'ข', 'ค', 'ง'] as const
type OptionKey = typeof OPTION_KEYS[number]

// Arbitrary for a single option key
const optionKeyArb = fc.constantFrom(...OPTION_KEYS)

// Arbitrary for a minimal Question with a known answer
const questionArb = fc.record({
  id: fc.integer({ min: 1, max: 100_000 }),
  year: fc.constant(2564),
  topic: fc.string({ minLength: 1, maxLength: 30 }),
  question: fc.string({ minLength: 1, maxLength: 100 }),
  options: fc.constant({ ก: 'A', ข: 'B', ค: 'C', ง: 'D' }),
  answer: optionKeyArb,
})

// Build a pair of (questions[], answers[]) where we know exactly how many are correct
const questionsWithAnswersArb = fc
  .array(questionArb, { minLength: 0, maxLength: 50 })
  .chain((questions) => {
    // For each question, independently decide: correct answer, wrong answer, or null (unanswered)
    const answerChoices = questions.map((q) =>
      fc.oneof(
        // Correct: use the question's own answer
        fc.constant(q.answer as string | null),
        // Wrong: pick a different option key
        optionKeyArb.filter((k) => k !== q.answer) as fc.Arbitrary<string | null>,
        // Unanswered
        fc.constant(null as string | null),
      )
    )

    return fc.tuple(...(answerChoices.length > 0 ? answerChoices : [fc.constant(null as string | null)])).map(
      (selectedOptions) => {
        // fc.tuple with 0 elements returns [] but TypeScript types it oddly; guard it
        const opts: (string | null)[] = questions.length === 0 ? [] : (selectedOptions as (string | null)[])
        const answers: UserAnswer[] = questions.map((q, i) => ({
          questionId: q.id,
          selectedOption: opts[i] ?? null,
        }))
        const expectedCorrect = questions.filter(
          (q, i) => opts[i] === q.answer
        ).length
        return { questions, answers, expectedCorrect }
      }
    )
  })

// Arbitrary for a UUID-like sessionId
const sessionIdArb = fc.uuid()

// Filters object (topics/year don't affect score calculation)
const filtersArb = fc.record({
  topics: fc.array(fc.string({ minLength: 1 }), { maxLength: 5 }),
  year: fc.constant(2564),
})

describe('Property 9: Score Calculation Correctly Counts Correct Answers', () => {
  it('score equals the exact count of matching answers', () => {
    fc.assert(
      fc.property(
        questionsWithAnswersArb,
        sessionIdArb,
        filtersArb,
        ({ questions, answers, expectedCorrect }, sessionId, filters) => {
          const result = calculateScore(questions, answers, sessionId, filters)
          expect(result.score).toBe(expectedCorrect)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('percentage equals Math.round((score / totalQuestions) * 100) for non-empty question sets', () => {
    fc.assert(
      fc.property(
        questionsWithAnswersArb.filter(({ questions }) => questions.length > 0),
        sessionIdArb,
        filtersArb,
        ({ questions, answers }, sessionId, filters) => {
          const result = calculateScore(questions, answers, sessionId, filters)
          const expectedPercentage = Math.round((result.score / result.totalQuestions) * 100)
          expect(result.percentage).toBe(expectedPercentage)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('percentage is 0 when totalQuestions is 0', () => {
    fc.assert(
      fc.property(sessionIdArb, filtersArb, (sessionId, filters) => {
        const result = calculateScore([], [], sessionId, filters)
        expect(result.totalQuestions).toBe(0)
        expect(result.percentage).toBe(0)
      }),
      { numRuns: 50 }
    )
  })

  it('score is always between 0 and totalQuestions (inclusive)', () => {
    fc.assert(
      fc.property(
        questionsWithAnswersArb,
        sessionIdArb,
        filtersArb,
        ({ questions, answers }, sessionId, filters) => {
          const result = calculateScore(questions, answers, sessionId, filters)
          expect(result.score).toBeGreaterThanOrEqual(0)
          expect(result.score).toBeLessThanOrEqual(result.totalQuestions)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('sessionId in result matches the input sessionId', () => {
    fc.assert(
      fc.property(
        questionsWithAnswersArb,
        sessionIdArb,
        filtersArb,
        ({ questions, answers }, sessionId, filters) => {
          const result = calculateScore(questions, answers, sessionId, filters)
          expect(result.sessionId).toBe(sessionId)
        }
      ),
      { numRuns: 100 }
    )
  })
})
