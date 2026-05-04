'use client'

// Requirements: 4.2, 4.6

import type { ExamResult } from '@/lib/types'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { AlertTriangle } from 'lucide-react'

interface ScoreSummaryProps {
  result: ExamResult
  saveError: boolean
}

function getPercentageVariant(percentage: number): 'green' | 'yellow' | 'red' {
  if (percentage >= 70) return 'green'
  if (percentage >= 50) return 'yellow'
  return 'red'
}

function getPercentageColorClass(percentage: number): string {
  if (percentage >= 70) return 'text-emerald-600'
  if (percentage >= 50) return 'text-yellow-600'
  return 'text-red-600'
}

export function ScoreSummary({ result, saveError }: ScoreSummaryProps) {
  const { score, totalQuestions, percentage, topic, completedAt } = result
  const variant = getPercentageVariant(percentage)
  const colorClass = getPercentageColorClass(percentage)

  const formattedDate = new Date(completedAt).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div className="space-y-4">
      {/* Save error warning banner */}
      {saveError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-yellow-800"
        >
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p className="text-sm font-medium">
            ไม่สามารถบันทึกผลได้ กรุณาตรวจสอบการเชื่อมต่อ
          </p>
        </div>
      )}

      <Card>
        <div className="space-y-4 text-center">
          {/* Score */}
          <div>
            <p className="text-sm font-medium text-gray-500">คะแนนที่ได้</p>
            <p className="mt-1 text-4xl font-bold text-gray-900">
              {score}{' '}
              <span className="text-2xl font-normal text-gray-400">/ {totalQuestions}</span>
            </p>
          </div>

          {/* Percentage badge */}
          <div className="flex justify-center">
            <Badge variant={variant} className="px-4 py-1 text-base font-semibold">
              <span className={colorClass}>{percentage}%</span>
            </Badge>
          </div>

          {/* Topic and date */}
          <div className="space-y-1 border-t border-gray-100 pt-4 text-sm text-gray-600">
            <p>
              <span className="font-medium">หัวข้อ:</span> {topic}
            </p>
            <p>
              <span className="font-medium">วันที่:</span> {formattedDate}
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
