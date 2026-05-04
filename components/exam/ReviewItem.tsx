'use client'

// Requirements: 4.4, 4.5

import type { Question, UserAnswer } from '@/lib/types'
import { Card } from '@/components/ui/Card'
import { CheckCircle, XCircle } from 'lucide-react'

interface ReviewItemProps {
  question: Question
  userAnswer: UserAnswer
  questionNumber: number
}

export function ReviewItem({ question, userAnswer, questionNumber }: ReviewItemProps) {
  const { selectedOption } = userAnswer
  const isCorrect = selectedOption === question.answer
  const isWrong = selectedOption !== null && !isCorrect
  const showNote = !isCorrect && question.note && question.note.trim().length > 0

  return (
    <Card className="space-y-4">
      {/* Question header */}
      <div className="flex items-start gap-3">
        <span className="shrink-0 rounded-full bg-gray-100 px-2.5 py-0.5 text-sm font-medium text-gray-600">
          ข้อ {questionNumber}
        </span>
        <div className="flex-1">
          {isCorrect ? (
            <CheckCircle className="float-right h-5 w-5 text-emerald-500" aria-label="ถูก" />
          ) : (
            <XCircle className="float-right h-5 w-5 text-red-500" aria-label="ผิด" />
          )}
          <p className="text-gray-900">{question.question}</p>
        </div>
      </div>

      {/* Answer options */}
      <div className="space-y-2 pl-2">
        {Object.entries(question.options).map(([key, text]) => {
          const isUserChoice = key === selectedOption
          const isCorrectAnswer = key === question.answer

          let optionClass =
            'flex items-start gap-2 rounded-lg border px-3 py-2 text-sm'

          if (isCorrectAnswer) {
            optionClass += ' border-emerald-400 bg-emerald-50 text-emerald-800'
          } else if (isUserChoice && isWrong) {
            optionClass += ' border-red-400 bg-red-50 text-red-800'
          } else {
            optionClass += ' border-gray-200 bg-white text-gray-700'
          }

          return (
            <div key={key} className={optionClass}>
              <span className="shrink-0 font-semibold">{key}.</span>
              <span className="flex-1">{text}</span>
              {isCorrectAnswer && (
                <span className="shrink-0 text-xs font-medium text-emerald-600">
                  เฉลย
                </span>
              )}
              {isUserChoice && isWrong && (
                <span className="shrink-0 text-xs font-medium text-red-600">
                  คำตอบของคุณ
                </span>
              )}
              {isUserChoice && isCorrect && (
                <span className="shrink-0 text-xs font-medium text-emerald-600">
                  คำตอบของคุณ ✓
                </span>
              )}
            </div>
          )
        })}

        {/* Unanswered indicator */}
        {selectedOption === null && (
          <p className="text-sm text-gray-400 italic">ไม่ได้ตอบข้อนี้</p>
        )}
      </div>

      {/* Note — shown only when wrong and note is non-empty */}
      {showNote && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          <p className="mb-1 font-semibold">คำอธิบาย</p>
          <p>{question.note}</p>
        </div>
      )}
    </Card>
  )
}
