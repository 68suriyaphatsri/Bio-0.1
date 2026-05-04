'use client'

import React, { type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ExamErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[ExamErrorBoundary] Caught error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[400px] flex-col items-center justify-center gap-6 rounded-xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertTriangle className="h-12 w-12 text-red-400" aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-red-800">Something went wrong</h2>
            <p className="text-sm text-red-600">
              เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง
            </p>
          </div>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-lg bg-bio-green px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-bio-green-600 focus:outline-none focus:ring-2 focus:ring-bio-green focus:ring-offset-2"
          >
            Go Home
          </a>
        </div>
      )
    }

    return this.props.children
  }
}
