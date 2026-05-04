// Feature: soawn-biology-exam-app, Property 4: Topic Filter Returns Only Matching Questions

/**
 * Property 4: Topic Filter Returns Only Matching Questions
 * Validates: Requirements 2.3
 *
 * For any array of Question-like objects and any ExamFilters:
 *   1. When filters.topics is non-empty, every returned question's topic must be in filters.topics
 *   2. When filters.topics is empty, all questions matching the year are returned
 *   3. No question with a non-matching topic appears in the result
 */

import * as fc from 'fast-check'
import { filterQuestionsByTopics } from '@/lib/questions'
import type { Question, ExamFilters } from '@/lib/types'

// Minimal Question shape sufficient for filter tests
type FilterQuestion = Pick<Question, 'id' | 'year' | 'topic' | 'question' | 'options' | 'answer'>

/** Arbitrary for a single question with a topic drawn from a fixed pool */
const questionArb = (topics: string[], year: number): fc.Arbitrary<FilterQuestion> =>
  fc.record({
    id: fc.nat(),
    year: fc.constant(year),
    topic: fc.constantFrom(...topics),
    question: fc.string(),
    options: fc.constant({ ก: 'a', ข: 'b', ค: 'c', ง: 'd' }),
    answer: fc.constantFrom('ก', 'ข', 'ค', 'ง'),
  })

describe('Property 4: Topic Filter Returns Only Matching Questions', () => {
  /**
   * Property 4.1 — When topics filter is non-empty, every returned question's topic
   * must be in the selected topics set.
   * Validates: Requirements 2.3
   */
  it('when topics is non-empty, every returned question has a matching topic', () => {
    fc.assert(
      fc.property(
        // Generate a pool of 1–6 distinct topic names
        fc.array(fc.string({ minLength: 1, maxLength: 20 }), { minLength: 1, maxLength: 6 })
          .map(arr => [...new Set(arr)])
          .filter(arr => arr.length >= 1),
        fc.integer({ min: 2560, max: 2570 }),
        (topicPool, year) => {
          // Build an arbitrary question array from that pool
          const questions = fc.sample(
            fc.array(questionArb(topicPool, year), { minLength: 0, maxLength: 20 }),
            1
          )[0]

          // Pick a non-empty subset of topics as the filter
          const selectedTopics = topicPool.slice(0, Math.max(1, Math.ceil(topicPool.length / 2)))
          const filters: ExamFilters = { topics: selectedTopics, year }

          const result = filterQuestionsByTopics(questions as Question[], filters)

          // Every returned question's topic must be in the selected set
          const selectedSet = new Set(selectedTopics)
          for (const q of result) {
            expect(selectedSet.has(q.topic)).toBe(true)
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 4.2 — When topics filter is empty, all questions matching the year are returned.
   * Validates: Requirements 2.3, 2.6
   */
  it('when topics is empty, all questions matching the year are returned', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 20 }), { minLength: 1, maxLength: 6 })
          .map(arr => [...new Set(arr)])
          .filter(arr => arr.length >= 1),
        fc.integer({ min: 2560, max: 2570 }),
        (topicPool, year) => {
          const questions = fc.sample(
            fc.array(questionArb(topicPool, year), { minLength: 0, maxLength: 20 }),
            1
          )[0]

          const filters: ExamFilters = { topics: [], year }
          const result = filterQuestionsByTopics(questions as Question[], filters)

          // All questions have the same year (by construction), so all should be returned
          expect(result.length).toBe(questions.length)
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 4.3 — No question with a non-matching topic appears in the result.
   * Validates: Requirements 2.3
   */
  it('no question with a non-matching topic appears in the result', () => {
    fc.assert(
      fc.property(
        // Generate two disjoint topic pools: "selected" and "excluded"
        fc.uniqueArray(fc.string({ minLength: 1, maxLength: 15 }), { minLength: 2, maxLength: 8 }),
        fc.integer({ min: 2560, max: 2570 }),
        (allTopics, year) => {
          if (allTopics.length < 2) return // need at least 2 topics to split

          const mid = Math.floor(allTopics.length / 2)
          const selectedTopics = allTopics.slice(0, mid)
          const excludedTopics = allTopics.slice(mid)

          if (selectedTopics.length === 0 || excludedTopics.length === 0) return

          // Build questions: some from selected topics, some from excluded topics
          const selectedQs = fc.sample(
            fc.array(questionArb(selectedTopics, year), { minLength: 0, maxLength: 10 }),
            1
          )[0]
          const excludedQs = fc.sample(
            fc.array(questionArb(excludedTopics, year), { minLength: 0, maxLength: 10 }),
            1
          )[0]

          const allQuestions = [...selectedQs, ...excludedQs] as Question[]
          const filters: ExamFilters = { topics: selectedTopics, year }

          const result = filterQuestionsByTopics(allQuestions, filters)

          // No excluded-topic question should appear in the result
          const excludedSet = new Set(excludedTopics)
          for (const q of result) {
            expect(excludedSet.has(q.topic)).toBe(false)
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 4.4 — Year filter is always applied: questions with a different year
   * are never returned regardless of topic selection.
   * Validates: Requirements 2.3, 2.4
   */
  it('questions with a non-matching year are never returned', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 20 }), { minLength: 1, maxLength: 4 })
          .map(arr => [...new Set(arr)])
          .filter(arr => arr.length >= 1),
        fc.integer({ min: 2560, max: 2565 }),
        (topicPool, year) => {
          const wrongYear = year + 1 // guaranteed different

          // Build questions all with the wrong year
          const wrongYearQs = fc.sample(
            fc.array(questionArb(topicPool, wrongYear), { minLength: 1, maxLength: 10 }),
            1
          )[0] as Question[]

          const filters: ExamFilters = { topics: [], year } // empty topics = all topics
          const result = filterQuestionsByTopics(wrongYearQs, filters)

          expect(result.length).toBe(0)
        }
      ),
      { numRuns: 100 }
    )
  })

  // --- Edge case examples ---

  it('empty question array always returns empty result', () => {
    const filters: ExamFilters = { topics: ['Cell Biology'], year: 2564 }
    expect(filterQuestionsByTopics([], filters)).toEqual([])
  })

  it('single matching question is returned', () => {
    const q: Question = {
      id: 1,
      year: 2564,
      topic: 'Genetics',
      question: 'What is DNA?',
      options: { ก: 'a', ข: 'b', ค: 'c', ง: 'd' },
      answer: 'ก',
    }
    const filters: ExamFilters = { topics: ['Genetics'], year: 2564 }
    expect(filterQuestionsByTopics([q], filters)).toEqual([q])
  })

  it('single non-matching topic question is excluded', () => {
    const q: Question = {
      id: 1,
      year: 2564,
      topic: 'Ecology',
      question: 'What is an ecosystem?',
      options: { ก: 'a', ข: 'b', ค: 'c', ง: 'd' },
      answer: 'ข',
    }
    const filters: ExamFilters = { topics: ['Genetics'], year: 2564 }
    expect(filterQuestionsByTopics([q], filters)).toEqual([])
  })
})
