import Link from 'next/link'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { Card } from '@/components/ui/Card'
import { Dna, Microscope, Leaf, BarChart2, Clock, BookOpen, CheckCircle, Trophy } from 'lucide-react'

export default async function HomePage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#ecfdf5] to-white">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">

        {/* Hero */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-5">
            <div className="rounded-full bg-[#10b981] p-5 shadow-lg">
              <Dna className="h-14 w-14 text-white" aria-hidden="true" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl">สอวน. ชีววิทยา</h1>
          <p className="mt-3 text-lg text-gray-600 max-w-xl mx-auto">
            แพลตฟอร์มฝึกทำข้อสอบโอลิมปิกชีววิทยา พร้อมระบบติดตามพัฒนาการ
          </p>

          {/* Welcome message */}
          {user && (
            <p className="mt-3 text-sm text-[#065f46] font-medium">
              ยินดีต้อนรับ, {user.email}
            </p>
          )}

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            {user ? (
              <>
                <Link
                  href="/exam"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10b981] px-8 py-3.5 text-base font-semibold text-white shadow-md hover:bg-[#059669] transition-colors"
                >
                  <Microscope className="h-5 w-5" aria-hidden="true" />
                  เริ่มทำข้อสอบ
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#10b981] px-8 py-3.5 text-base font-semibold text-[#10b981] hover:bg-[#ecfdf5] transition-colors"
                >
                  <BarChart2 className="h-5 w-5" aria-hidden="true" />
                  ดู Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10b981] px-8 py-3.5 text-base font-semibold text-white shadow-md hover:bg-[#059669] transition-colors"
                >
                  เข้าสู่ระบบ / สมัครสมาชิก
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Feature cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-12">
          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#d1fae5] p-2.5">
                <BookOpen className="h-6 w-6 text-[#065f46]" aria-hidden="true" />
              </div>
              <h3 className="font-semibold text-gray-900">ข้อสอบ สอวน. ปี 2564</h3>
            </div>
            <p className="text-sm text-gray-600">
              ข้อสอบชีววิทยาโอลิมปิกจำนวน 100 ข้อ ครอบคลุมทุกหัวข้อ พร้อมเฉลยและคำอธิบาย
            </p>
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#d1fae5] p-2.5">
                <Clock className="h-6 w-6 text-[#065f46]" aria-hidden="true" />
              </div>
              <h3 className="font-semibold text-gray-900">ระบบจับเวลา</h3>
            </div>
            <p className="text-sm text-gray-600">
              จับเวลาอัตโนมัติ ข้อละ 1.8 นาที เหมือนสอบจริง พร้อมแจ้งเตือนเมื่อใกล้หมดเวลา
            </p>
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#d1fae5] p-2.5">
                <CheckCircle className="h-6 w-6 text-[#065f46]" aria-hidden="true" />
              </div>
              <h3 className="font-semibold text-gray-900">ดูเฉลยทันที</h3>
            </div>
            <p className="text-sm text-gray-600">
              หลังส่งข้อสอบดูเฉลยได้ทันที พร้อมคำอธิบายสำหรับข้อที่ตอบผิด
            </p>
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#d1fae5] p-2.5">
                <BarChart2 className="h-6 w-6 text-[#065f46]" aria-hidden="true" />
              </div>
              <h3 className="font-semibold text-gray-900">ติดตามพัฒนาการ</h3>
            </div>
            <p className="text-sm text-gray-600">
              Dashboard แสดงกราฟคะแนน สถิติ และประวัติการทำข้อสอบย้อนหลัง
            </p>
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#d1fae5] p-2.5">
                <Leaf className="h-6 w-6 text-[#065f46]" aria-hidden="true" />
              </div>
              <h3 className="font-semibold text-gray-900">ข้ามข้อได้</h3>
            </div>
            <p className="text-sm text-gray-600">
              กดข้ามข้อที่ยากแล้วกลับมาทำทีหลังได้ มีแผนผังแสดงข้อที่ยังไม่ได้ตอบ
            </p>
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#d1fae5] p-2.5">
                <Trophy className="h-6 w-6 text-[#065f46]" aria-hidden="true" />
              </div>
              <h3 className="font-semibold text-gray-900">บันทึกผลอัตโนมัติ</h3>
            </div>
            <p className="text-sm text-gray-600">
              ผลคะแนนถูกบันทึกทุกครั้ง สามารถย้อนดูผลการสอบเก่าได้ตลอดเวลา
            </p>
          </Card>
        </div>

        {/* Bottom CTA */}
        {!user && (
          <div className="text-center rounded-2xl bg-[#065f46] px-8 py-10 text-white">
            <h2 className="text-2xl font-bold mb-2">พร้อมเริ่มฝึกแล้วหรือยัง?</h2>
            <p className="text-[#a7f3d0] mb-6">สมัครสมาชิกฟรี เริ่มทำข้อสอบได้เลย</p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-[#10b981] px-8 py-3 font-semibold text-white hover:bg-[#059669] transition-colors"
            >
              เริ่มต้นใช้งาน
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
