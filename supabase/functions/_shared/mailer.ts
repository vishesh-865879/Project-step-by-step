// One place for sending email.
// - If APPS_SCRIPT_URL is set: sends through your own Gmail via Google Apps Script (free, can email anyone).
// - Otherwise uses Resend (without a verified domain it can only email your own address).
export async function sendMail({ to, subject, html, replyTo }) {
  const script = Deno.env.get('APPS_SCRIPT_URL')
  if (script) {
    const res = await fetch(script, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      redirect: 'follow',
      body: JSON.stringify({ secret: Deno.env.get('APPS_SCRIPT_SECRET'), to, subject, html, replyTo, fromName: Deno.env.get('FROM_NAME') || 'Project Step By Step' }),
    })
    const text = await res.text()
    let ok = res.ok
    try { ok = ok && JSON.parse(text).ok !== false } catch { ok = false }
    if (!ok) throw new Error('Apps Script mail failed: ' + text.slice(0, 200))
    return
  }
  const key = Deno.env.get('RESEND_API_KEY')
  if (!key) throw new Error('No mail provider is configured')
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: Deno.env.get('FROM_EMAIL') || 'onboarding@resend.dev', to: [to], reply_to: replyTo, subject, html }),
  })
  if (!r.ok) throw new Error('Resend failed: ' + (await r.text()).slice(0, 200))
}
