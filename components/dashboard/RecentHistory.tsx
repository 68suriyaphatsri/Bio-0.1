'use client'

// Requirements: 5.6

import Link from 'next/link'
import type { TestResult } from '@/lib/types'
import { Badge } from '@/components/ui/Badge'
import { useExamStore } from '@/store/examStore'
import { ExternalLink } from 'lucide-react'

interface RecentHistoryProps {
  results: TestResult[]
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function scorePercentage(r: TestResult): number {
  if (r.total_questions === 0) return 0
  return Math.round((r.score / r.total_questions) * 100)
}

function scoreBadgeVariant(pct: number): 'green' | 'yellow' | 'red' {
  if (pct >= 70) return 'green'
  if (pct >= 50) return 'yellow'
  return 'red'
}

export function RecentHistory({ results }: RecentHistoryProps) {
  // Access persisted store results to check if a session is available for linking
  const storeResults = useExamStore((state) => state.results)

  // Show at most 10 most recent results (already sorted descending by the server)
  const recent = results.slice(0, 10)

  if (recent.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        ยังไม่มีประวัติการทำข้อสอบ
      </div>
    )
  }

  return (
    <div className="w-full">
      <h2 className="mb-4 text-base font-semibold text-gray-700">ประวัติล่าสุด</h2>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-3 text-left font-medium text-gray-600">วันที่</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">หัวข้อ</th>
              <th className="px-4 py-3 text-right font-medium text-gray-600">คะแนน</th>
              <th className="px-4 py-3 text-right font-medium text-gray-600">เปอร์เซ็นต์</th>
              <th className="px-4 py-3 text-center font-medium text-gray-600 sr-only">ดูผล</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((result, idx) => {
              const pct = scorePercentage(result)
              // Find a matching store session by looking for a result whose sessionId
              // corresponds to this test_result. The store uses ExamResult.sessionId
              // which is the UUID generated at session start — we match by score + topic
              // as a best-effort heuristic, but prefer an exact id match if available.
              const matchingSessionId = Object.keys(storeResults).find((sid) => {
                const sr = storeResults[sid]
                return (
                  sr.score === result.score &&
                  sr.totalQuestions === result.total_questions &&
                  (sr.topic === result.topic || result.topic === null)
                )
              })

              return (
                <tr
                  key={result.id}
                  className={[
                    'border-b border-gray-100 transition-colors hover:bg-gray-50',
                    idx === recent.length - 1 ? 'border-b-0' : '',
                  ].join(' ')}
                >
                  <td className="px-4 py-3 text-gray-700">{formatDate(result.completed_at)}</td>
                  <td className="px-4 py-3 text-gray-700">
                    {result.topic ?? 'ทั้งหมด'}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-700">
                    {result.score} / {result.total_questions}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Badge variant={scoreBadgeVariant(pct)}>{pct}%</Badge>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {matchingSessionId ? (
                      <Link
                        href={`/results/${matchingSessionId}`}
                        className="inline-flex items-center gap-1 text-xs text-[#10b981] hover:text-[#065f46] hover:underline"
                        aria-label={`ดูผลการสอบวันที่ ${formatDate(result.completed_at)}`}
                      >
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        ดูผล
                      </Link>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
