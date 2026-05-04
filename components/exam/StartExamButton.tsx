'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { useExamStore } from '@/store/examStore'
import type { ExamFilters } from '@/lib/types'

interface StartExamButtonProps {
  filters: ExamFilters
  questionCount: number
}

export function StartExamButton({ filters, questionCount }: StartExamButtonProps) {
  const router = useRouter()
  const initSession = useExamStore((state) => state.initSession)

  function handleStart() {
    if (questionCount === 0) return
    const sessionId = initSession(filters)
    router.push(`/exam/${sessionId}`)
  }

  if (questionCount === 0) {
    return (
      <div className="text-center">
        <p className="text-sm text-gray-500 mb-3">ไม่พบข้อสอบที่ตรงกับเงื่อนไข</p>
        <Button variant="primary" size="lg" disabled className="w-full">
          เริ่มทำข้อสอบ
        </Button>
      </div>
    )
  }

  return (
    <Button
      variant="primary"
      size="lg"
      onClick={handleStart}
      className="w-full"
    >
      เริ่มทำข้อสอบ ({questionCount} ข้อ)
    </Button>
  )
}
