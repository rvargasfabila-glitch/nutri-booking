import type { NextApiRequest, NextApiResponse } from 'next'
import Twilio from 'twilio'
import { supabase } from '../../../lib/supabaseClient'

const accountSid = process.env.TWILIO_ACCOUNT_SID!
const authToken = process.env.TWILIO_AUTH_TOKEN!
const fromNumber = process.env.TWILIO_PHONE_NUMBER!

const client = Twilio(accountSid, authToken)

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  try {
    const { booking_id, message } = req.body
    // fetch booking + patient phone
    const { data, error } = await supabase
      .from('bookings')
      .select('id, notes, patient_id, slots(start)')
      .eq('id', booking_id)
      .single()

    if (error) return res.status(404).json({ error: error.message })

    // fetch patient phone
    const patientId = data.patient_id
    const { data: userData, error: uerr } = await supabase.from('users').select('phone').eq('id', patientId).single()
    if (uerr) return res.status(404).json({ error: uerr.message })
    const to = userData.phone

    // send SMS / WhatsApp depending on fromNumber format
    const msg = await client.messages.create({
      from: fromNumber,
      to,
      body: message
    })

    res.json({ ok: true, sid: msg.sid })
  } catch (err: any) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
}
