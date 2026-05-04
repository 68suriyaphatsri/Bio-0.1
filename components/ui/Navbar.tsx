'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { Dna, LogOut, LayoutDashboard, BookOpen } from 'lucide-react'

export function Navbar() {
  const { user, signOut, loading } = useAuth()
  const router = useRouter()

  async function handleSignOut() {
    await signOut()
    router.push('/')
    router.refresh()
  }

  if (loading) return null

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-[#065f46] hover:text-[#10b981] transition-colors">
          <Dna className="h-5 w-5 text-[#10b981]" aria-hidden="true" />
          <span>สอวน. ชีววิทยา</span>
        </Link>

        {/* Nav links + auth */}
        {user ? (
          <div className="flex items-center gap-2">
            <Link
              href="/shop"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              ซื้อสรุปชีวะ
            </Link>
            <Link
              href="/exam"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              ทำข้อสอบ
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Dashboard
            </Link>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              ออกจากระบบ
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="rounded-lg bg-[#10b981] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#065f46] transition-colors"
          >
            เข้าสู่ระบบ
          </Link>
        )}
      </div>
    </nav>
  )
}
