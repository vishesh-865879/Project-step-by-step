// Admin-only: confirms a volunteer and sends the same thank-you email to everyone.
// Deploy: supabase functions deploy send-thank-you --no-verify-jwt   (admin check is done inside)
import { createClient } from 'npm:@supabase/supabase-js@2'
import { sendMail } from '../_shared/mailer.ts'

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } })
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

// Edit this wording once; every volunteer receives the same message (only name and phone change).
function thankYou(name, phone) {
  const first = esc(name.split(' ')[0])
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#2b252d;line-height:1.6">
  <h2 style="font-weight:600">Thank you, ${first}</h2>
  <p>Thank you for applying to volunteer with <b>Project Step By Step</b>. We have reviewed your application and we are glad you reached out.</p>
  <p><b>What happens next:</b> our team will contact you on <b>${esc(phone)}</b> by WhatsApp or a phone call to confirm your details and explain the next steps, including your training. Please keep your phone reachable over the next few days.</p>
  <p>If your number has changed, or you are no longer able to volunteer, just reply to this email and let us know.</p>
  <p>With thanks,<br>Team Project Step By Step</p></div>`
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  const sb = createClient(Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'))

  const token = (req.headers.get('Authorization') || '').replace('Bearer ', '')
  const { data: u } = await sb.auth.getUser(token)
  if (!u?.user) return json({ error: 'Please sign in again.' }, 401)
  const { data: prof } = await sb.from('profiles').select('role').eq('id', u.user.id).maybeSingle()
  if (prof?.role !== 'admin') return json({ error: 'Only admins can do this.' }, 403)

  let b
  try { b = await req.json() } catch { return json({ error: 'Invalid request' }, 400) }
  const { data: row } = await sb.from('volunteer_applications').select('*').eq('id', b.id).maybeSingle()
  if (!row) return json({ error: 'Application not found.' }, 404)
  if (row.confirmation_sent_at && !b.force) return json({ error: 'A thank-you email was already sent.' }, 409)

  try {
    await sendMail({ to: row.email, replyTo: Deno.env.get('REPLY_TO') || undefined, subject: `Thank you for stepping forward, ${row.full_name.split(' ')[0]}`, html: thankYou(row.full_name, row.phone) })
  } catch (e) {
    console.error(e)
    return json({ error: 'The email could not be sent: ' + String(e.message || e).slice(0, 160) }, 502)
  }
  const sent_at = new Date().toISOString()
  await sb.from('volunteer_applications').update({ status: 'accepted', confirmation_sent_at: sent_at }).eq('id', row.id)
  return json({ ok: true, sent_at })
})
