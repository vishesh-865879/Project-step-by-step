// Public form handler. Deploy: supabase functions deploy submit-form --no-verify-jwt
import { createClient } from 'npm:@supabase/supabase-js@2'
import { sendMail } from '../_shared/mailer.ts'

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } })
const s = (v, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)
const oneOf = (v, list) => (list.includes(v) ? v : '')
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('') }

const ROLES = ['teaching', 'listening', 'events', 'creative', 'tech']
const TABLES = { volunteer: 'volunteer_applications', donation: 'donation_pledges' }

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  let b
  try { b = await req.json() } catch { return json({ error: 'Invalid request' }, 400) }
  const type = b.type
  if (!TABLES[type]) return json({ error: 'Unknown form' }, 400)
  if (b.website) return json({ ok: true }) // honeypot: pretend success to bots

  const sb = createClient(Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'))
  const { data: setting } = await sb.from('form_settings').select('is_open, closed_message').eq('key', type).maybeSingle()
  if (setting && !setting.is_open) return json({ error: setting.closed_message }, 403)

  const ip = (req.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim()
  const ip_hash = await sha(ip + (Deno.env.get('IP_SALT') || 'salt'))
  const since = new Date(Date.now() - 3600_000).toISOString()
  const { count } = await sb.from(TABLES[type]).select('id', { count: 'exact', head: true }).eq('ip_hash', ip_hash).gte('created_at', since)
  if ((count ?? 0) >= 5) return json({ error: 'Too many submissions. Please try again later.' }, 429)

  const base = { full_name: s(b.full_name, 120), email: s(b.email, 160).toLowerCase(), phone: s(b.phone, 20), city: s(b.city, 80), consent: b.consent === true, ip_hash }
  if (base.full_name.length < 2) return json({ error: 'Please enter your name.' }, 400)
  if (!emailOk(base.email)) return json({ error: 'Please enter a valid email.' }, 400)
  if (base.phone.replace(/\D/g, '').length < 7) return json({ error: 'Please enter a valid phone number.' }, 400)
  if (!base.consent) return json({ error: 'Please accept the consent checkbox.' }, 400)

  let row
  if (type === 'volunteer') {
    if (b.commitment !== true) return json({ error: 'Please confirm that you are serious about volunteering.' }, 400)
    const role = oneOf(b.role_interest, ROLES)
    if (!role) return json({ error: 'Please choose how you would like to help.' }, 400)
    const details = {}
    if (b.role_details && typeof b.role_details === 'object') {
      for (const [k, v] of Object.entries(b.role_details).slice(0, 8)) details[s(k, 40)] = s(String(v), 200)
    }
    row = { ...base, role_interest: role, role_details: details, age_group: s(b.age_group, 20), availability: s(b.availability, 60), hours_per_week: s(b.hours_per_week, 20), motivation: s(b.motivation, 1000) }
  } else {
    const amount = Number(b.amount)
    if (!(amount >= 1 && amount <= 10_000_000)) return json({ error: 'Please enter a valid amount.' }, 400)
    const donor_type = oneOf(b.donor_type, ['individual', 'corporate', 'trust'])
    const frequency = oneOf(b.frequency, ['one_time', 'monthly'])
    if (!donor_type || !frequency) return json({ error: 'Please complete the form.' }, 400)
    row = { ...base, donor_type, frequency, amount, org_name: s(b.org_name, 160), designation: s(b.designation, 80), purpose: s(b.purpose, 60), wants_80g: b.wants_80g === true, message: s(b.message, 1000) }
  }

  const { error } = await sb.from(TABLES[type]).insert(row)
  if (error) { console.error(error); return json({ error: 'Could not save your response. Please try again.' }, 500) }

  // Alert to the team's Gmail. It runs in the background so the visitor gets an instant reply,
  // and a failure here must never lose the submission.
  const notify = (async () => {
    try {
      const to = Deno.env.get('NOTIFY_EMAIL')
      if (!to) return
      const { ip_hash: _x, consent: _c, ...show } = row
      const lines = Object.entries(show).filter(([, v]) => v !== '' && v != null).map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#6d646b">${esc(k.replace(/_/g, ' '))}</td><td>${esc(typeof v === 'object' ? JSON.stringify(v) : v)}</td></tr>`).join('')
      await sendMail({ to, replyTo: row.email, subject: `New ${type} form: ${row.full_name}`, html: `<h3>New ${type} submission</h3><table>${lines}</table><p>Open the admin dashboard to review it and confirm.</p>` })
    } catch (e) { console.error('notify failed', e) }
  })()
  // EdgeRuntime.waitUntil keeps the function alive until the email is sent, after the reply has gone out.
  if (typeof EdgeRuntime !== 'undefined' && EdgeRuntime.waitUntil) EdgeRuntime.waitUntil(notify)
  else await notify
  return json({ ok: true })
})
