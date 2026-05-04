// lib/dashboard.ts

import type { TestResult, DashboardStats, TopicStat } from './types';

/**
 * Compute percentage score for a single TestResult.
 * Returns 0 if total_questions is 0 to avoid division by zero.
 */
function scorePercentage(result: TestResult): number {
  if (result.total_questions === 0) return 0;
  return Math.round((result.score / result.total_questions) * 100);
}

/**
 * Compute dashboard statistics from an array of TestResults.
 * Returns zeroed stats with empty arrays when given an empty array.
 */
export function computeDashboardStats(results: TestResult[]): DashboardStats {
  if (results.length === 0) {
    return {
      totalAttempts: 0,
      averageScore: 0,
      highestScore: 0,
      latestScore: 0,
      recentResults: [],
      topicBreakdown: [],
    };
  }

  const totalAttempts = results.length;

  // Compute percentage for each result
  const percentages = results.map(scorePercentage);

  // averageScore: mean of all score percentages, rounded to nearest integer
  const averageScore = Math.round(
    percentages.reduce((sum, p) => sum + p, 0) / totalAttempts
  );

  // highestScore: max score percentage
  const highestScore = Math.max(...percentages);

  // latestScore: score percentage of the result with the most recent completed_at
  const latestResult = results.reduce((latest, current) =>
    current.completed_at > latest.completed_at ? current : latest
  );
  const latestScore = scorePercentage(latestResult);

  // recentResults: last 10 results sorted by completed_at descending (most recent first)
  const recentResults = [...results]
    .sort((a, b) => (b.completed_at > a.completed_at ? 1 : b.completed_at < a.completed_at ? -1 : 0))
    .slice(0, 10);

  // topicBreakdown: one entry per unique topic
  const topicMap = new Map<string, { totalPct: number; attempts: number }>();
  results.forEach((result, index) => {
    const topic = result.topic ?? 'Unknown';
    const existing = topicMap.get(topic);
    if (existing) {
      existing.totalPct += percentages[index];
      existing.attempts += 1;
    } else {
      topicMap.set(topic, { totalPct: percentages[index], attempts: 1 });
    }
  });

  const topicBreakdown: TopicStat[] = Array.from(topicMap.entries()).map(
    ([topic, { totalPct, attempts }]) => ({
      topic,
      attempts,
      averageScore: Math.round(totalPct / attempts),
    })
  );

  return {
    totalAttempts,
    averageScore,
    highestScore,
    latestScore,
    recentResults,
    topicBreakdown,
  };
}
