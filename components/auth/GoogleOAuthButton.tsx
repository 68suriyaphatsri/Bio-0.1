'use client'

import { createClient } from '@/lib/supabase/client'
import { Chrome } from 'lucide-react'

export function GoogleOAuthButton() {
  const supabase = createClient()

  const handleGoogleSignIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    })
  }

  return (
    <button
      onClick={handleGoogleSignIn}
      className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#10b981] focus:ring-offset-2"
    >
      <Chrome className="h-5 w-5 text-[#10b981]" />
      เข้าสู่ระบบด้วย Google
    </button>
  )
}
