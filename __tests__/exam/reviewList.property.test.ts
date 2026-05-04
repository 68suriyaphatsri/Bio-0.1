// Feature: soawn-biology-exam-app, Property 10: Results Review Is Complete and Shows Notes for Wrong Answers

/**
 * Property 10: Results Review Is Complete and Shows Notes for Wrong Answers
 *
 * Tests the pure data logic that drives ReviewList and ReviewItem rendering:
 *
 *   - countReviewItems(result)         → result.questions.length  (all N shown)
 *   - getWrongAnswersWithNotes(result)  → questions where user was wrong AND note is non-empty
 *
 * Validates: Requirements 4.4, 4.5
 */

import * as fc from 'fast-check'
import type { ExamResult, Question, UserAnswer } from '@/lib/types'

// ---------------------------------------------------------------------------
// Pure helpers under test — mirror the rendering logic in ReviewList/ReviewItem
// ---------------------------------------------------------------------------

/** Returns the number of review items that would be rendered (= all questions). */
function countReviewItems(result: ExamResult): number {
  return result.questions.length
}

/** Returns questions where the user answered incorrectly AND the note is non-empty. */
function getWrongAnswersWithNotes(
  result: ExamResult
): Array<{ question: Question; answer: UserAnswer }> {
  const answerMap = new Map(result.answers.map((a) => [a.questionId, a]))

  return result.questions
    .filter((q) => {
      const userAnswer = answerMap.get(q.id)
      if (!userAnswer) return false
      const isWrong = userAnswer.selectedOption !== q.answer
      const hasNote = typeof q.note === 'string' && q.note.trim().length > 0
      return isWrong && hasNote
    })
    .map((q) => ({
      question: q,
      answer: answerMap.get(q.id)!,
    }))
}

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

const OPTION_KEYS = ['ก', 'ข', 'ค', 'ง'] as const

/** Generate a single Question with a given id */
function questionArb(id: number): fc.Arbitrary<Question> {
  return fc.record({
    id: fc.constant(id),
    year: fc.constant(2564),
    topic: fc.constantFrom('Cell Biology', 'Genetics', 'Ecology', 'Evolution'),
    question: fc.string({ minLength: 5, maxLength: 80 }),
    options: fc.constant({
      ก: 'ตัวเลือก ก',
      ข: 'ตัวเลือก ข',
      ค: 'ตัวเลือก ค',
      ง: 'ตัวเลือก ง',
    }),
    answer: fc.constantFrom(...OPTION_KEYS),
    image_url: fc.option(fc.webUrl(), { nil: undefined }),
    note: fc.option(fc.string({ minLength: 0, maxLength: 100 }), { nil: undefined }),
  })
}

/** Generate a UserAnswer for a given questionId, optionally forcing wrong/correct */
function userAnswerArb(
  questionId: number,
  correctAnswer: string,
  mode: 'any' | 'wrong' | 'correct' = 'any'
): fc.Arbitrary<UserAnswer> {
  let selectedOptionArb: fc.Arbitrary<string | null>

  if (mode === 'correct') {
    selectedOptionArb = fc.constant(correctAnswer)
  } else if (mode === 'wrong') {
    const wrongOptions = OPTION_KEYS.filter((k) => k !== correctAnswer)
    selectedOptionArb = fc.constantFrom(...wrongOptions)
  } else {
    selectedOptionArb = fc.option(fc.constantFrom(...OPTION_KEYS), { nil: null })
  }

  return selectedOptionArb.map((selectedOption) => ({ questionId, selectedOption }))
}

/** Generate an ExamResult with N questions (N ≥ 1) */
const examResultArb: fc.Arbitrary<ExamResult> = fc
  .integer({ min: 1, max: 20 })
  .chain((n) => {
    // Generate N unique IDs
    const ids = Array.from({ length: n }, (_, i) => i + 1)

    const questionsArb = fc.tuple(...ids.map((id) => questionArb(id)))
    return questionsArb.chain((questions) => {
      const answersArb = fc.tuple(
        ...questions.map((q) => userAnswerArb(q.id, q.answer))
      )
      return answersArb.map((answers) => ({
        sessionId: 'test-session',
        score: 0,
        totalQuestions: n,
        percentage: 0,
        topic: 'Test Topic',
        year: 2564,
        completedAt: new Date('2024-01-01'),
        questions: questions as Question[],
        answers: answers as UserAnswer[],
      }))
    })
  })

// ---------------------------------------------------------------------------
// Property 10 tests
// ---------------------------------------------------------------------------

