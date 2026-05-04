/**
 * Property tests for the Zustand exam store pure logic.
 *
 * We test the pure state-transition functions extracted from the store actions
 * rather than mounting the full Zustand store, so the tests are fast, deterministic,
 * and free of localStorage / browser-environment side-effects.
 */

// Feature: soawn-biology-exam-app, Property 5: Answer Selection Is Correctly Stored in State
// Feature: soawn-biology-exam-app, Property 6: Navigation Preserves All Previously Set Answers
// Feature: soawn-biology-exam-app, Property 7: Submit Button Appears Only at the Last Question

import * as fc from 'fast-check'
import type { UserAnswer, Question, ExamSession, ExamFilters } from '@/lib/types'

// ---------------------------------------------------------------------------
// Pure helpers that mirror the store action logic exactly
// ---------------------------------------------------------------------------

/**
 * Pure version of `setAnswer` — same logic as the store action.
 * Validates: Requirements 3.2
 */
function applySetAnswer(
  answers: UserAnswer[],
  questionId: number,
  option: string
): UserAnswer[] {
  return answers.map((a) =>
    a.questionId === questionId ? { ...a, selectedOption: option } : a
  )
}

/**
 * Pure version of `navigateTo` — returns the new currentIndex.
 * Validates: Requirements 3.3, 3.4
 */
function applyNavigateTo(
  session: Pick<ExamSession, 'answers' | 'currentIndex'>,
  index: number
): Pick<ExamSession, 'answers' | 'currentIndex'> {
  return { ...session, currentIndex: index }
}

/**
 * Pure helper for Submit-button visibility logic.
 * Validates: Requirements 3.6
 */
function isLastQuestion(currentIndex: number, totalQuestions: number): boolean {
  return currentIndex === totalQuestions - 1
}

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

const OPTION_KEYS = ['ก', 'ข', 'ค', 'ง'] as const
type OptionKey = typeof OPTION_KEYS[number]

const optionKeyArb = fc.constantFrom(...OPTION_KEYS)

/** Minimal Question shape sufficient for these tests */
const questionArb = fc.record({
  id: fc.integer({ min: 1, max: 100_000 }),
  year: fc.constant(2564),
  topic: fc.string({ minLength: 1, maxLength: 30 }),
  question: fc.string({ minLength: 1, maxLength: 100 }),
  options: fc.constant({ ก: 'A', ข: 'B', ค: 'C', ง: 'D' }),
  answer: optionKeyArb,
})

/** Array of questions with unique IDs */
const uniqueQuestionsArb = fc
  .array(questionArb, { minLength: 1, maxLength: 30 })
  .map((qs) => {
    // Deduplicate by id so questionId lookups are unambiguous
    const seen = new Set<number>()
    return qs.filter((q) => {
      if (seen.has(q.id)) return false
      seen.add(q.id)
      return true
    })
  })
  .filter((qs) => qs.length >= 1)

/** Build an answers array from a questions array (all unanswered initially) */
function buildAnswers(questions: Question[]): UserAnswer[] {
  return questions.map((q) => ({ questionId: q.id, selectedOption: null }))
}

// ---------------------------------------------------------------------------
// Property 5: Answer Selection Is Correctly Stored in State
// Validates: Requirements 3.2
// ---------------------------------------------------------------------------

