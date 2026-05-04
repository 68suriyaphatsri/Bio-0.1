'use client'

import { GoogleOAuthButton } from './GoogleOAuthButton'
import { EmailPasswordForm } from './EmailPasswordForm'

export function AuthForm() {
  return (
    <div className="space-y-6">
      <GoogleOAuthButton />
      
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-white px-2 text-gray-500">หรือ</span>
        </div>
      </div>
      
      <EmailPasswordForm />
    </div>
  )
}
