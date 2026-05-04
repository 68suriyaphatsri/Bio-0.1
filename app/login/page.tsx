import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { EmailPasswordForm } from '@/components/auth/EmailPasswordForm'
import { Leaf, ArrowLeft } from 'lucide-react'

export default async function LoginPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#ecfdf5] to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Back button */}
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#10b981] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับหน้าแรก
        </Link>

        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-[#10b981] p-3">
              <Leaf className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">สอวน. ชีววิทยา</h1>
          <p className="mt-2 text-sm text-gray-600">เข้าสู่ระบบเพื่อเริ่มฝึกทำข้อสอบ</p>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-lg border border-gray-100">
          <EmailPasswordForm />
        </div>
      </div>
    </div>
  )
}
