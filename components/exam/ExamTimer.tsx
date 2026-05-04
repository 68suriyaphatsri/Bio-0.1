'use client'

import { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'

interface ExamTimerProps {
  totalQuestions: number
  onTimeUp: () => void
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

export function ExamTimer({ totalQuestions, onTimeUp }: ExamTimerProps) {
  const totalSeconds = Math.round(totalQuestions * 1.8 * 60)
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds)

  useEffect(() => {
    if (secondsLeft <= 0) {
      onTimeUp()
      return
    }
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval)
          onTimeUp()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, []) // run once on mount

  const percentage = (secondsLeft / totalSeconds) * 100
  const isWarning = percentage <= 25
  const isDanger = percentage <= 10

  return (
    <div className={[
      'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium',
      isDanger ? 'bg-red-100 text-red-700 animate-pulse' :
      isWarning ? 'bg-yellow-100 text-yellow-700' :
      'bg-[#d1fae5] text-[#065f46]'
    ].join(' ')}>
      <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{formatTime(secondsLeft)}</span>
      <span className="text-xs opacity-70">/ {formatTime(totalSeconds)}</span>
    </div>
  )
}
