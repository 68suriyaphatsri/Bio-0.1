'use client'

// Requirements: 5.3

import type { DashboardStats } from '@/lib/types'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { TrendingUp, Award, Target, Clock } from 'lucide-react'

interface StatsCardsProps {
  stats: DashboardStats
}

interface StatCardProps {
  label: string
  value: string | number
  icon: React.ReactNode
  badgeVariant?: 'green' | 'yellow' | 'red' | 'gray' | 'blue'
  badgeLabel?: string
}

function StatCard({ label, value, icon, badgeVariant, badgeLabel }: StatCardProps) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500">{label}</span>
        <span className="text-[#10b981]">{icon}</span>
      </div>
      <div className="flex items-end justify-between">
        <span className="text-3xl font-bold text-gray-900">{value}</span>
        {badgeLabel && badgeVariant && (
          <Badge variant={badgeVariant}>{badgeLabel}</Badge>
        )}
      </div>
    </Card>
  )
}

function scoreBadge(pct: number): { variant: 'green' | 'yellow' | 'red'; label: string } {
  if (pct >= 70) return { variant: 'green', label: 'ดี' }
  if (pct >= 50) return { variant: 'yellow', label: 'พอใช้' }
  return { variant: 'red', label: 'ต้องพัฒนา' }
}

export function StatsCards({ stats }: StatsCardsProps) {
  const avgBadge = scoreBadge(stats.averageScore)
  const highBadge = scoreBadge(stats.highestScore)
  const latestBadge = scoreBadge(stats.latestScore)

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="จำนวนครั้งที่ทำ"
        value={stats.totalAttempts}
        icon={<Clock className="h-5 w-5" aria-hidden="true" />}
        badgeVariant="blue"
        badgeLabel="ครั้ง"
      />
      <StatCard
        label="คะแนนเฉลี่ย"
        value={`${stats.averageScore}%`}
        icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />}
        badgeVariant={avgBadge.variant}
        badgeLabel={avgBadge.label}
      />
      <StatCard
        label="คะแนนสูงสุด"
        value={`${stats.highestScore}%`}
        icon={<Award className="h-5 w-5" aria-hidden="true" />}
        badgeVariant={highBadge.variant}
        badgeLabel={highBadge.label}
      />
      <StatCard
        label="คะแนนล่าสุด"
        value={`${stats.latestScore}%`}
        icon={<Target className="h-5 w-5" aria-hidden="true" />}
        badgeVariant={latestBadge.variant}
        badgeLabel={latestBadge.label}
      />
    </div>
  )
}
