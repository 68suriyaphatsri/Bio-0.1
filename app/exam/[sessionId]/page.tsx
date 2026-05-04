'use client'

// Requirements: 3.1, 3.5, 3.6, 3.7, 4.3, 4.6

import { use, useState, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import { useExamStore } from '@/store/examStore'
import { createClient } from '@/lib/supabase/client'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Modal } from '@/components/ui/Modal'
import { ExamErrorBoundary } from '@/components/ui/ExamErrorBoundary'
import { Spinner } from '@/components/ui/Spinner'
import { QuestionCard } from '@/components/exam/QuestionCard'
import { NavigationButtons } from '@/components/exam/NavigationButtons'
import { ExamTimer } from '@/components/exam/ExamTimer'
import { QuestionNavigator } from '@/components/exam/QuestionNavigator'
import type { UserAnswer } from '@/lib/types'

export function hasUnansweredQuestions(answers: UserAnswer[]): boolean {
  return answers.some((a) => a.selectedOption === null)
}

// ---------------------------------------------------------------------------
// Inner component — receives unwrapped sessionId
// ---------------------------------------------------------------------------
function ExamInterface({ sessionId }: { sessionId: string }) {
  const router = useRouter()

  const session = useExamStore((state) => state.session)
  const setAnswer = useExamStore((state) => state.setAnswer)
  const navigateTo = useExamStore((state) => state.navigateTo)
  const submitSession = useExamStore((state) => state.submitSession)

  const [showConfirmModal, setShowConfirmModal] = useState(false)

  // Guard: no session or wrong session → redirect
  if (!session || session.sessionId !== sessionId) {
    router.replace('/exam')
    return null
  }

  const { questions, answers, currentIndex } = session
  const currentQuestion = questions[currentIndex]
  const currentAnswer = answers[currentIndex]?.selectedOption ?? null
  const answeredCount = answers.filter((a) => a.selectedOption !== null).length
  const unansweredCount = answers.filter((a) => a.selectedOption === null).length

  function handleSelect(option: string) {
    setAnswer(currentQuestion.id, option)
  }

  function handleBack() {
    if (currentIndex > 0) navigateTo(currentIndex - 1)
  }

  function handleNext() {
    if (currentIndex < questions.length - 1) navigateTo(currentIndex + 1)
  }

  function handleSubmitRequest() {
    if (hasUnansweredQuestions(answers)) {
      setShowConfirmModal(true)
    } else {
      void handleConfirmedSubmit()
    }
  }

  async function handleConfirmedSubmit() {
    setShowConfirmModal(false)

    const result = submitSession()
    if (!result) return

    // Persist to Supabase (best-effort — never block navigation)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        const { error } = await supabase.from('test_results').insert({
          user_id: user.id,
          score: result.score,
          total_questions: result.totalQuestions,
          topic: result.topic,
          year: result.year,
          completed_at: result.completedAt.toISOString(),
        })

        if (error) {
          console.error('[ExamPage] Failed to save result:', error.message, error.code, error.details)
          useExamStore.setState({ saveError: true })
        }
      }
    } catch (err) {
      console.error('[ExamPage] Unexpected error saving result:', err)
      useExamStore.setState({ saveError: true })
    }

    router.push(`/results/${sessionId}`)
  }

  return (
    <>
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
        {/* Timer + Progress */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1">
            <ProgressBar value={answeredCount} max={questions.length} />
          </div>
          <ExamTimer
            totalQuestions={questions.length}
            onTimeUp={() => void handleConfirmedSubmit()}
          />
        </div>

        <QuestionCard
          question={currentQuestion}
          questionNumber={currentIndex + 1}
          totalQuestions={questions.length}
          selectedOption={currentAnswer}
          onSelect={handleSelect}
        />

        {/* Question navigator */}
        <QuestionNavigator
          answers={answers}
          currentIndex={currentIndex}
          onNavigate={navigateTo}
        />

        <NavigationButtons
          currentIndex={currentIndex}
          totalQuestions={questions.length}
          onBack={handleBack}
          onNext={handleNext}
          onSubmitRequest={handleSubmitRequest}
        />
      </div>

      <Modal
        open={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="ยืนยันการส่งข้อสอบ"
        actions={[
          {
            label: 'ยกเลิก',
            variant: 'secondary',
            onClick: () => setShowConfirmModal(false),
          },
          {
            label: 'ส่งข้อสอบ',
            variant: 'primary',
            onClick: () => void handleConfirmedSubmit(),
          },
        ]}
      >
        <p>
          คุณยังมี{' '}
          <span className="font-semibold text-red-600">{unansweredCount} ข้อ</span>{' '}
          ที่ยังไม่ได้ตอบ ต้องการส่งข้อสอบหรือไม่?
        </p>
      </Modal>
    </>
  )
}

// ---------------------------------------------------------------------------
// Page wrapper — unwraps params Promise inside Suspense + ErrorBoundary
// ---------------------------------------------------------------------------
function ExamPageInner({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = use(params)
  return <ExamInterface sessionId={sessionId} />
}

export default function ExamPage({
  params,
}: {
  params: Promise<{ sessionId: string }>
}) {
  return (
    <ExamErrorBoundary>
      <Suspense fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Spinner size={32} />
        </div>
      }>
        <ExamPageInner params={params} />
      </Suspense>
    </ExamErrorBoundary>
  )
}
