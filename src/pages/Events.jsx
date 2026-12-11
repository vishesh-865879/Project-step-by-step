import { useEvents, splitEvents } from '../lib/events.js'
import SiteShell, { useSheet } from '../components/SiteShell.jsx'
import EventCard from '../components/EventCard.jsx'
import CtaBand from '../components/CtaBand.jsx'

function Content() {
  const open = useSheet()
  const { events, loading } = useEvents()
  const { upcoming, past } = splitEvents(events)
  return (
    <main>
      <section className="mx-auto max-w-6xl px-5 pt-10 md:pt-14">
        <p className="text-sm font-semibold tracking-wide uppercase text-evergreen">Drives and events</p>
        <h1 className="font-serif font-light text-[clamp(2.4rem,6vw,4.4rem)] leading-[1.05] tracking-tight mt-3 max-w-3xl">Come and take a step with us.</h1>
        <p className="mt-4 text-lg text-muted max-w-xl leading-relaxed">Every drive is open to volunteers and supporters. Find one near you, see where it happens, and join.</p>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-14">
        <h2 className="font-serif text-3xl mb-6">Upcoming</h2>
        {loading ? <p className="text-muted">Loading…</p> : upcoming.length ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">{upcoming.map((e, i) => <EventCard key={e.id} e={e} i={i} />)}</div>
        ) : (
          <div className="rounded-3xl bg-sand p-8 md:p-12 text-center">
            <p className="font-serif text-2xl">No drives are scheduled right now.</p>
            <p className="text-muted mt-2 max-w-md mx-auto">Become a volunteer and we will tell you first when the next one is announced.</p>
            <button onClick={() => open('volunteer')} className="mt-6 h-12 px-7 rounded-full bg-plum text-paper font-semibold hover:bg-ink transition-colors">Join as a volunteer</button>
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pt-20">
          <h2 className="font-serif text-3xl">Recent drives</h2>
          <p className="text-muted text-sm mt-1 mb-6">What we did, where, and who showed up.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">{past.map((e, i) => <EventCard key={e.id} e={e} i={i} past />)}</div>
        </section>
      )}
      <div className="pt-24"><CtaBand /></div>
    </main>
  )
}
export default function Events() { return <SiteShell><Content /></SiteShell> }
