// Feature: soawn-biology-exam-app, Property 11: Dashboard Statistics Are Mathematically Correct

/**
 * Property 11: Dashboard Statistics Are Mathematically Correct
 * Validates: Requirements 5.3, 5.4, 5.6
 *
 * For any non-empty array of test results, computeDashboardStats() SHALL return:
 *   1. `totalAttempts` equal to the array length
 *   2. `averageScore` equal to the mean of all score percentages (rounded)
 *   3. `highestScore` equal to the maximum score percentage
 *   4. `latestScore` equal to the score percentage of the result with the most recent `completed_at`
 *   5. `topicBreakdown` containing exactly one entry per unique topic
 *   6. `recentResults` length ≤ 10 and sorted by recency (most recent first)
 */

import * as fc from 'fast-check'
import { computeDashboardStats } from '@/lib/dashboard'
import type { TestResult } from '@/lib/types'

// Helper to compute score percentage (matches implementation)
function scorePercentage(result: TestResult): number {
  if (result.total_questions === 0) return 0
  return Math.round((result.score / result.total_questions) * 100)
}

// Arbitrary for a single TestResult
const testResultArb = fc.record({
  id: fc.uuid(),
  user_id: fc.uuid(),
  score: fc.integer({ min: 0, max: 100 }),
  total_questions: fc.integer({ min: 1, max: 100 }),
  topic: fc.option(fc.string({ minLength: 1, maxLength: 30 }), { nil: null }),
  year: fc.option(fc.integer({ min: 2500, max: 2600 }), { nil: null }),
  completed_at: fc.date().map((d) => d.toISOString()),
}).filter((result) => result.score <= result.total_questions) // Ensure score ≤ total_questions

// Arbitrary for a non-empty array of TestResults
const nonEmptyTestResultsArb = fc.array(testResultArb, { minLength: 1, maxLength: 50 })

describe('Property 11: Dashboard Statistics Are Mathematically Correct', () => {
  it('totalAttempts equals the array length', () => {
    fc.assert(
      fc.property(nonEmptyTestResultsArb, (results) => {
        const stats = computeDashboardStats(results)
        expect(stats.totalAttempts).toBe(results.length)
      }),
      { numRuns: 100 }
    )
  })

  it('averageScore equals the mean of all score percentages (rounded)', () => {
    fc.assert(
      fc.property(nonEmptyTestResultsArb, (results) => {
        const stats = computeDashboardStats(results)
        const percentages = results.map(scorePercentage)
        const expectedAverage = Math.round(
          percentages.reduce((sum, p) => sum + p, 0) / results.length
        )
        expect(stats.averageScore).toBe(expectedAverage)
      }),
      { numRuns: 100 }
    )
  })

  it('highestScore equals the maximum score percentage', () => {
    fc.assert(
      fc.property(nonEmptyTestResultsArb, (results) => {
        const stats = computeDashboardStats(results)
        const percentages = results.map(scorePercentage)
        const expectedHighest = Math.max(...percentages)
        expect(stats.highestScore).toBe(expectedHighest)
      }),
      { numRuns: 100 }
    )
  })

  it('latestScore equals the score percentage of the result with the most recent completed_at', () => {
    fc.assert(
      fc.property(nonEmptyTestResultsArb, (results) => {
        const stats = computeDashboardStats(results)
        const latestResult = results.reduce((latest, current) =>
          current.completed_at > latest.completed_at ? current : latest
        )
        const expectedLatestScore = scorePercentage(latestResult)
        expect(stats.latestScore).toBe(expectedLatestScore)
      }),
      { numRuns: 100 }
    )
  })

  it('topicBreakdown contains exactly one entry per unique topic', () => {
    fc.assert(
      fc.property(nonEmptyTestResultsArb, (results) => {
        const stats = computeDashboardStats(results)
        
        // Extract unique topics from results (treating null as "Unknown")
        const uniqueTopics = new Set(
          results.map((r) => r.topic ?? 'Unknown')
        )
        
        // topicBreakdown should have exactly one entry per unique topic
        expect(stats.topicBreakdown.length).toBe(uniqueTopics.size)
        
        // Each topic in breakdown should be unique
        const breakdownTopics = stats.topicBreakdown.map((t) => t.topic)
        const uniqueBreakdownTopics = new Set(breakdownTopics)
        expect(uniqueBreakdownTopics.size).toBe(breakdownTopics.length)
        
        // Every topic in breakdown should exist in the original results
        breakdownTopics.forEach((topic) => {
          expect(uniqueTopics.has(topic)).toBe(true)
        })
      }),
      { numRuns: 100 }
    )
  })

  it('recentResults length is at most 10', () => {
    fc.assert(
      fc.property(nonEmptyTestResultsArb, (results) => {
        const stats = computeDashboardStats(results)
        expect(stats.recentResults.length).toBeLessThanOrEqual(10)
      }),
      { numRuns: 100 }
    )
  })

  it('recentResults is sorted by recency (most recent first)', () => {
    fc.assert(
      fc.property(nonEmptyTestResultsArb, (results) => {
        const stats = computeDashboardStats(results)
        
        // Check that each result is more recent than or equal to the next
        for (let i = 0; i < stats.recentResults.length - 1; i++) {
          const current = stats.recentResults[i].completed_at
          const next = stats.recentResults[i + 1].completed_at
          expect(current >= next).toBe(true)
        }
      }),
      { numRuns: 100 }
    )
  })

  it('recentResults contains the most recent results when there are more than 10', () => {
    fc.assert(
      fc.property(
        fc.array(testResultArb, { minLength: 11, maxLength: 50 }),
        (results) => {
          const stats = computeDashboardStats(results)
          
          // Sort all results by recency
          const sortedResults = [...results].sort((a, b) =>
            b.completed_at > a.completed_at ? 1 : b.completed_at < a.completed_at ? -1 : 0
          )
          
          // recentResults should match the first 10 from sorted list
          expect(stats.recentResults.length).toBe(10)
          
          // Check that the IDs match (order matters)
          const recentIds = stats.recentResults.map((r) => r.id)
          const expectedIds = sortedResults.slice(0, 10).map((r) => r.id)
          expect(recentIds).toEqual(expectedIds)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('handles empty array by returning zeroed stats', () => {
    const stats = computeDashboardStats([])
    expect(stats.totalAttempts).toBe(0)
    expect(stats.averageScore).toBe(0)
    expect(stats.highestScore).toBe(0)
    expect(stats.latestScore).toBe(0)
    expect(stats.recentResults).toEqual([])
    expect(stats.topicBreakdown).toEqual([])
  })

  it('topicBreakdown averageScore is correctly computed per topic', () => {
    fc.assert(
      fc.property(nonEmptyTestResultsArb, (results) => {
        const stats = computeDashboardStats(results)
        
        // For each topic in breakdown, verify its averageScore
        stats.topicBreakdown.forEach((topicStat) => {
          // Find all results for this topic
          const topicResults = results.filter(
            (r) => (r.topic ?? 'Unknown') === topicStat.topic
          )
          
          // Compute expected average
          const percentages = topicResults.map(scorePercentage)
          const expectedAverage = Math.round(
            percentages.reduce((sum, p) => sum + p, 0) / topicResults.length
          )
          
          expect(topicStat.averageScore).toBe(expectedAverage)
          expect(topicStat.attempts).toBe(topicResults.length)
        })
      }),
      { numRuns: 100 }
    )
  })
})
