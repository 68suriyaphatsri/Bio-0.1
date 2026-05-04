'use client'

// Requirements: 4.4

import type { ExamResult } from '@/lib/types'
import { ReviewItem } from '@/components/exam/ReviewItem'

interface ReviewListProps {
  result: ExamResult
}

export function ReviewList({ result }: ReviewListProps) {
  const { questions, answers } = result

  // Build a lookup map for O(1) answer access by questionId
  const answerMap = new Map(answers.map((a) => [a.questionId, a]))

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">เฉลยและทบทวน</h2>
      {questions.map((question, index) => {
        const userAnswer = answerMap.get(question.id) ?? {
          questionId: question.id,
          selectedOption: null,
        }
        return (
          <ReviewItem
            key={question.id}
            question={question}
            userAnswer={userAnswer}
            questionNumber={index + 1}
          />
        )
      })}
    </div>
  )
}
