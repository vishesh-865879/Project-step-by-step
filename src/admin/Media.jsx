import { useRef, useState } from 'react'
import { Upload, Copy, Archive, ArchiveRestore, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase.js'
import { useLoad, Btn, PageHead, Err, Drawer, cx, inputCls } from './ui.jsx'

const MAX = 5 * 1024 * 1024 // keep uploads small: free storage quota is limited
export async function uploadMedia(file) {
  if (!file.type.startsWith('image/')) throw new Error('Only image files are allowed.')
  if (file.size > MAX) throw new Error(`${file.name} is larger than 5 MB.`)
  const path = `${Date.now()}-${file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-')}`
  const up = await supabase.storage.from('public-media').upload(path, file, { cacheControl: '31536000', contentType: file.type })
  if (up.error) throw up.error
  const url = supabase.storage.from('public-media').getPublicUrl(path).data.publicUrl
  const { data, error } = await supabase.from('media').insert({ path, url, mime: file.type, size: file.size, alt: '' }).select().single()
  if (error) throw error
  return data
}
function Uploader({ onDone, setErr }) {
  const ref = useRef(); const [busy, setBusy] = useState(false)
  const pick = async (e) => {
    setBusy(true); setErr('')
    try { for (const f of e.target.files) await uploadMedia(f); onDone() } catch (x) { setErr(x.message) }
    setBusy(false); e.target.value = ''
  }
  return (<><input ref={ref} type="file" accept="image/*" multiple hidden onChange={pick} /><Btn onClick={() => ref.current.click()} disabled={busy}><Upload size={16} />{busy ? 'Uploading…' : 'Upload images'}</Btn></>)
}
// Reusable picker for the post editor (cover image / insert into content).
export function MediaPicker({ onPick, onClose }) {
  const [err, setErr] = useState('')
  const { data, reload } = useLoad(() => supabase.from('media').select('*').eq('archived', false).order('created_at', { ascending: false }), [])
  return (
    <Drawer title="Choose an image" onClose={onClose}>
      <div className="mb-4"><Uploader onDone={reload} setErr={setErr} /></div><Err msg={err} />
      <div className="grid grid-cols-3 gap-2">{(data || []).map((m) => <button key={m.id} onClick={() => onPick(m)}><img src={m.url} alt={m.alt} className="aspect-square object-cover rounded-xl" /></button>)}</div>
    </Drawer>
  )
}
export default function Media() {
  const [showArchived, setShow] = useState(false), [err, setErr] = useState(''), [sel, setSel] = useState(null)
  const { data, loading, error, reload } = useLoad(() => supabase.from('media').select('*').eq('archived', showArchived).order('created_at', { ascending: false }), [showArchived])
  const patch = async (id, v) => { const { error } = await supabase.from('media').update(v).eq('id', id); if (error) setErr(error.message); else { reload(); setSel(null) } }
  const del = async (m) => {
    if (!confirm('Delete this image permanently? Posts using it will lose the image.')) return
    await supabase.storage.from('public-media').remove([m.path])
    const { error } = await supabase.from('media').delete().eq('id', m.id)
    if (error) setErr(error.message); else { setSel(null); reload() }
  }
  return (
    <>
      <PageHead title="Media"><Uploader onDone={reload} setErr={setErr} /></PageHead>
      <Err msg={error || err} />
      <div className="flex gap-2 mb-4">{[false, true].map((a) => <button key={String(a)} onClick={() => setShow(a)} className={cx('h-9 px-4 rounded-full text-sm font-semibold border', showArchived === a ? 'bg-plum text-paper border-plum' : 'border-line')}>{a ? 'Archived' : 'Active'}</button>)}</div>
      {loading ? <p className="text-muted">Loading…</p> : !data.length ? <p className="text-muted py-10 text-center">No images yet.</p> : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">{data.map((m) => <button key={m.id} onClick={() => setSel(m)}><img src={m.url} alt={m.alt} loading="lazy" className="aspect-square object-cover rounded-2xl border border-line" /></button>)}</div>
      )}
      {sel && (
        <Drawer title="Image details" onClose={() => setSel(null)}>
          <img src={sel.url} alt={sel.alt} className="rounded-2xl w-full" />
          <label className="block mt-4 text-sm font-semibold">Alt text (describe the photo, helps accessibility)<input className={cx(inputCls, 'mt-1.5 font-normal')} value={sel.alt || ''} onChange={(e) => setSel({ ...sel, alt: e.target.value })} /></label>
          <div className="flex flex-wrap gap-2 mt-4">
            <Btn onClick={() => patch(sel.id, { alt: sel.alt })}>Save alt text</Btn>
            <Btn v="ghost" onClick={() => navigator.clipboard.writeText(sel.url)}><Copy size={16} />Copy URL</Btn>
            <Btn v="ghost" onClick={() => patch(sel.id, { archived: !sel.archived })}>{sel.archived ? <><ArchiveRestore size={16} />Restore</> : <><Archive size={16} />Archive</>}</Btn>
            <Btn v="danger" onClick={() => del(sel)}><Trash2 size={16} />Delete</Btn>
          </div>
        </Drawer>
      )}
    </>
  )
}
