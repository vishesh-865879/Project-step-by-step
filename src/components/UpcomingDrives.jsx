import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import EventCard from './EventCard.jsx'
import { useEvents, splitEvents } from '../lib/events.js'

// Home page section. Shows the next drives, or recent ones as proof. Renders nothing if there are none.
export default function UpcomingDrives() {
  const { events, loading } = useEvents()
  if (loading) return null
  const { upcoming, past } = splitEvents(events)
  const list = upcoming.length ? upcoming.slice(0, 3) : past.slice(0, 3)
  if (!list.length) return null
  return (
    <section id="drives" className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <div className="flex items-end justify-between gap-4 mb-10">
        <h2 className="font-serif font-light text-4xl md:text-5xl tracking-tight">{upcoming.length ? 'Upcoming drives' : 'Recent drives'}</h2>
        <Link to="/events" className="inline-flex items-center gap-2 text-plum font-semibold shrink-0">All drives <ArrowRight size={16} /></Link>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">{list.map((e, i) => <EventCard key={e.id} e={e} i={i} past={!upcoming.length} />)}</div>
    </section>
  )
}
