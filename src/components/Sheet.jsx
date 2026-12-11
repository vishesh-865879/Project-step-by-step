import { useEffect } from 'react'
import { X } from 'lucide-react'
import VolunteerForm from './forms/VolunteerForm.jsx'
import DonationForm from './forms/DonationForm.jsx'
// Bottom sheet on phones, centred dialog on larger screens.
export default function Sheet({ mode, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    document.body.style.overflow = mode ? 'hidden' : ''
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [mode])
  if (!mode) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink/50" onClick={onClose} />
      <div className="sheet-in relative w-full md:max-w-lg bg-paper rounded-t-3xl md:rounded-3xl p-6 shadow-2xl max-h-[92dvh] overflow-y-auto" style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom))' }}>
        <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 p-2 text-muted hover:text-ink"><X size={22} /></button>
        {mode === 'volunteer' ? <VolunteerForm /> : <DonationForm />}
      </div>
    </div>
  )
}
