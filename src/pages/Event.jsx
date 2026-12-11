import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarPlus, MapPin, Clock, ExternalLink, Share2 } from 'lucide-react'
import SiteShell, { useSheet } from '../components/SiteShell.jsx'
import CtaBand from '../components/CtaBand.jsx'
import { useEvent, isUpcoming, fmtDay, fmtTime, downloadIcs } from '../lib/events.js'
import { renderMd } from '../lib/md.js'

const btn = 'inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full font-semibold transition-colors'
function Content() {
  const { slug } = useParams()
  const open = useSheet()
  const { event: e, loading } = useEvent(slug)
  useEffect(() => { if (e) document.title = `${e.title} | Step By Step` }, [e])
  const share = async () => {
    const url = window.location.href
    if (navigator.share) { try { await navigator.share({ title: e.title, url }) } catch { /* cancelled */ } } else { await navigator.clipboard.writeText(url); alert('Link copied') }
  }
  if (loading) return <main className="mx-auto max-w-2xl px-5 py-24 text-muted">Loading…</main>
  if (!e) return (
    <main className="mx-auto max-w-2xl px-5 py-24 text-center">
      <h1 className="font-serif text-4xl">We couldn’t find that drive</h1>
      <Link to="/events" className="inline-block mt-6 text-plum font-semibold underline underline-offset-4">See all drives</Link>
    </main>
  )
  const up = isUpcoming(e), cancelled = e.status === 'cancelled'
  return (
    <main>
      {e.status !== 'published' && !cancelled && <p className="bg-apricot/50 text-center text-sm font-semibold py-2">Preview ({e.status}). Only signed-in staff can see this.</p>}
      {cancelled && <p className="bg-err/15 text-err text-center text-sm font-semibold py-2">This drive has been cancelled.</p>}
      <article className="mx-auto max-w-3xl px-5 pt-8 md:pt-12">
        <Link to="/events" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink"><ArrowLeft size={16} />All drives</Link>
        <p className="mt-8 text-xs font-semibold tracking-widest uppercase text-evergreen">{up && !cancelled ? 'Upcoming drive' : 'Drive'}</p>
        <h1 className="font-serif font-light text-[clamp(2.3rem,6vw,4rem)] leading-[1.05] tracking-tight mt-3">{e.title}</h1>
        {e.summary && <p className="mt-5 text-xl text-muted leading-relaxed">{e.summary}</p>}
        <ul className="mt-8 space-y-3">
          <li className="flex items-start gap-3"><Clock size={20} className="text-plum mt-0.5 shrink-0" /><span>{fmtDay(e.starts_at)}<br /><span className="text-muted">{fmtTime(e.starts_at)}{e.ends_at ? ` to ${fmtTime(e.ends_at)}` : ''}</span></span></li>
          {(e.venue || e.location_url) && <li className="flex items-start gap-3"><MapPin size={20} className="text-plum mt-0.5 shrink-0" /><span>{e.venue}</span></li>}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          {up && !cancelled && <button onClick={() => open('volunteer')} className={`${btn} bg-plum text-paper hover:bg-ink`}>Join this drive</button>}
          {e.location_url && <a href={e.location_url} target="_blank" rel="noopener noreferrer" className={`${btn} border border-line hover:border-plum`}><ExternalLink size={16} />Open in Maps</a>}
          {up && !cancelled && <button onClick={() => downloadIcs(e)} className={`${btn} border border-line hover:border-plum`}><CalendarPlus size={16} />Add to calendar</button>}
          <button onClick={share} className={`${btn} border border-line hover:border-plum`}><Share2 size={16} />Share</button>
        </div>
        {e.cover_url && <img src={e.cover_url} alt="" className="mt-10 w-full aspect-[16/9] object-cover rounded-3xl" />}
        {e.description && <div className="prose-sbs text-[1.125rem] mt-10 max-w-[68ch] mx-auto" dangerouslySetInnerHTML={{ __html: renderMd(e.description) }} />}
        {!up && !cancelled && (e.recap || e.attendees > 0) && (
          <section className="mt-14 pt-10 border-t border-line">
            <h2 className="font-serif text-3xl">How it went</h2>
            {e.attendees > 0 && <p className="mt-4"><span className="font-serif text-5xl text-plum">{e.attendees}</span> <span className="text-muted">people joined</span></p>}
            {e.recap && <div className="prose-sbs text-[1.125rem] mt-6 max-w-[68ch]" dangerouslySetInnerHTML={{ __html: renderMd(e.recap) }} />}
          </section>
        )}
      </article>
      <div className="pt-24"><CtaBand /></div>
    </main>
  )
}
export default function Event() { return <SiteShell><Content /></SiteShell> }
