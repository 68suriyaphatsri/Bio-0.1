import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Omise sends webhook for async payments (PromptPay, TrueMoney)
export async function POST(req: Request) {
  try {
    const body = await req.text()
    const event = JSON.parse(body)

    // Only handle successful charges
    if (event.key !== 'charge.complete') {
      return NextResponse.json({ received: true })
    }

    const charge = event.data
    if (charge.status !== 'successful') {
      return NextResponse.json({ received: true })
    }

    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Find and update order
    const { data: order, error } = await adminClient
      .from('orders')
      .update({ status: 'paid', paid_at: new Date().toISOString() })
      .eq('omise_charge_id', charge.id)
      .eq('status', 'pending') // only update if still pending
      .select()
      .single()

    if (error || !order) {
      console.error('[Webhook] Order not found for charge:', charge.id)
      return NextResponse.json({ received: true })
    }

    // Create download token
    const downloadToken = crypto.randomUUID()
    await adminClient.from('download_tokens').insert({
      order_id: order.id,
      token: downloadToken,
      expires_at: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
    })

    console.log('[Webhook] Payment confirmed, download token created for order:', order.id)
    return NextResponse.json({ received: true })
  } catch (err) {
    console.error('[Webhook] Error:', err)
    return NextResponse.json({ error: 'Webhook error' }, { status: 500 })
  }
}
