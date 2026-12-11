import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { useLoad, Btn, PageHead, Err, cx, inputCls } from './ui.jsx'
const names = { volunteer: 'Volunteer form', donation: 'Donation form' }
function Row({ f, onSaved }) {
  const [msg, setMsg] = useState(f.closed_message), [err, setErr] = useState(''), [ok, setOk] = useState(false)
  const save = async (values) => {
    const { error } = await supabase.from('form_settings').update(values).eq('key', f.key)
    if (error) setErr(error.message); else { setErr(''); setOk(true); setTimeout(() => setOk(false), 1500); onSaved() }
  }
  return (
    <div className="border border-line rounded-3xl p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div><h2 className="font-serif text-xl">{names[f.key]}</h2><p className="text-sm text-muted">{f.is_open ? 'Accepting responses' : 'Closed to the public'}</p></div>
        <button role="switch" aria-checked={f.is_open} aria-label={`Toggle ${names[f.key]}`} onClick={() => save({ is_open: !f.is_open })}
          className={cx('w-14 h-8 rounded-full p-1 transition-colors', f.is_open ? 'bg-evergreen' : 'bg-line')}><span className={cx('block w-6 h-6 rounded-full bg-paper transition-transform', f.is_open && 'translate-x-6')} /></button>
      </div>
      <Err msg={err} />
      <label className="block text-sm font-semibold">Message shown when closed<textarea className={cx(inputCls, 'h-20 py-2 mt-1.5 font-normal')} value={msg} onChange={(e) => setMsg(e.target.value)} /></label>
      <Btn v="ghost" onClick={() => save({ closed_message: msg })}>{ok ? 'Saved' : 'Save message'}</Btn>
    </div>
  )
}
export default function FormsAdmin() {
  const { data, loading, error, reload } = useLoad(() => supabase.from('form_settings').select('*').order('key'), [])
  return (<><PageHead title="Forms" /><Err msg={error} />{loading ? <p className="text-muted">Loading…</p> : <div className="space-y-4">{data.map((f) => <Row key={f.key} f={f} onSaved={reload} />)}</div>}</>)
}
