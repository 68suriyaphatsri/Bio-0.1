// lib/questions.ts
import questionsData from '@/public/data/bio2564.json'
import type { Question, ExamFilters } from './types'

const allQuestions: Question[] = questionsData as Question[]

export function getAllQuestions(): Question[] {
  return allQuestions
}

export function extractUniqueTopics(questions: Pick<Question, 'topic'>[]): string[] {
  return [...new Set(questions.map(q => q.topic))].sort()
}

export function getUniqueTopics(): string[] {
  return extractUniqueTopics(allQuestions)
}

export function getAvailableYears(): number[] {
  return [...new Set(allQuestions.map(q => q.year))].sort()
}

export function filterQuestionsByTopics(questions: Question[], filters: ExamFilters): Question[] {
  return questions.filter(q => {
    const yearMatch = q.year === filters.year
    const topicMatch = filters.topics.length === 0 || filters.topics.includes(q.topic)
    return yearMatch && topicMatch
  })
}

export function filterQuestions(filters: ExamFilters): Question[] {
  return filterQuestionsByTopics(allQuestions, filters)
}
