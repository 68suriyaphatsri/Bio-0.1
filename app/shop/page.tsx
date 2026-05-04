'use client'

import { useState, useEffect, useRef } from 'react'
import { BookOpen, Download, CheckCircle, Lock, FileText, QrCode, CreditCard, Clock, RefreshCw } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import Image from 'next/image'

declare global {
  interface Window {
    OmiseCard: {
      configure: (config: object) => void
      open: (config: object) => void
    }
  }
}

type PaymentMethod = 'promptpay' | 'card'
type Step = 'select' | 'qr' | 'success'

export default function ShopPage() {
  const [step, setStep] = useState<Step>('select')
  const [method, setMethod] = useState<PaymentMethod>('promptpay')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [qrData, setQrData] = useState<{ qrCodeUrl: string; orderId: string; expiresAt: string } | null>(null)
  const [downloadToken, setDownloadToken] = useState<string | null>(null)
  const [timeLeft, setTimeLeft] = useState(0)
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Load Omise.js for card payment
  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://cdn.omise.co/omise.js'
    script.async = true
    document.body.appendChild(script)
    return () => { document.body.removeChild(script) }
  }, [])

  // Countdown timer — 15 minutes from QR creation
  useEffect(() => {
    if (!qrData) return
    const expiry = Date.now() + 15 * 60 * 1000 // 15 minutes
    setTimeLeft(15 * 60)
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((expiry - Date.now()) / 1000))
      setTimeLeft(remaining)
      if (remaining === 0) clearInterval(interval)
    }, 1000)
    return () => clearInterval(interval)
  }, [qrData])

  // Poll for payment status
  useEffect(() => {
    if (!qrData?.orderId) return

    pollingRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/orders/${qrData.orderId}/status`)
        const data = await res.json()
        if (data.status === 'paid' && data.downloadToken) {
          clearInterval(pollingRef.current!)
          setDownloadToken(data.downloadToken)
          setStep('success')
        }
      } catch { /* ignore */ }
    }, 3000) // poll every 3 seconds

    return () => { if (pollingRef.current) clearInterval(pollingRef.current) }
  }, [qrData])

  function formatTime(seconds: number) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0')
    const s = (seconds % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  async function handlePromptPay() {
    if (!email || !email.includes('@')) {
      setError('กรุณากรอกอีเมลที่ถูกต้อง')
      return
    }
    setError(null)
    setLoading(true)
    try {
      const res = await fetch('/api/orders/promptpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setQrData({ qrCodeUrl: data.qrCodeUrl, orderId: data.orderId, expiresAt: data.expiresAt })
      setStep('qr')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาด')
    } finally {
      setLoading(false)
    }
  }

  function handleCard() {
    if (!email || !email.includes('@')) {
      setError('กรุณากรอกอีเมลที่ถูกต้อง')
      return
    }
    setError(null)
    window.OmiseCard.configure({
      publicKey: process.env.NEXT_PUBLIC_OMISE_PUBLIC_KEY,
      currency: 'THB',
      frameLabel: 'สรุปชีววิทยา สอวน.',
      submitLabel: 'ชำระเงิน 99 บาท',
    })
    window.OmiseCard.open({
      amount: 100,
      onCreateTokenSuccess: async (token: string) => {
        setLoading(true)
        try {
          const res = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token, email }),
          })
          const data = await res.json()
          if (data.success && data.downloadToken) {
            setDownloadToken(data.downloadToken)
            setStep('success')
          } else {
            setError('การชำระเงินไม่สำเร็จ กรุณาลองใหม่')
          }
        } catch {
          setError('เกิดข้อผิดพลาด กรุณาลองใหม่')
        } finally {
          setLoading(false)
        }
      },
    })
  }

  // ── Success ──────────────────────────────────────────────
  if (step === 'success') {
    return (
      <main className="min-h-screen bg-[#ecfdf5] flex items-center justify-center px-4 py-12">
        <Card className="max-w-md w-full text-center space-y-6">
          <div className="flex justify-center">
            <div className="rounded-full bg-[#10b981] p-4">
              <CheckCircle className="h-12 w-12 text-white" />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">ชำระเงินสำเร็จ!</h2>
            <p className="mt-2 text-gray-600">ขอบคุณที่ซื้อสรุปชีววิทยา สอวน.</p>
            <p className="mt-1 text-sm text-gray-500">ลิงก์หมดอายุใน 48 ชั่วโมง (ดาวน์โหลดได้สูงสุด 5 ครั้ง)</p>
          </div>
          <a
            href={`/api/downloads/${downloadToken}`}
            className="inline-flex items-center justify-center gap-2 w-full rounded-xl bg-[#10b981] px-6 py-3.5 text-base font-semibold text-white hover:bg-[#059669] transition-colors"
          >
            <Download className="h-5 w-5" />
            ดาวน์โหลด PDF
          </a>
        </Card>
      </main>
    )
  }

  // ── QR Code ──────────────────────────────────────────────
  if (step === 'qr' && qrData) {
    return (
      <main className="min-h-screen bg-[#ecfdf5] flex items-center justify-center px-4 py-12">
        <Card className="max-w-sm w-full text-center space-y-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">สแกน QR Code เพื่อชำระเงิน</h2>
            <p className="mt-1 text-sm text-gray-500">ใช้แอปธนาคารหรือ TrueMoney Wallet สแกน</p>
          </div>

          {/* QR Code */}
          <div className="flex justify-center">
            <div className="rounded-2xl border-4 border-[#10b981] p-3 bg-white inline-block">
              <Image
                src={qrData.qrCodeUrl}
                alt="PromptPay QR Code"
                width={240}
                height={240}
                unoptimized
              />
            </div>
          </div>

          {/* Amount */}
          <div className="rounded-xl bg-[#d1fae5] px-4 py-3">
            <p className="text-sm text-[#065f46]">จำนวนเงิน</p>
            <p className="text-3xl font-bold text-[#065f46]">฿99.00</p>
          </div>

          {/* Timer */}
          {timeLeft > 0 ? (
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <Clock className="h-4 w-4" />
              QR หมดอายุใน <span className="font-mono font-semibold text-orange-500">{formatTime(timeLeft)}</span>
            </div>
          ) : (
            <div className="text-sm text-red-500">QR Code หมดอายุแล้ว</div>
          )}

          {/* Polling indicator */}
          <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            กำลังรอการยืนยันการชำระเงิน...
          </div>

          <button
            onClick={() => { setStep('select'); setQrData(null) }}
            className="text-sm text-gray-400 hover:text-gray-600 underline"
          >
            ยกเลิก
          </button>
        </Card>
      </main>
    )
  }

  // ── Select payment method ─────────────────────────────────
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#ecfdf5] to-white px-4 py-12">
      <div className="mx-auto max-w-lg">

        {/* Product */}
        <Card className="mb-5">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-[#d1fae5] p-3 shrink-0">
              <FileText className="h-8 w-8 text-[#065f46]" />
            </div>
            <div className="flex-1">
              <h1 className="text-lg font-bold text-gray-900">สรุปชีววิทยา สอวน. 2564</h1>
              <p className="mt-1 text-sm text-gray-500">PDF สรุปเนื้อหาครบทุกหัวข้อ พร้อมแผนภาพ</p>
            </div>
            <p className="text-2xl font-bold text-[#10b981] shrink-0">฿99</p>
          </div>
        </Card>

        {/* Email */}
        <Card className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1">อีเมล</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#10b981]"
          />
        </Card>

        {/* Payment method */}
        <Card className="mb-5">
          <h2 className="font-semibold text-gray-900 mb-3">เลือกวิธีชำระเงิน</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setMethod('promptpay')}
              className={[
                'flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all',
                method === 'promptpay'
                  ? 'border-[#10b981] bg-[#ecfdf5]'
                  : 'border-gray-200 hover:border-gray-300',
              ].join(' ')}
            >
              <QrCode className={`h-8 w-8 ${method === 'promptpay' ? 'text-[#10b981]' : 'text-gray-400'}`} />
              <span className="text-sm font-medium text-gray-700">PromptPay</span>
              <span className="text-xs text-gray-400">สแกน QR Code</span>
            </button>
            <button
              onClick={() => setMethod('card')}
              className={[
                'flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all',
                method === 'card'
                  ? 'border-[#10b981] bg-[#ecfdf5]'
                  : 'border-gray-200 hover:border-gray-300',
              ].join(' ')}
            >
              <CreditCard className={`h-8 w-8 ${method === 'card' ? 'text-[#10b981]' : 'text-gray-400'}`} />
              <span className="text-sm font-medium text-gray-700">บัตรเครดิต</span>
              <span className="text-xs text-gray-400">Visa / Mastercard</span>
            </button>
          </div>
        </Card>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          onClick={method === 'promptpay' ? handlePromptPay : handleCard}
          disabled={loading}
          className="w-full rounded-xl bg-[#10b981] px-6 py-3.5 text-base font-semibold text-white hover:bg-[#059669] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? 'กำลังดำเนินการ...' : (
            <>
              <BookOpen className="h-5 w-5" />
              {method === 'promptpay' ? 'รับ QR Code — ฿99' : 'ชำระด้วยบัตร — ฿99'}
            </>
          )}
        </button>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
          <Lock className="h-3.5 w-3.5" />
          ชำระเงินผ่าน Omise — ปลอดภัย 100%
        </div>
      </div>
    </main>
  )
}
