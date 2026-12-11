import { useState } from 'react'
import { Download, Archive, ArchiveRestore, Trash2, Phone, MessageCircle, MailCheck } from 'lucide-react'
import { supabase } from '../lib/supabase.js'
import { useLoad, Btn, Badge, PageHead, Err, Drawer, cx, inputCls } from './ui.jsx'
const CFG = {
  volunteer: { table: 'volunteer_applications', title: 'Volunteer applications', statuses: ['new', 'in_review', 'accepted', 'declined', 'archived'] },
  donation: { table: 'donation_pledges', title: 'Donation pledges', statuses: ['new', 'contacted', 'completed', 'archived'] },
}
const HIDE = ['id', 'ip_hash', 'notes', 'status', 'role_details', 'confirmation_sent_at']
const label = (k) => k.replace(/_/g, ' ')
// Indian numbers: 10 digits get the 91 country code for WhatsApp links.
const waNumber = (p = '') => { const d = p.replace(/\D/g, ''); return d.length === 10 ? `91${d}` : d.length === 11 && d.startsWith('0') ? `91${d.slice(1)}` : d }

export default function Submissions({ kind }) {
  const cfg = CFG[kind]
  const [filter, setFilter] = useState('active'), [q, setQ] = useState(''), [sel, setSel] = useState(null), [err, setErr] = useState(''), [sending, setSending] = useState(false)
  const { data, loading, error, reload } = useLoad(() => supabase.from(cfg.table).select('*').order('created_at', { ascending: false }), [kind])
  const rows = (data || []).filter((r) => (filter === 'all' || (filter === 'archived') === (r.status === 'archived')) && (!q || JSON.stringify(r).toLowerCase().includes(q.toLowerCase())))
  const patch = async (id, values) => { const { error } = await supabase.from(cfg.table).update(values).eq('id', id); if (error) setErr(error.message); else { setErr(''); reload(); setSel((s) => (s ? { ...s, ...values } : s)) } }
  const del = async (id) => { if (!confirm('Delete permanently? This cannot be undone.')) return; const { error } = await supabase.from(cfg.table).delete().eq('id', id); if (error) setErr(error.message); else { setSel(null); reload() } }
  const sendConfirmation = async () => {
    const again = !!sel.confirmation_sent_at
    const ask = again ? 'A thank-you email was already sent. Send it again?' : `Confirm this volunteer and send the thank-you email to ${sel.email}?`
    if (!window.confirm(ask)) return
    setSending(true); setErr('')
    const { data: res, error } = await supabase.functions.invoke('send-thank-you', { body: { id: sel.id, force: again } })
    setSending(false)
    if (error) { let m = 'Could not send the email.'; try { m = (await error.context.json()).error || m } catch { /* keep default */ } return setErr(m) }
    reload(); setSel((s) => ({ ...s, status: 'accepted', confirmation_sent_at: res.sent_at }))
  }
  const exportCsv = () => {
    if (!rows.length) return
    const cols = Object.keys(rows[0]).filter((c) => c !== 'ip_hash')
    const cell = (v) => `"${String(typeof v === 'object' && v ? JSON.stringify(v) : v ?? '').replace(/"/g, '""')}"`
    const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `${kind}-${new Date().toISOString().slice(0, 10)}.csv`; a.click()
  }
  return (
    <>
      <PageHead title={cfg.title}><Btn v="ghost" onClick={exportCsv}><Download size={16} />Export CSV</Btn></PageHead>
      <Err msg={error || err} />
      <div className="flex flex-wrap gap-2 mb-4">
        {['active', 'archived', 'all'].map((f) => <button key={f} onClick={() => setFilter(f)} className={cx('h-9 px-4 rounded-full text-sm font-semibold capitalize border', filter === f ? 'bg-plum text-paper border-plum' : 'border-line')}>{f}</button>)}
        <input className={cx(inputCls, 'h-9 flex-1 min-w-[160px]')} placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {loading ? <p className="text-muted">Loading…</p> : !rows.length ? <p className="text-muted py-10 text-center">Nothing here yet.</p> : (
        <ul className="divide-y divide-line border border-line rounded-3xl overflow-hidden">
          {rows.map((r) => (
            <li key={r.id}><button onClick={() => { setErr(''); setSel(r) }} className="w-full flex items-center justify-between gap-3 p-4 text-left hover:bg-sand">
              <div className="min-w-0"><div className="font-semibold truncate">{r.full_name}</div><div className="text-sm text-muted truncate">{kind === 'volunteer' ? r.role_interest : `₹${Number(r.amount).toLocaleString('en-IN')} · ${r.frequency.replace('_', ' ')}`} · {new Date(r.created_at).toLocaleDateString()}</div></div>
              <Badge s={r.status} />
            </button></li>
          ))}
        </ul>
      )}
      {sel && (
        <Drawer title={sel.full_name} onClose={() => setSel(null)}>
          <Err msg={err} />
          <div className="flex flex-wrap gap-2 mb-5">
            <a href={`tel:${sel.phone}`} className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-line text-sm font-semibold hover:border-plum"><Phone size={16} />Call</a>
            <a href={`https://wa.me/${waNumber(sel.phone)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-line text-sm font-semibold hover:border-plum"><MessageCircle size={16} />WhatsApp</a>
          </div>
          <dl className="space-y-2 text-sm">
            {Object.entries(sel).filter(([k, v]) => !HIDE.includes(k) && v !== '' && v != null).map(([k, v]) => (
              <div key={k} className="grid grid-cols-3 gap-2"><dt className="text-muted capitalize">{label(k)}</dt><dd className="col-span-2 break-words">{String(v)}</dd></div>
            ))}
            {sel.role_details && Object.entries(sel.role_details).map(([k, v]) => <div key={k} className="grid grid-cols-3 gap-2"><dt className="text-muted capitalize">{label(k)}</dt><dd className="col-span-2 break-words">{v}</dd></div>)}
          </dl>
          {kind === 'volunteer' && (
            <div className="mt-6 rounded-2xl bg-sand p-4 space-y-3">
              <p className="text-sm font-semibold">Confirmation</p>
              <p className="text-sm text-muted">{sel.confirmation_sent_at ? `Thank-you email sent on ${new Date(sel.confirmation_sent_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}.` : 'No email sent yet. Confirming sends the same thank-you message to every volunteer and marks this application as accepted.'}</p>
              <Btn onClick={sendConfirmation} disabled={sending}><MailCheck size={16} />{sending ? 'Sending…' : sel.confirmation_sent_at ? 'Send again' : 'Confirm and send thank-you email'}</Btn>
            </div>
          )}
          <div className="mt-6 space-y-3">
            <select className={inputCls} value={sel.status} onChange={(e) => patch(sel.id, { status: e.target.value })}>{cfg.statuses.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select>
            <textarea className={cx(inputCls, 'h-28 py-2')} placeholder="Private notes" value={sel.notes || ''} onChange={(e) => setSel({ ...sel, notes: e.target.value })} />
            <div className="flex flex-wrap gap-2">
              <Btn onClick={() => patch(sel.id, { notes: sel.notes })}>Save notes</Btn>
              {sel.status === 'archived' ? <Btn v="ghost" onClick={() => patch(sel.id, { status: 'new' })}><ArchiveRestore size={16} />Restore</Btn> : <Btn v="ghost" onClick={() => patch(sel.id, { status: 'archived' })}><Archive size={16} />Archive</Btn>}
              <Btn v="danger" onClick={() => del(sel.id)}><Trash2 size={16} />Delete</Btn>
            </div>
          </div>
        </Drawer>
      )}
    </>
  )
}
