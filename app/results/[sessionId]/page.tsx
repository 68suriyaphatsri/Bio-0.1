'use client'

// Requirements: 4.2, 4.7

import { use, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import { useExamStore } from '@/store/examStore'
import { ScoreSummary } from '@/components/exam/ScoreSummary'
import { ReviewList } from '@/components/exam/ReviewList'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { RotateCcw, Home } from 'lucide-react'

function ResultsContent({ sessionId }: { sessionId: string }) {
  const router = useRouter()

  const result = useExamStore((state) => state.results[sessionId])
  const saveError = useExamStore((state) => state.saveError)

  if (!result) {
    router.replace('/exam')
    return null
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8 px-4 py-8">
      <ScoreSummary result={result} saveError={saveError} />

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button
          variant="primary"
          size="lg"
          onClick={() => router.push('/exam')}
          className="flex items-center gap-2"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          ทำข้อสอบอีกครั้ง
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={() => router.push('/dashboard')}
          className="flex items-center gap-2"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          กลับหน้าหลัก
        </Button>
      </div>

      <ReviewList result={result} />
    </div>
  )
}

function ResultsPageInner({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = use(params)
  return <ResultsContent sessionId={sessionId} />
}

export default function ResultsPage({
  params,
}: {
  params: Promise<{ sessionId: string }>
}) {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size={32} />
      </div>
    }>
      <ResultsPageInner params={params} />
    </Suspense>
  )
}
