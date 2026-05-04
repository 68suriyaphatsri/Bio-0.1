// lib/scoring.ts
import type { Question, UserAnswer, ExamResult } from './types'

export function calculateScore(
  questions: Question[],
  answers: UserAnswer[],
  sessionId: string,
  filters: { topics: string[]; year: number }
): ExamResult {
  const answerMap = new Map(answers.map(a => [a.questionId, a.selectedOption]))

  let correct = 0
  for (const q of questions) {
    if (answerMap.get(q.id) === q.answer) correct++
  }

  const topic =
    filters.topics.length === 0 ? 'All Topics' : filters.topics.join(', ')

  return {
    sessionId,
    score: correct,
    totalQuestions: questions.length,
    percentage:
      questions.length > 0
        ? Math.round((correct / questions.length) * 100)
        : 0,
    topic,
    year: filters.year,
    completedAt: new Date(),
    answers,
    questions,
  }
}
