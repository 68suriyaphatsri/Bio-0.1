// store/examStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'
import type { ExamSession, ExamFilters, ExamResult, UserAnswer } from '@/lib/types'
import { filterQuestions } from '@/lib/questions'
import { calculateScore } from '@/lib/scoring'

interface ExamStore {
  // State
  session: ExamSession | null
  /** sessionId → ExamResult (plain object for JSON-serializable persistence) */
  results: Record<string, ExamResult>
  saveError: boolean

  // Actions
  /** Filter questions by filters, build a fresh session, return the new sessionId */
  initSession: (filters: ExamFilters) => string
  /** Update only the targeted answer; leave all others unchanged */
  setAnswer: (questionId: number, option: string) => void
  /** Move to a different question index without touching answers */
  navigateTo: (index: number) => void
  /** Calculate score, store result, return it (or null if no active session) */
  submitSession: () => ExamResult | null
  /** Clear the active session */
  clearSession: () => void
}

export const useExamStore = create<ExamStore>()(
  persist(
    (set, get) => ({
      session: null,
      results: {},
      saveError: false,

      initSession: (filters: ExamFilters): string => {
        const questions = filterQuestions(filters)
        const sessionId = uuidv4()
        const answers: UserAnswer[] = questions.map((q) => ({
          questionId: q.id,
          selectedOption: null,
        }))
        const session: ExamSession = {
          sessionId,
          questions,
          answers,
          currentIndex: 0,
          startedAt: new Date(),
          filters,
        }
        set({ session, saveError: false })
        return sessionId
      },

      setAnswer: (questionId: number, option: string): void => {
        const { session } = get()
        if (!session) return
        const answers = session.answers.map((a) =>
          a.questionId === questionId ? { ...a, selectedOption: option } : a
        )
        set({ session: { ...session, answers } })
      },

      navigateTo: (index: number): void => {
        const { session } = get()
        if (!session) return
        set({ session: { ...session, currentIndex: index } })
      },

      submitSession: (): ExamResult | null => {
        const { session } = get()
        if (!session) return null
        const result = calculateScore(
          session.questions,
          session.answers,
          session.sessionId,
          session.filters
        )
        set((state) => ({
          session: { ...session, submittedAt: new Date() },
          results: { ...state.results, [session.sessionId]: result },
        }))
        return result
      },

      clearSession: (): void => {
        set({ session: null })
      },
    }),
    {
      name: 'exam-store',
      // Only persist completed results — never persist the active session or saveError
      partialize: (state) => ({ results: state.results }),
    }
  )
)
