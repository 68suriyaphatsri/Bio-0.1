import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  try {
    const { email } = await req.json()

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'กรุณากรอกอีเมลที่ถูกต้อง' }, { status: 400 })
    }

    // 1. ดึง Key และกำจัดอักขระซ่อนรูปด้วย .trim() เผื่อระบบ Windows เว้นวรรคแถมมาให้
    const secretKey = process.env.OMISE_SECRET_KEY!.trim();
    const amountSatang = parseInt(process.env.PRODUCT_PRICE_SATANG || '0');

    if (amountSatang < 2000) {
      return NextResponse.json({ error: 'ยอดชำระขั้นต่ำสำหรับ PromptPay คือ 20 บาท' }, { status: 400 });
    }

    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // 2. แปลง Key เป็น Base64 (เหมือนที่เราทำในไฟล์ test.js แล้วรันผ่าน)
    const auth = Buffer.from(secretKey + ':').toString('base64');

    console.log('[PromptPay] กำลังสร้าง Charge...');

    // 3. ใช้ Fetch ยิงตรงไปหา Omise เลย (ไม่ต้องง้อแพ็กเกจ omise)
    const omiseRes = await fetch('https://api.omise.co/charges', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountSatang,
        currency: 'thb',
        source: { type: 'promptpay' },
        description: 'สรุปชีววิทยา สอวน. 2564',
        metadata: { product_id: 'bio-summary-2564', email },
      })
    });

    const charge = await omiseRes.json();

    // 4. เช็คว่า Omise ตอบกลับมาว่ามี Error ไหม
    if (!omiseRes.ok) {
      throw new Error(`Omise Error: ${charge.message || 'Authentication Failed'}`);
    }

    const qrImageUrl = charge.source?.scannable_code?.image?.download_uri;

    if (!qrImageUrl) {
      throw new Error('ไม่พบ URL รูปภาพ QR Code จาก Omise');
    }

    // 5. บันทึกลง Supabase
    const { data: order, error: dbError } = await adminClient
      .from('orders')
      .insert({
        email,
        amount: amountSatang,
        status: 'pending',
        omise_charge_id: charge.id,
      })
      .select()
      .single()

    if (dbError) {
      throw new Error(`Database error: ${dbError.message}`)
    }

    // 6. ส่งค่ากลับไปหาหน้าเว็บ
    return NextResponse.json({
      orderId: order.id,
      chargeId: charge.id,
      qrCodeUrl: qrImageUrl,
      expiresAt: charge.expires_at,
    })

  } catch (err: any) {
    console.error('[PromptPay API] Error Details:', err.message || err);
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 })
  }
}