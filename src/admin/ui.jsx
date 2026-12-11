import { useEffect, useState, useCallback } from 'react'
import { X } from 'lucide-react'
export const cx = (...a) => a.filter(Boolean).join(' ')
export const inputCls = 'w-full h-11 rounded-xl border border-line bg-paper px-3 text-sm focus:border-plum outline-none'
export function useLoad(fn, deps = []) {
  const [s, setS] = useState({ data: null, loading: true, error: null })
  const run = useCallback(async () => {
    setS((p) => ({ ...p, loading: true }))
    const r = await fn()
    setS({ data: r.data, loading: false, error: r.error?.message || null })
  }, deps)
  useEffect(() => { run() }, [run])
  return { ...s, reload: run }
}
export const Btn = ({ v = 'solid', className = '', ...p }) => (
  <button className={cx('inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full text-sm font-semibold transition-colors disabled:opacity-50',
    v === 'solid' && 'bg-plum text-paper hover:bg-ink', v === 'ghost' && 'border border-line hover:border-plum', v === 'danger' && 'border border-err/40 text-err hover:bg-err/10', className)} {...p} />
)
const tone = { new: 'bg-apricot/50', in_review: 'bg-lilac/40', contacted: 'bg-lilac/40', accepted: 'bg-sage/50', completed: 'bg-sage/50', published: 'bg-sage/50', declined: 'bg-err/20', draft: 'bg-chiffon', archived: 'bg-line' }
export const Badge = ({ s }) => <span className={cx('text-xs font-semibold px-2.5 py-1 rounded-full capitalize', tone[s] || 'bg-chiffon')}>{String(s).replace('_', ' ')}</span>
export const PageHead = ({ title, children }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 mb-6"><h1 className="font-serif text-3xl">{title}</h1><div className="flex flex-wrap gap-2">{children}</div></div>
)
export const Err = ({ msg }) => (msg ? <p className="rounded-xl bg-err/10 text-err text-sm px-4 py-3 mb-4">{msg}</p> : null)
export function Drawer({ title, onClose, children }) {
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k) }, [])
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div className="sheet-in relative w-full max-w-lg bg-paper h-full overflow-y-auto p-6" style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom))' }}>
        <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 p-2 text-muted"><X size={22} /></button>
        <h2 className="font-serif text-2xl pr-10 mb-5">{title}</h2>{children}
      </div>
    </div>
  )
}
