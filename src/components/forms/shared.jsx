import { useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { getFormOpen, submitForm } from '../../lib/forms.js'
export const inp = 'w-full h-12 rounded-xl border border-line bg-paper px-4 text-base focus:border-plum outline-none'
export const Field = ({ label, hint, children }) => (<label className="block"><span className="text-sm font-semibold">{label}</span><div className="mt-1.5">{children}</div>{hint && <span className="block text-xs text-muted mt-1">{hint}</span>}</label>)
export function Chips({ options, value, onChange, label }) {
  return (<div role="group" aria-label={label} className="flex flex-wrap gap-2">{options.map(([v, l]) => (
    <button type="button" key={v} aria-pressed={value === v} onClick={() => onChange(v)} className={`h-10 px-4 rounded-full border text-sm font-semibold ${value === v ? 'bg-plum border-plum text-paper' : 'bg-paper border-line hover:border-plum'}`}>{l}</button>))}</div>)
}
export const Select = ({ options, ...p }) => (<select className={inp} {...p}><option value="">Select</option>{options.map((o) => <option key={o}>{o}</option>)}</select>)
// Handles open/closed status, submit state, and the success screen for both forms.
export function useFormFlow(type) {
  const [status, setStatus] = useState({ open: true }), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [done, setDone] = useState(false)
  useEffect(() => { getFormOpen(type).then(setStatus) }, [type])
  const send = async (payload) => { setBusy(true); setErr(''); const r = await submitForm(type, payload); setBusy(false); r.ok ? setDone(true) : setErr(r.error) }
  return { status, busy, err, done, send, setErr }
}
export const Honeypot = () => (<input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />)
export const Done = ({ text }) => (<div className="py-10 text-center"><CheckCircle2 className="mx-auto text-ok" size={44} /><h3 className="font-serif text-2xl mt-4">Thank you</h3><p className="text-muted mt-2">{text}</p></div>)
export const Closed = ({ message }) => (<div className="py-10 text-center"><h3 className="font-serif text-2xl">Currently closed</h3><p className="text-muted mt-2">{message}</p></div>)
export const Consent = ({ checked, onChange, text }) => (<label className="flex gap-3 items-start text-sm text-muted"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 w-4 h-4 accent-plum" /><span>{text}</span></label>)
export const Submit = ({ busy, children }) => (<button disabled={busy} className="w-full h-12 rounded-full bg-plum text-paper font-semibold hover:bg-ink transition-colors disabled:opacity-60">{busy ? 'Sending…' : children}</button>)
export const ErrBox = ({ msg }) => (msg ? <p role="alert" className="rounded-xl bg-err/10 text-err text-sm px-4 py-3">{msg}</p> : null)
