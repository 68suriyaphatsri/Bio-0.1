'use client'

// Requirements: 5.4

import type { TopicStat } from '@/lib/types'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts'
import { Badge } from '@/components/ui/Badge'

interface TopicBreakdownProps {
  topicBreakdown: TopicStat[]
}

function scoreBadgeVariant(pct: number): 'green' | 'yellow' | 'red' {
  if (pct >= 70) return 'green'
  if (pct >= 50) return 'yellow'
  return 'red'
}

function getBarColor(pct: number): string {
  if (pct >= 70) return '#10b981'
  if (pct >= 50) return '#f59e0b'
  return '#ef4444'
}

export function TopicBreakdown({ topicBreakdown }: TopicBreakdownProps) {
  if (topicBreakdown.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        ยังไม่มีข้อมูลการทำข้อสอบ
      </div>
    )
  }

  // Sort by averageScore descending for better visualization
  const sortedData = [...topicBreakdown].sort((a, b) => b.averageScore - a.averageScore)

  return (
    <div className="w-full">
      <h2 className="mb-4 text-base font-semibold text-gray-700">คะแนนเฉลี่ยแยกตามหัวข้อ</h2>
      
      {/* Bar chart */}
      <ResponsiveContainer width="100%" height={Math.max(200, sortedData.length * 40)}>
        <BarChart
          data={sortedData}
          layout="vertical"
          margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
          <XAxis
            type="number"
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
            tick={{ fontSize: 11, fill: '#6b7280' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="topic"
            tick={{ fontSize: 11, fill: '#6b7280' }}
            tickLine={false}
            axisLine={false}
            width={120}
          />
          <Tooltip
            formatter={(value: number) => [`${value}%`, 'คะแนนเฉลี่ย']}
            contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: 12 }}
          />
          <Bar dataKey="averageScore" radius={[0, 4, 4, 0]}>
            {sortedData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getBarColor(entry.averageScore)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Topic list with badges */}
      <div className="mt-6 space-y-2">
        {sortedData.map((stat) => (
          <div
            key={stat.topic}
            className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <Badge variant={scoreBadgeVariant(stat.averageScore)}>
                {stat.averageScore}%
              </Badge>
              <span className="text-sm font-medium text-gray-700">{stat.topic}</span>
            </div>
            <span className="text-xs text-gray-500">{stat.attempts} ครั้ง</span>
          </div>
        ))}
      </div>
    </div>
  )
}
