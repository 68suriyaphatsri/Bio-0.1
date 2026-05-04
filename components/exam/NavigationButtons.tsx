'use client'

// Requirements: 3.3, 3.4, 3.6, 3.7

import { Button } from '@/components/ui/Button'
import { ChevronLeft, ChevronRight, Send } from 'lucide-react'

interface NavigationButtonsProps {
  currentIndex: number
  totalQuestions: number
  onBack: () => void
  onNext: () => void
  onSubmitRequest: () => void
}

export function NavigationButtons({
  currentIndex,
  totalQuestions,
  onBack,
  onNext,
  onSubmitRequest,
}: NavigationButtonsProps) {
  const isFirst = currentIndex === 0
  const isLast = currentIndex === totalQuestions - 1

  return (
    <div className="flex items-center justify-between gap-3">
      {/* Back button */}
      <Button
        variant="secondary"
        size="md"
        onClick={onBack}
        disabled={isFirst}
        aria-label="ย้อนกลับ"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        ย้อนกลับ
      </Button>

      {/* Next or Submit */}
      {isLast ? (
        <Button
          variant="primary"
          size="md"
          onClick={onSubmitRequest}
          aria-label="ส่งข้อสอบ"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          ส่งข้อสอบ
        </Button>
      ) : (
        <Button
          variant="primary"
          size="md"
          onClick={onNext}
          aria-label="ถัดไป"
        >
          ถัดไป
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}
    </div>
  )
}
