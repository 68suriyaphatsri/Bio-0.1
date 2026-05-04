import Link from 'next/link'
import { getAllQuestions, getUniqueTopics, getAvailableYears } from '@/lib/questions'
import { ExamSelector } from '@/components/exam/ExamSelector'
import { Home } from 'lucide-react'

export default function ExamPage() {
  getAllQuestions()
  const topics = getUniqueTopics()
  const years = getAvailableYears()
  const defaultYear = years[0] ?? 2564

  return (
    <main className="min-h-screen bg-[#ecfdf5] flex items-start justify-center py-12 px-4">
      <div className="w-full max-w-lg">
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#10b981] transition-colors"
        >
          <Home className="h-4 w-4" />
          หน้าหลัก
        </Link>
        <ExamSelector topics={topics} years={years} defaultYear={defaultYear} />
      </div>
    </main>
  )
}
