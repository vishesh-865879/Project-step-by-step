import { useState } from 'react'
import { Plus, ArrowLeft, ImagePlus, Trash2, ExternalLink } from 'lucide-react'
import { supabase } from '../lib/supabase.js'
import { MediaPicker } from './Media.jsx'
import { isUpcoming } from '../lib/events.js'
import { useLoad, Btn, Badge, PageHead, Err, cx, inputCls } from './ui.jsx'

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const pad = (n) => String(n).padStart(2, '0')
const toLocal = (iso) => { if (!iso) return ''; const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}` }
const blank = { title: '', slug: '', summary: '', description: '', starts_at: '', ends_at: '', venue: '', location_url: '', cover_url: '', status: 'draft', recap: '', attendees: '' }
const prep = (e) => ({ ...e, starts_at: toLocal(e.starts_at), ends_at: toLocal(e.ends_at), attendees: e.attendees ?? '', location_url: e.location_url || '', cover_url: e.cover_url || '' })
const Label = ({ t, children }) => <label className="block text-sm font-semibold">{t}<div className="mt-1.5 font-normal">{children}</div></label>

function Editor({ initial, onBack }) {
  const [p, setP] = useState(initial), [touched, setTouched] = useState(!!initial.id), [picker, setPicker] = useState(null)
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false), [saved, setSaved] = useState(false)
  const set = (k, v) => setP((x) => ({ ...x, [k]: v }))
  const save = async () => {
    if (!p.title.trim() || !p.slug || !p.starts_at) return setErr('Title, slug and start date and time are required.')
    if (p.ends_at && new Date(p.ends_at) <= new Date(p.starts_at)) return setErr('The end time must be after the start time.')
    setBusy(true); setErr('')
    const row = {
      title: p.title.trim(), slug: p.slug, summary: p.summary, description: p.description, venue: p.venue, status: p.status, recap: p.recap,
      starts_at: new Date(p.starts_at).toISOString(), ends_at: p.ends_at ? new Date(p.ends_at).toISOString() : null,
      location_url: p.location_url || null, cover_url: p.cover_url || null, attendees: p.attendees === '' ? null : Number(p.attendees),
    }
    const q = p.id ? supabase.from('events').update(row).eq('id', p.id).select().single() : supabase.from('events').insert(row).select().single()
    const { data, error } = await q
    setBusy(false)
    if (error) return setErr(error.code === '23505' ? 'That slug is already used. Change it.' : error.message)
    setP(prep(data)); setSaved(true); setTimeout(() => setSaved(false), 1800)
  }
  const del = async () => { if (!confirm('Delete this drive permanently?')) return; const { error } = await supabase.from('events').delete().eq('id', p.id); if (error) setErr(error.message); else onBack() }
  return (
    <>
      <PageHead title={p.id ? 'Edit drive' : 'New drive'}><Btn v="ghost" onClick={onBack}><ArrowLeft size={16} />Back</Btn>{saved && <span className="self-center text-sm text-evergreen font-semibold">Saved</span>}</PageHead>
      <Err msg={err} />
      <div className="space-y-4">
        <input className={cx(inputCls, 'h-14 text-xl font-serif')} placeholder="Drive title" value={p.title} onChange={(e) => { set('title', e.target.value); if (!touched) set('slug', slugify(e.target.value)) }} />
        <div className="grid sm:grid-cols-2 gap-3">
          <Label t="Starts"><input type="datetime-local" className={inputCls} value={p.starts_at} onChange={(e) => set('starts_at', e.target.value)} /></Label>
          <Label t="Ends (optional)"><input type="datetime-local" className={inputCls} value={p.ends_at} onChange={(e) => set('ends_at', e.target.value)} /></Label>
          <Label t="Venue"><input className={inputCls} placeholder="e.g. Govt. School, Vrindavan" value={p.venue} onChange={(e) => set('venue', e.target.value)} /></Label>
          <Label t="Google Maps location link">
            <div className="flex gap-2"><input className={inputCls} placeholder="https://maps.app.goo.gl/…" value={p.location_url} onChange={(e) => set('location_url', e.target.value)} />
              {p.location_url && <a href={p.location_url} target="_blank" rel="noopener noreferrer" aria-label="Test link" className="h-11 w-11 shrink-0 grid place-items-center rounded-xl border border-line"><ExternalLink size={16} /></a>}</div>
          </Label>
          <Label t="Slug (web address)"><input className={inputCls} value={p.slug} onChange={(e) => { setTouched(true); set('slug', slugify(e.target.value)) }} /></Label>
          <Label t="Status">
            <select className={inputCls} value={p.status} onChange={(e) => set('status', e.target.value)}>
              <option value="draft">Draft (hidden)</option><option value="published">Published</option><option value="cancelled">Cancelled (shown as cancelled)</option><option value="archived">Archived (hidden)</option>
            </select>
          </Label>
        </div>
        <Label t="Cover image">
          <div className="flex items-center gap-3">{p.cover_url && <img src={p.cover_url} alt="" className="w-16 h-12 object-cover rounded-lg" />}<Btn v="ghost" onClick={() => setPicker('cover')}>{p.cover_url ? 'Change' : 'Choose'}</Btn>{p.cover_url && <button className="text-sm text-muted underline" onClick={() => set('cover_url', '')}>Remove</button>}</div>
        </Label>
        <Label t="Short summary"><textarea className={cx(inputCls, 'h-20 py-2')} maxLength={240} value={p.summary || ''} onChange={(e) => set('summary', e.target.value)} /></Label>
        <Label t="Details (what to expect, what to bring). Formatting: ## heading, **bold**, - list"><textarea className={cx(inputCls, 'h-40 py-2')} value={p.description || ''} onChange={(e) => set('description', e.target.value)} /></Label>
        <div className="rounded-2xl bg-sand p-5 space-y-4">
          <p className="text-sm font-semibold">After the drive (shown publicly once it is over: this is your proof)</p>
          <Label t="People who joined"><input type="number" min="0" className={inputCls} value={p.attendees} onChange={(e) => set('attendees', e.target.value)} /></Label>
          <Label t="What happened">
            <textarea className={cx(inputCls, 'h-36 py-2')} value={p.recap || ''} onChange={(e) => set('recap', e.target.value)} />
            <Btn v="ghost" className="mt-2" onClick={() => setPicker('recap')}><ImagePlus size={16} />Add a photo</Btn>
          </Label>
        </div>
        <div className="flex flex-wrap gap-2 items-center"><Badge s={p.status} /><Btn disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save'}</Btn>{p.id && <Btn v="danger" onClick={del}><Trash2 size={16} />Delete</Btn>}</div>
      </div>
      {picker && <MediaPicker onClose={() => setPicker(null)} onPick={(m) => { picker === 'cover' ? set('cover_url', m.url) : set('recap', `${p.recap || ''}\n\n![${m.alt || ''}](${m.url})`); setPicker(null) }} />}
    </>
  )
}

export default function Events() {
  const [filter, setFilter] = useState('upcoming'), [editing, setEditing] = useState(null)
  const { data, loading, error, reload } = useLoad(() => supabase.from('events').select('*').order('starts_at', { ascending: false }), [])
  if (editing) return <Editor initial={editing} onBack={() => { setEditing(null); reload() }} />
  const rows = (data || []).filter((e) => (filter === 'upcoming' ? ['published', 'cancelled'].includes(e.status) && isUpcoming(e) : filter === 'past' ? ['published', 'cancelled'].includes(e.status) && !isUpcoming(e) : e.status === filter))
  return (
    <>
      <PageHead title="Drives and events"><Btn onClick={() => setEditing(blank)}><Plus size={16} />New drive</Btn></PageHead>
      <Err msg={error} />
      <div className="flex gap-2 mb-4 flex-wrap">{[['upcoming', 'Upcoming'], ['past', 'Past'], ['draft', 'Drafts'], ['archived', 'Archived']].map(([k, l]) => <button key={k} onClick={() => setFilter(k)} className={cx('h-9 px-4 rounded-full text-sm font-semibold border', filter === k ? 'bg-plum text-paper border-plum' : 'border-line')}>{l}</button>)}</div>
      {loading ? <p className="text-muted">Loading…</p> : !rows.length ? <p className="text-muted py-10 text-center">Nothing here yet.</p> : (
        <ul className="divide-y divide-line border border-line rounded-3xl overflow-hidden">{rows.map((e) => (
          <li key={e.id}><button onClick={() => setEditing(prep(e))} className="w-full flex items-center justify-between gap-3 p-4 text-left hover:bg-sand">
            <div className="min-w-0"><div className="font-semibold truncate">{e.title}</div><div className="text-sm text-muted">{new Date(e.starts_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}{e.venue ? ` · ${e.venue}` : ''}</div></div><Badge s={e.status} />
          </button></li>
        ))}</ul>
      )}
    </>
  )
}
