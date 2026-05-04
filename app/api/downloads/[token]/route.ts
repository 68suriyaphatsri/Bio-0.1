import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params

    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Verify token
    const { data, error } = await adminClient
      .from('download_tokens')
      .select('*, orders(*)')
      .eq('token', token)
      .single()

    if (error || !data) {
      return NextResponse.json({ error: 'Invalid download link' }, { status: 404 })
    }

    // Check expiry
    if (new Date(data.expires_at) < new Date()) {
      return NextResponse.json({ error: 'Download link has expired' }, { status: 410 })
    }

    // Check usage limit
    if (data.used_count >= data.max_uses) {
      return NextResponse.json({ error: 'Download limit reached' }, { status: 403 })
    }

    // Verify order is paid
    if (data.orders.status !== 'paid') {
      return NextResponse.json({ error: 'Payment not confirmed' }, { status: 402 })
    }

    // Increment usage count
    await adminClient
      .from('download_tokens')
      .update({ used_count: data.used_count + 1 })
      .eq('id', data.id)

    // Create signed URL from Supabase Storage (valid for 5 minutes)
    const { data: signedUrl, error: storageError } = await adminClient.storage
      .from('products')
      .createSignedUrl(process.env.PRODUCT_PDF_PATH!, 300)

    if (storageError || !signedUrl) {
      console.error('[Download] Storage error:', storageError)
      return NextResponse.json({ error: 'File not available' }, { status: 500 })
    }

    // Redirect to signed URL
    return NextResponse.redirect(signedUrl.signedUrl)
  } catch (err) {
    console.error('[Download] Error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
