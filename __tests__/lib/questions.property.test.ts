// Feature: soawn-biology-exam-app, Property 3: Topic Extraction Produces Exactly the Unique Topics

/**
 * Property 3: Topic Extraction Produces Exactly the Unique Topics
 * Validates: Requirements 2.2
 *
 * For any array of questions, extractUniqueTopics() SHALL return a list where:
 *   1. Every topic from the input appears exactly once in the output
 *   2. No topic appears in the output that isn't in the input
 *   3. The output is sorted
 */

import * as fc from 'fast-check'
import { extractUniqueTopics } from '@/lib/questions'

// Partial Question type sufficient for topic extraction tests
type TopicQuestion = { topic: string }

describe('Property 3: Topic Extraction Produces Exactly the Unique Topics', () => {
  it('every input topic appears exactly once in the output', () => {
    fc.assert(
      fc.property(
        fc.array(fc.record({ topic: fc.string({ minLength: 1 }) })),
        (questions: TopicQuestion[]) => {
          const result = extractUniqueTopics(questions)
          const inputTopics = new Set(questions.map(q => q.topic))

          // Every topic from input appears in output
          for (const topic of inputTopics) {
            expect(result).toContain(topic)
          }

          // Each topic appears exactly once (no duplicates)
          const resultSet = new Set(result)
          expect(result.length).toBe(resultSet.size)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('no extra topics appear in the output that are not in the input', () => {
    fc.assert(
      fc.property(
        fc.array(fc.record({ topic: fc.string({ minLength: 1 }) })),
        (questions: TopicQuestion[]) => {
          const result = extractUniqueTopics(questions)
          const inputTopics = new Set(questions.map(q => q.topic))

          // No output topic is absent from the input
          for (const topic of result) {
            expect(inputTopics.has(topic)).toBe(true)
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  it('the output is sorted in ascending order', () => {
    fc.assert(
      fc.property(
        fc.array(fc.record({ topic: fc.string({ minLength: 1 }) })),
        (questions: TopicQuestion[]) => {
          const result = extractUniqueTopics(questions)

          // The implementation uses Array.sort() which sorts by UTF-16 code units
          // (same as String comparison with < / >), so we verify using the same ordering
          for (let i = 1; i < result.length; i++) {
            expect(result[i - 1] <= result[i]).toBe(true)
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  it('empty input produces empty output', () => {
    expect(extractUniqueTopics([])).toEqual([])
  })

  it('single question produces a single-element output with that topic', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        (topic: string) => {
          const result = extractUniqueTopics([{ topic }])
          expect(result).toEqual([topic])
        }
      ),
      { numRuns: 100 }
    )
  })

  it('duplicate topics in input produce a single entry in output', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        fc.integer({ min: 2, max: 10 }),
        (topic: string, count: number) => {
          const questions = Array.from({ length: count }, () => ({ topic }))
          const result = extractUniqueTopics(questions)
          expect(result).toEqual([topic])
        }
      ),
      { numRuns: 100 }
    )
  })
})
