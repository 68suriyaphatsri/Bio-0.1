import { AlertCircle } from 'lucide-react'
import type { HTMLAttributes } from 'react'

interface ErrorMessageProps extends HTMLAttributes<HTMLDivElement> {
  message: string
}

export function ErrorMessage({ message, className = '', ...props }: ErrorMessageProps) {
  if (!message) return null

  return (
    <div
      role="alert"
      className={[
        'flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700',
        className,
      ].join(' ')}
      {...props}
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
      <span>{message}</span>
    </div>
  )
}
