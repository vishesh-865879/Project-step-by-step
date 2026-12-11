import { useState } from 'react'
import { Plus, Bold, Italic, Heading2, List, Link2, ImagePlus, Eye, Pencil, Archive, Trash2, ArrowLeft } from 'lucide-react'
import { supabase } from '../lib/supabase.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { renderMd } from '../lib/md.js'
import { MediaPicker } from './Media.jsx'
import { useLoad, Btn, Badge, PageHead, Err, cx, inputCls } from './ui.jsx'

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const blank = { title: '', slug: '', excerpt: '', content: '', cover_url: '', status: 'draft' }

function Editor({ initial, onBack }) {
  const { session } = useAuth()
  const [p, setP] = useState(initial), [slugTouched, setTouched] = useState(!!initial.id), [preview, setPreview] = useState(false)
  const [picker, setPicker] = useState(null), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [saved, setSaved] = useState('')
  const set = (k, v) => setP((x) => ({ ...x, [k]: v }))
  const wrap = (a, b = a) => {
    const el = document.getElementById('body'), s = el.selectionStart, e = el.selectionEnd
    set('content', p.content.slice(0, s) + a + (p.content.slice(s, e) || 'text') + b + p.content.slice(e))
  }
  const line = (prefix) => set('content', p.content + (p.content ? '\n\n' : '') + prefix)
  const save = async (status = p.status) => {
    if (!p.title.trim() || !p.slug.trim()) return setErr('Title and slug are required.')
    setBusy(true); setErr('')
    const row = { title: p.title.trim(), slug: p.slug, excerpt: p.excerpt, content: p.content, cover_url: p.cover_url || null, status }
    if (status === 'published' && !p.published_at) row.published_at = new Date().toISOString()
    const q = p.id ? supabase.from('posts').update(row).eq('id', p.id).select().single() : supabase.from('posts').insert({ ...row, author_id: session.user.id }).select().single()
    const { data, error } = await q
    setBusy(false)
    if (error) return setErr(error.code === '23505' ? 'That slug is already used. Change it.' : error.message)
    setP(data); setSaved(status === 'published' ? 'Published' : 'Saved'); setTimeout(() => setSaved(''), 1800)
  }
  const del = async () => { if (!confirm('Delete this post permanently?')) return; const { error } = await supabase.from('posts').delete().eq('id', p.id); if (error) setErr(error.message); else onBack() }
  const tools = [[Bold, () => wrap('**'), 'Bold'], [Italic, () => wrap('*'), 'Italic'], [Heading2, () => line('## Heading'), 'Heading'], [List, () => line('- item'), 'List'], [Link2, () => wrap('[', '](https://)'), 'Link'], [ImagePlus, () => setPicker('body'), 'Insert image']]
  return (
    <>
      <PageHead title={p.id ? 'Edit post' : 'New post'}>
        <Btn v="ghost" onClick={onBack}><ArrowLeft size={16} />Back</Btn>
        {saved && <span className="self-center text-sm text-evergreen font-semibold">{saved}</span>}
      </PageHead>
      <Err msg={err} />
      <div className="space-y-4">
        <input className={cx(inputCls, 'h-14 text-xl font-serif')} placeholder="Post title" value={p.title} onChange={(e) => { set('title', e.target.value); if (!slugTouched) set('slug', slugify(e.target.value)) }} />
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="text-sm font-semibold">Slug (web address)<input className={cx(inputCls, 'mt-1.5 font-normal')} value={p.slug} onChange={(e) => { setTouched(true); set('slug', slugify(e.target.value)) }} /></label>
          <div className="text-sm font-semibold">Cover image
            <div className="mt-1.5 flex items-center gap-3">{p.cover_url && <img src={p.cover_url} alt="" className="w-14 h-11 object-cover rounded-lg" />}<Btn v="ghost" onClick={() => setPicker('cover')}>{p.cover_url ? 'Change' : 'Choose'}</Btn>{p.cover_url && <button className="text-sm text-muted underline font-normal" onClick={() => set('cover_url', '')}>Remove</button>}</div>
          </div>
        </div>
        <label className="block text-sm font-semibold">Short summary<textarea className={cx(inputCls, 'h-20 py-2 mt-1.5 font-normal')} maxLength={240} value={p.excerpt || ''} onChange={(e) => set('excerpt', e.target.value)} /></label>
        <div className="border border-line rounded-2xl overflow-hidden">
          <div className="flex items-center gap-1 p-2 border-b border-line bg-sand flex-wrap">
            {tools.map(([Icon, fn, l]) => <button key={l} onClick={fn} disabled={preview} aria-label={l} title={l} className="p-2 rounded-lg hover:bg-paper disabled:opacity-40"><Icon size={18} /></button>)}
            <button onClick={() => setPreview(!preview)} className="ml-auto flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-paper">{preview ? <><Pencil size={15} />Edit</> : <><Eye size={15} />Preview</>}</button>
          </div>
          {preview ? <div className="prose-sbs p-5 min-h-[320px]" dangerouslySetInnerHTML={{ __html: renderMd(p.content) }} />
            : <textarea id="body" className="w-full min-h-[320px] p-4 bg-paper outline-none text-[15px] leading-relaxed" placeholder="Write your story. Use the toolbar for headings, lists, links and images." value={p.content} onChange={(e) => set('content', e.target.value)} />}
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <Badge s={p.status} />
          <Btn v="ghost" disabled={busy} onClick={() => save(p.status === 'published' ? 'published' : 'draft')}>Save</Btn>
          {p.status !== 'published' && <Btn disabled={busy} onClick={() => save('published')}>Publish</Btn>}
          {p.status === 'published' && <Btn v="ghost" disabled={busy} onClick={() => save('draft')}>Unpublish</Btn>}
          {p.id && p.status !== 'archived' && <Btn v="ghost" disabled={busy} onClick={() => save('archived')}><Archive size={16} />Archive</Btn>}
          {p.id && <Btn v="danger" onClick={del}><Trash2 size={16} />Delete</Btn>}
        </div>
      </div>
      {picker && <MediaPicker onClose={() => setPicker(null)} onPick={(m) => { picker === 'cover' ? set('cover_url', m.url) : set('content', `${p.content}\n\n![${m.alt || ''}](${m.url})`); setPicker(null) }} />}
    </>
  )
}
export default function Posts() {
  const [filter, setFilter] = useState('all'), [editing, setEditing] = useState(null)
  const { data, loading, error, reload } = useLoad(() => supabase.from('posts').select('*').order('updated_at', { ascending: false }), [])
  if (editing) return <Editor initial={editing} onBack={() => { setEditing(null); reload() }} />
  const rows = (data || []).filter((r) => (filter === 'all' ? r.status !== 'archived' : r.status === filter))
  return (
    <>
      <PageHead title="Posts"><Btn onClick={() => setEditing(blank)}><Plus size={16} />New post</Btn></PageHead>
      <Err msg={error} />
      <div className="flex gap-2 mb-4 flex-wrap">{[['all', 'Active'], ['draft', 'Drafts'], ['published', 'Published'], ['archived', 'Archived']].map(([k, l]) => <button key={k} onClick={() => setFilter(k)} className={cx('h-9 px-4 rounded-full text-sm font-semibold border', filter === k ? 'bg-plum text-paper border-plum' : 'border-line')}>{l}</button>)}</div>
      {loading ? <p className="text-muted">Loading…</p> : !rows.length ? <p className="text-muted py-10 text-center">No posts here yet.</p> : (
        <ul className="divide-y divide-line border border-line rounded-3xl overflow-hidden">{rows.map((r) => (
          <li key={r.id}><button onClick={() => setEditing(r)} className="w-full flex items-center justify-between gap-3 p-4 text-left hover:bg-sand">
            <div className="min-w-0"><div className="font-semibold truncate">{r.title}</div><div className="text-sm text-muted">/{r.slug} · updated {new Date(r.updated_at).toLocaleDateString()}</div></div><Badge s={r.status} />
          </button></li>
        ))}</ul>
      )}
    </>
  )
}
