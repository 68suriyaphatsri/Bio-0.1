'use client'

// Requirements: 3.1, 3.8

import { Card } from '@/components/ui/Card'
import { QuestionImage } from '@/components/exam/QuestionImage'
import { AnswerOptions } from '@/components/exam/AnswerOptions'
import type { Question } from '@/lib/types'

interface QuestionCardProps {
  question: Question
  questionNumber: number
  totalQuestions: number
  selectedOption: string | null
  onSelect: (option: string) => void
}

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  selectedOption,
  onSelect,
}: QuestionCardProps) {
  return (
    <Card
      padding={false}
      className="border-l-4 border-l-[#10b981]"
    >
      <div className="p-6 space-y-5">
        {/* Question number */}
        <div className="text-sm font-medium text-[#065f46]">
          ข้อ {questionNumber} / {totalQuestions}
        </div>

        {/* Question text */}
        <p className="text-base leading-relaxed text-gray-900 whitespace-pre-wrap">{question.question}</p>

        {/* Optional image */}
        {question.image_url && (
          <QuestionImage
            imageUrl={question.image_url}
            alt={`ภาพประกอบข้อ ${questionNumber}`}
          />
        )}

        {/* Answer options */}
        <AnswerOptions
          options={question.options}
          selectedOption={selectedOption}
          onSelect={onSelect}
        />
      </div>
    </Card>
  )
}
