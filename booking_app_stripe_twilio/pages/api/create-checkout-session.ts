import type { NextApiRequest, NextApiResponse } from 'next'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-11-15' })

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  try {
    const { price_cents, currency = 'mxn', booking_id } = req.body

    // create a PaymentIntent (you could also use Checkout Sessions)
    const paymentIntent = await stripe.paymentIntents.create({
      amount: price_cents,
      currency,
      metadata: { booking_id }
    })

    res.status(200).json({ client_secret: paymentIntent.client_secret })
  } catch (err: any) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
}
