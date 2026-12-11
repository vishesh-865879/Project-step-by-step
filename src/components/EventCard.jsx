import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import Img from './Img.jsx'
import { tones } from './PostCard.jsx'
import { fmtTime } from '../lib/events.js'

export default function EventCard({ e, i = 0, past = false, className = '' }) {
  const d = new Date(e.starts_at)
  return (
    <Link to={`/events/${e.slug}`} className={`group block ${className}`}>
      <div className="relative overflow-hidden rounded-2xl">
        <Img data={{ src: e.cover_url || '', alt: '' }} tone={tones[i % tones.length]} className="w-full aspect-[16/11] transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute left-3 top-3 rounded-xl bg-paper text-center px-3 py-2 leading-none shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wide text-plum">{d.toLocaleString('en-IN', { month: 'short' })}</div>
          <div className="font-serif text-2xl mt-0.5">{d.getDate()}</div>
        </div>
        {e.status === 'cancelled' && <span className="absolute right-3 top-3 rounded-full bg-err text-paper text-xs font-semibold px-3 py-1">Cancelled</span>}
      </div>
      <h3 className="font-serif text-xl leading-snug mt-4 group-hover:text-plum transition-colors">{e.title}</h3>
      <p className="text-sm text-muted mt-1.5 flex items-center gap-1.5"><MapPin size={14} className="shrink-0" /><span className="truncate">{fmtTime(e.starts_at)}{e.venue ? ` · ${e.venue}` : ''}</span></p>
      {past && e.attendees > 0 && <p className="text-sm font-semibold text-evergreen mt-2">{e.attendees} people joined</p>}
      {past && e.summary && <p className="text-sm text-muted mt-1 line-clamp-2">{e.summary}</p>}
    </Link>
  )
}
