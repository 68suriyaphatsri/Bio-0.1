'use client'

// Requirements: 5.2

import type { TestResult } from '@/lib/types'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'

interface ScoreLineChartProps {
  results: TestResult[]
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear().toString().slice(-2)}`
}

function scorePercentage(r: TestResult): number {
  if (r.total_questions === 0) return 0
  return Math.round((r.score / r.total_questions) * 100)
}

export function ScoreLineChart({ results }: ScoreLineChartProps) {
  // Sort ascending by completed_at for chronological display
  const data = [...results]
    .sort((a, b) => (a.completed_at < b.completed_at ? -1 : a.completed_at > b.completed_at ? 1 : 0))
    .map((r, i) => ({
      name: formatDate(r.completed_at),
      index: i + 1,
      score: scorePercentage(r),
      topic: r.topic ?? 'ทั้งหมด',
    }))

  return (
    <div className="w-full">
      <h2 className="mb-4 text-base font-semibold text-gray-700">พัฒนาการคะแนน</h2>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: '#6b7280' }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
            tick={{ fontSize: 11, fill: '#6b7280' }}
            tickLine={false}
            axisLine={false}
            width={42}
          />
          <Tooltip
            formatter={(value: number) => [`${value}%`, 'คะแนน']}
            labelFormatter={(label) => `วันที่: ${label}`}
            contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: 12 }}
          />
          <Line
            type="monotone"
            dataKey="score"
            stroke="#10b981"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#10b981', strokeWidth: 0 }}
            activeDot={{ r: 6, fill: '#065f46' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