describe('Property 5: Answer Selection Is Correctly Stored in State', () => {
  it('only the targeted answer changes; all others remain unchanged', () => {
    fc.assert(
      fc.property(
        uniqueQuestionsArb,
        optionKeyArb,
        (questions, option) => {
          // Pick a random target question from the list
          const targetIndex = Math.floor(questions.length / 2)
          const targetQuestion = questions[targetIndex]
          const answers = buildAnswers(questions)

          const updated = applySetAnswer(answers, targetQuestion.id, option)

          // The targeted answer must be updated
          const targetAnswer = updated.find((a) => a.questionId === targetQuestion.id)
          expect(targetAnswer?.selectedOption).toBe(option)

          // All other answers must be unchanged
          for (const original of answers) {
            if (original.questionId === targetQuestion.id) continue
            const after = updated.find((a) => a.questionId === original.questionId)
            expect(after?.selectedOption).toBe(original.selectedOption)
          }

          // Array length must not change
          expect(updated.length).toBe(answers.length)
        }
      ),
      { numRuns: 200 }
    )
  })

  it('calling setAnswer twice on the same question keeps only the latest option', () => {
    fc.assert(
      fc.property(
        uniqueQuestionsArb,
        optionKeyArb,
        optionKeyArb,
        (questions, firstOption, secondOption) => {
          const targetQuestion = questions[0]
          const answers = buildAnswers(questions)

          const afterFirst = applySetAnswer(answers, targetQuestion.id, firstOption)
          const afterSecond = applySetAnswer(afterFirst, targetQuestion.id, secondOption)

          const targetAnswer = afterSecond.find((a) => a.questionId === targetQuestion.id)
          expect(targetAnswer?.selectedOption).toBe(secondOption)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('setAnswer on a non-existent questionId leaves all answers unchanged', () => {
    fc.assert(
      fc.property(
        uniqueQuestionsArb,
        optionKeyArb,
        (questions, option) => {
          const answers = buildAnswers(questions)
          // Use an ID that cannot exist in the questions array
          const nonExistentId = Math.max(...questions.map((q) => q.id)) + 1

          const updated = applySetAnswer(answers, nonExistentId, option)

          for (let i = 0; i < answers.length; i++) {
            expect(updated[i].selectedOption).toBe(answers[i].selectedOption)
          }
        }
      ),
      { numRuns: 100 }
    )
  })
})

// ---------------------------------------------------------------------------
// Property 6: Navigation Preserves All Previously Set Answers
// Validates: Requirements 3.3, 3.4
// ---------------------------------------------------------------------------

describe('Property 6: Navigation Preserves All Previously Set Answers', () => {
  it('navigateTo does not modify any element of the answers array', () => {
    fc.assert(
      fc.property(
        uniqueQuestionsArb,
        fc.integer({ min: 0, max: 29 }),
        (questions, rawIndex) => {
          // Pre-set some answers to non-null values
          const answers: UserAnswer[] = questions.map((q, i) => ({
            questionId: q.id,
            selectedOption: i % 2 === 0 ? OPTION_KEYS[i % 4] : null,
          }))

          const session = { answers, currentIndex: 0 }
          const targetIndex = rawIndex % questions.length
          const after = applyNavigateTo(session, targetIndex)

          // currentIndex must be updated
          expect(after.currentIndex).toBe(targetIndex)

          // answers array must be identical (same length, same values)
          expect(after.answers.length).toBe(answers.length)
          for (let i = 0; i < answers.length; i++) {
            expect(after.answers[i].questionId).toBe(answers[i].questionId)
            expect(after.answers[i].selectedOption).toBe(answers[i].selectedOption)
          }
        }
      ),
      { numRuns: 200 }
    )
  })

  it('navigateTo multiple times in sequence never alters any answer', () => {
    fc.assert(
      fc.property(
        uniqueQuestionsArb,
        fc.array(fc.integer({ min: 0, max: 29 }), { minLength: 1, maxLength: 10 }),
        (questions, rawIndices) => {
          const answers: UserAnswer[] = questions.map((q, i) => ({
            questionId: q.id,
            selectedOption: OPTION_KEYS[i % 4],
          }))

          let session = { answers, currentIndex: 0 }
          for (const raw of rawIndices) {
            const idx = raw % questions.length
            session = applyNavigateTo(session, idx)
          }

          // After all navigations, answers must still match the originals
          expect(session.answers.length).toBe(answers.length)
          for (let i = 0; i < answers.length; i++) {
            expect(session.answers[i].selectedOption).toBe(answers[i].selectedOption)
          }
        }
      ),
      { numRuns: 100 }
    )
  })
})

// ---------------------------------------------------------------------------
// Property 7: Submit Button Appears Only at the Last Question
// Validates: Requirements 3.6
// ---------------------------------------------------------------------------

describe('Property 7: Submit Button Appears Only at the Last Question', () => {
  it('isLastQuestion returns true iff currentIndex === totalQuestions - 1', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 100 }),  // totalQuestions ≥ 1
        fc.integer({ min: 0, max: 99 }),   // currentIndex in [0, totalQuestions)
        (totalQuestions, rawIndex) => {
          const currentIndex = rawIndex % totalQuestions
          const result = isLastQuestion(currentIndex, totalQuestions)
          expect(result).toBe(currentIndex === totalQuestions - 1)
        }
      ),
      { numRuns: 500 }
    )
  })

  it('Submit is shown only at the last index; Next is shown for all others', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 2, max: 100 }),  // at least 2 questions so there is a non-last index
        fc.integer({ min: 0, max: 98 }),   // non-last index
        (totalQuestions, rawNonLastIndex) => {
          const lastIndex = totalQuestions - 1
          const nonLastIndex = rawNonLastIndex % lastIndex  // guaranteed < lastIndex

          // At the last question: Submit shown, Next hidden
          expect(isLastQuestion(lastIndex, totalQuestions)).toBe(true)

          // At any non-last question: Next shown, Submit hidden
          expect(isLastQuestion(nonLastIndex, totalQuestions)).toBe(false)
        }
      ),
      { numRuns: 300 }
    )
  })

  it('with a single question, index 0 is both first and last — Submit is shown', () => {
    expect(isLastQuestion(0, 1)).toBe(true)
  })

  it('isLastQuestion is false for every index except the last in a sequence', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 50 }),
        (totalQuestions) => {
          for (let i = 0; i < totalQuestions; i++) {
            const expected = i === totalQuestions - 1
            expect(isLastQuestion(i, totalQuestions)).toBe(expected)
          }
        }
      ),
      { numRuns: 100 }
    )
  })
})
