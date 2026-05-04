import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params

    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Check order status
    const { data: order, error } = await adminClient
      .from('orders')
      .select('status, omise_charge_id')
      .eq('id', orderId)
      .single()

    if (error || !order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    if (order.status === 'paid') {
      // Get download token
      const { data: tokenData } = await adminClient
        .from('download_tokens')
        .select('token')
        .eq('order_id', orderId)
        .single()

      return NextResponse.json({
        status: 'paid',
        downloadToken: tokenData?.token ?? null,
      })
    }

    return NextResponse.json({ status: order.status })
  } catch (err) {
    console.error('[Status API]', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
