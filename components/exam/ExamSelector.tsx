'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { YearFilter } from '@/components/exam/YearFilter'
import { StartExamButton } from '@/components/exam/StartExamButton'
import { filterQuestions } from '@/lib/questions'

interface ExamSelectorProps {
  topics: string[]
  years: number[]
  defaultYear: number
}

export function ExamSelector({ topics: _topics, years, defaultYear }: ExamSelectorProps) {
  const [selectedYear, setSelectedYear] = useState<number>(defaultYear)

  // Topics disabled for now — all topics selected by default
  const filters = { topics: [], year: selectedYear }
  const filteredCount = filterQuestions(filters).length

  return (
    <Card className="max-w-lg w-full mx-auto">
      <h1 className="text-xl font-bold text-gray-900 mb-6">เลือกข้อสอบ</h1>

      <div className="space-y-6">
        <YearFilter
          years={years}
          selectedYear={selectedYear}
          onYearChange={setSelectedYear}
        />

        <div className="border-t border-gray-100 pt-5">
          <StartExamButton filters={filters} questionCount={filteredCount} />
        </div>
      </div>
    </Card>
  )
}
