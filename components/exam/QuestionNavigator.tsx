'use client'

import type { UserAnswer } from '@/lib/types'

interface QuestionNavigatorProps {
  answers: UserAnswer[]
  currentIndex: number
  onNavigate: (index: number) => void
}

export function QuestionNavigator({ answers, currentIndex, onNavigate }: QuestionNavigatorProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">ภาพรวมข้อสอบ</span>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded-full bg-[#10b981]" />
            ตอบแล้ว
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded-full bg-gray-200" />
            ยังไม่ตอบ
          </span>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {answers.map((answer, index) => {
          const isAnswered = answer.selectedOption !== null
          const isCurrent = index === currentIndex

          return (
            <button
              key={answer.questionId}
              onClick={() => onNavigate(index)}
              aria-label={`ข้อ ${index + 1}${isAnswered ? ' (ตอบแล้ว)' : ' (ยังไม่ตอบ)'}`}
              className={[
                'h-8 w-8 rounded-lg text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-[#10b981] focus:ring-offset-1',
                isCurrent
                  ? 'ring-2 ring-[#10b981] ring-offset-1 scale-110 ' + (isAnswered ? 'bg-[#10b981] text-white' : 'bg-white text-[#10b981] border-2 border-[#10b981]')
                  : isAnswered
                  ? 'bg-[#10b981] text-white hover:bg-[#059669]'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200',
              ].join(' ')}
            >
              {index + 1}
            </button>
          )
        })}
      </div>
    </div>
  )
}
