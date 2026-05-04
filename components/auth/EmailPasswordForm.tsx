'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { validateEmail, validatePassword } from '@/lib/validation'

interface EmailPasswordFormProps {
  mode?: 'signin' | 'signup'
}

export function EmailPasswordForm({ mode = 'signin' }: EmailPasswordFormProps) {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailError, setEmailError] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [authError, setAuthError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [isSignUp, setIsSignUp] = useState(mode === 'signup')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)

    const emailErr = validateEmail(email)
    const passwordErr = validatePassword(password)
    setEmailError(emailErr)
    setPasswordError(passwordErr)

    if (emailErr || passwordErr) return

    setLoading(true)
    try {
      const timeoutPromise = new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error('การเชื่อมต่อกับเซิร์ฟเวอร์หมดเวลา (Timeout)')), 10000)
      );

      if (isSignUp) {
        const { error } = await Promise.race([
          supabase.auth.signUp({ email, password }),
          timeoutPromise
        ]);
        if (error) throw error
        router.push('/')
      } else {
        const { error } = await Promise.race([
          supabase.auth.signInWithPassword({ email, password }),
          timeoutPromise
        ]);
        if (error) throw error
        router.push('/')
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Authentication failed'
      setAuthError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
          อีเมล
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#10b981] focus:border-transparent"
          placeholder="your@email.com"
          autoComplete="email"
        />
        {emailError && <p className="mt-1 text-xs text-red-600">{emailError}</p>}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
          รหัสผ่าน
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#10b981] focus:border-transparent"
          placeholder="อย่างน้อย 8 ตัวอักษร"
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
        />
        {passwordError && <p className="mt-1 text-xs text-red-600">{passwordError}</p>}
      </div>

      {authError && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {authError}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-[#10b981] px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-[#065f46] focus:outline-none focus:ring-2 focus:ring-[#10b981] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'กำลังดำเนินการ...' : isSignUp ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ'}
      </button>

      <p className="text-center text-sm text-gray-600">
        {isSignUp ? 'มีบัญชีอยู่แล้ว?' : 'ยังไม่มีบัญชี?'}{' '}
        <button
          type="button"
          onClick={() => setIsSignUp(!isSignUp)}
          className="font-medium text-[#10b981] hover:text-[#065f46]"
        >
          {isSignUp ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}
        </button>
      </p>
    </form>
  )
}
