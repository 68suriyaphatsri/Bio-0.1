import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
// @ts-ignore
import Omise from 'omise'

export const runtime = 'nodejs'

const omise = Omise({
  secretKey: process.env.OMISE_SECRET_KEY!,
  omiseVersion: '2019-05-29',
})

export async function POST(req: Request) {
  try {
    const { token, email } = await req.json()

    if (!token || !email) {
      return NextResponse.json({ error: 'Missing token or email' }, { status: 400 })
    }

    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    // Create charge via Omise
    const charge = await omise.charges.create({
      amount: parseInt(process.env.PRODUCT_PRICE_SATANG!),
      currency: 'thb',
      card: token,
      description: 'สรุปชีววิทยา สอวน. 2564',
      metadata: {
        product_id: 'bio-summary-2564',
        user_id: user?.id ?? 'guest',
        email,
      },
    })

    // Create order in database using service role
    const { createClient } = await import('@supabase/supabase-js')
    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: order, error } = await adminClient
      .from('orders')
      .insert({
        user_id: user?.id ?? null,
        email,
        amount: parseInt(process.env.PRODUCT_PRICE_SATANG!),
        status: charge.status === 'successful' ? 'paid' : 'pending',
        omise_charge_id: charge.id,
        paid_at: charge.status === 'successful' ? new Date().toISOString() : null,
      })
      .select()
      .single()

    if (error) throw error

    // If paid immediately (credit card), create download token
    if (charge.status === 'successful') {
      const token = crypto.randomUUID()
      await adminClient.from('download_tokens').insert({
        order_id: order.id,
        token,
        expires_at: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), // 48 hours
      })

      return NextResponse.json({
        success: true,
        orderId: order.id,
        downloadToken: token,
      })
    }

    return NextResponse.json({
      success: false,
      status: charge.status,
      orderId: order.id,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Payment failed'
    console.error('[Orders API]', err)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
