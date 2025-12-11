# Booking App - Next.js + Supabase + Stripe + Twilio

Instrucciones rápidas:

1. Copia `.env.example` a `.env.local` y completa las variables.
2. Instala dependencias: `npm install`
3. Corre en dev: `npm run dev`

Configura en Stripe:
- Crea un webhook endpoint apuntando a `/api/webhooks/stripe` y copia STRIPE_WEBHOOK_SECRET.

Configura en Twilio:
- Usa `TWILIO_PHONE_NUMBER` (puede incluir `whatsapp:` prefix for WhatsApp messages).