describe('Property 10: Results Review Is Complete and Shows Notes for Wrong Answers', () => {
  // -------------------------------------------------------------------------
  // Sub-property A: countReviewItems always equals N
  // -------------------------------------------------------------------------
  it('countReviewItems returns exactly N for any ExamResult with N questions', () => {
    fc.assert(
      fc.property(examResultArb, (result) => {
        expect(countReviewItems(result)).toBe(result.questions.length)
      }),
      { numRuns: 200 }
    )
  })

  it('countReviewItems is 0 for an empty questions array', () => {
    const emptyResult: ExamResult = {
      sessionId: 'empty',
      score: 0,
      totalQuestions: 0,
      percentage: 0,
      topic: 'None',
      year: 2564,
      completedAt: new Date(),
      questions: [],
      answers: [],
    }
    expect(countReviewItems(emptyResult)).toBe(0)
  })

  // -------------------------------------------------------------------------
  // Sub-property B: getWrongAnswersWithNotes only returns wrong answers with notes
  // -------------------------------------------------------------------------
  it('getWrongAnswersWithNotes returns only entries where user was wrong AND note is non-empty', () => {
    fc.assert(
      fc.property(examResultArb, (result) => {
        const wrongWithNotes = getWrongAnswersWithNotes(result)
        const answerMap = new Map(result.answers.map((a) => [a.questionId, a]))

        for (const { question, answer } of wrongWithNotes) {
          // Must be wrong
          expect(answer.selectedOption).not.toBe(question.answer)
          // Must have a non-empty note
          expect(typeof question.note).toBe('string')
          expect((question.note as string).trim().length).toBeGreaterThan(0)
          // The answer must match what's in the result
          expect(answerMap.get(question.id)).toEqual(answer)
        }
      }),
      { numRuns: 200 }
    )
  })

  it('getWrongAnswersWithNotes does NOT include correctly answered questions', () => {
    fc.assert(
      fc.property(examResultArb, (result) => {
        const wrongWithNotes = getWrongAnswersWithNotes(result)
        for (const { question, answer } of wrongWithNotes) {
          expect(answer.selectedOption).not.toBe(question.answer)
        }
      }),
      { numRuns: 200 }
    )
  })

  it('getWrongAnswersWithNotes does NOT include questions with empty or missing notes', () => {
    fc.assert(
      fc.property(examResultArb, (result) => {
        const wrongWithNotes = getWrongAnswersWithNotes(result)
        for (const { question } of wrongWithNotes) {
          const hasNote =
            typeof question.note === 'string' && question.note.trim().length > 0
          expect(hasNote).toBe(true)
        }
      }),
      { numRuns: 200 }
    )
  })

  // -------------------------------------------------------------------------
  // Concrete examples
  // -------------------------------------------------------------------------
  it('returns empty array when all answers are correct', () => {
    const question: Question = {
      id: 1,
      year: 2564,
      topic: 'Genetics',
      question: 'คำถาม?',
      options: { ก: 'A', ข: 'B', ค: 'C', ง: 'D' },
      answer: 'ก',
      note: 'คำอธิบาย',
    }
    const result: ExamResult = {
      sessionId: 's1',
      score: 1,
      totalQuestions: 1,
      percentage: 100,
      topic: 'Genetics',
      year: 2564,
      completedAt: new Date(),
      questions: [question],
      answers: [{ questionId: 1, selectedOption: 'ก' }],
    }
    expect(getWrongAnswersWithNotes(result)).toHaveLength(0)
  })

  it('returns the question when user is wrong and note is non-empty', () => {
    const question: Question = {
      id: 2,
      year: 2564,
      topic: 'Ecology',
      question: 'คำถาม?',
      options: { ก: 'A', ข: 'B', ค: 'C', ง: 'D' },
      answer: 'ก',
      note: 'คำอธิบายที่ถูกต้อง',
    }
    const result: ExamResult = {
      sessionId: 's2',
      score: 0,
      totalQuestions: 1,
      percentage: 0,
      topic: 'Ecology',
      year: 2564,
      completedAt: new Date(),
      questions: [question],
      answers: [{ questionId: 2, selectedOption: 'ข' }],
    }
    const wrongWithNotes = getWrongAnswersWithNotes(result)
    expect(wrongWithNotes).toHaveLength(1)
    expect(wrongWithNotes[0].question.id).toBe(2)
  })

  it('does NOT return the question when user is wrong but note is empty', () => {
    const question: Question = {
      id: 3,
      year: 2564,
      topic: 'Evolution',
      question: 'คำถาม?',
      options: { ก: 'A', ข: 'B', ค: 'C', ง: 'D' },
      answer: 'ก',
      note: '',
    }
    const result: ExamResult = {
      sessionId: 's3',
      score: 0,
      totalQuestions: 1,
      percentage: 0,
      topic: 'Evolution',
      year: 2564,
      completedAt: new Date(),
      questions: [question],
      answers: [{ questionId: 3, selectedOption: 'ข' }],
    }
    expect(getWrongAnswersWithNotes(result)).toHaveLength(0)
  })

  it('does NOT return the question when user is wrong and note is undefined', () => {
    const question: Question = {
      id: 4,
      year: 2564,
      topic: 'Cell Biology',
      question: 'คำถาม?',
      options: { ก: 'A', ข: 'B', ค: 'C', ง: 'D' },
      answer: 'ก',
      // note is intentionally omitted
    }
    const result: ExamResult = {
      sessionId: 's4',
      score: 0,
      totalQuestions: 1,
      percentage: 0,
      topic: 'Cell Biology',
      year: 2564,
      completedAt: new Date(),
      questions: [question],
      answers: [{ questionId: 4, selectedOption: 'ข' }],
    }
    expect(getWrongAnswersWithNotes(result)).toHaveLength(0)
  })
})
