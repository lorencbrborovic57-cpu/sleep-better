import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'

export async function POST(request: NextRequest) {
  // Supabase service-role client — initialised inside handler to avoid build-time errors
  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session

    // If the user is logged in and has a saved result, mark it as pro
    const customerId = session.customer
    const sessionId = session.id

    // For now, just log it — future enhancement: link to user account
    console.log(`Payment completed: session ${sessionId}, customer ${customerId}`)

    // If we stored the user_id in metadata (when user is logged in):
    const userId = session.metadata?.user_id
    if (userId) {
      await supabaseAdmin
        .from('survey_results')
        .update({ is_pro: true })
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
    }
  }

  return NextResponse.json({ received: true })
}
