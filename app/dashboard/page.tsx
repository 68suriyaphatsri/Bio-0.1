// Requirements: 5.1, 5.5
// Server Component — async

import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { computeDashboardStats } from '@/lib/dashboard'
import type { TestResult } from '@/lib/types'
import { StatsCards } from '@/components/dashboard/StatsCards'
import { ScoreLineChart } from '@/components/dashboard/ScoreLineChart'
import { TopicBreakdown } from '@/components/dashboard/TopicBreakdown'
import { RecentHistory } from '@/components/dashboard/RecentHistory'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Leaf, BookOpen, Home } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient()

  // Require authentication
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch all test results for this user, most recent first
  const { data: rawResults, error } = await supabase
    .from('test_results')
    .select('*')
    .eq('user_id', user.id)
    .order('completed_at', { ascending: false })

  const results: TestResult[] = rawResults ?? []

  if (error) {
    console.error('Failed to fetch test_results:', error)
  }

  const stats = computeDashboardStats(results)

  // Empty state — user has never taken an exam
  if (stats.totalAttempts === 0) {
    return (
      <main className="min-h-screen bg-[#ecfdf5] flex items-center justify-center px-4 py-12">
        <Card className="max-w-md w-full text-center space-y-6">
          <div className="flex justify-center">
            <div className="rounded-full bg-[#10b981] p-4">
              <Leaf className="h-10 w-10 text-white" aria-hidden="true" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">ยังไม่มีประวัติการทำข้อสอบ</h1>
            <p className="mt-2 text-sm text-gray-500">
              เริ่มทำข้อสอบเพื่อติดตามพัฒนาการของคุณ
            </p>
          </div>
          <Link href="/exam">
            <Button size="lg" className="w-full gap-2">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              เริ่มทำข้อสอบ
            </Button>
          </Link>
        </Card>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#ecfdf5] px-4 py-10">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500">ติดตามพัฒนาการการทำข้อสอบของคุณ</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="secondary" size="sm" className="gap-2">
                <Home className="h-4 w-4" aria-hidden="true" />
                หน้าหลัก
              </Button>
            </Link>
            <Link href="/exam">
              <Button size="sm" className="gap-2">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                เริ่มทำข้อสอบ
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats cards */}
        <StatsCards stats={stats} />

        {/* Score line chart */}
        <Card>
          <ScoreLineChart results={results} />
        </Card>

        {/* Topic breakdown */}
        <Card>
          <TopicBreakdown topicBreakdown={stats.topicBreakdown} />
        </Card>

        {/* Recent history */}
        <Card>
          <RecentHistory results={stats.recentResults} />
        </Card>
      </div>
    </main>
  )
}
