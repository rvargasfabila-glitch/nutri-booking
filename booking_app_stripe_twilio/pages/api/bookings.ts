import type { NextApiRequest, NextApiResponse } from 'next'
import { supabase } from '../../lib/supabaseClient'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-11-15' })

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  try {
    const { slot_id, patient, pay_now } = req.body

    // create or find patient user
    let patient_id = null
    if (patient?.email) {
      const { data: existing } = await supabase.from('users').select('id').eq('email', patient.email).limit(1).maybeSingle()
      if (existing?.id) patient_id = existing.id
      else {
        const { data: newUser } = await supabase.from('users').insert([{ email: patient.email, name: patient.name, phone: patient.phone, role: 'patient' }]).select('id').single()
        patient_id = newUser.id
      }
    }

    // lock slot and create booking
    const { data: slot } = await supabase.from('slots').select('*').eq('id', slot_id).single()
    if (!slot) return res.status(404).json({ error: 'slot not found' })
    if (slot.status !== 'available') return res.status(400).json({ error: 'slot not available' })

    const { data: booking } = await supabase.from('bookings').insert([{ slot_id, patient_id, status: pay_now ? 'pending_payment' : 'confirmed', notes: patient?.notes || '' }]).select('id').single()

    await supabase.from('slots').update({ status: pay_now ? 'reserved' : 'booked' }).eq('id', slot_id)

    if (pay_now) {
      // create payment intent
      const amount = slot.price_cents || 0
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: 'mxn',
        metadata: { booking_id: booking.id }
      })
      return res.json({ booking_id: booking.id, client_secret: paymentIntent.client_secret })
    }

    res.json({ booking_id: booking.id })
  } catch (err: any) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
}
