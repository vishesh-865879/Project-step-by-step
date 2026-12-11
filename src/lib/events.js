import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'

const HOUR = 3600e3
export const endOf = (e) => {
  const start = new Date(e.starts_at).getTime()
  const end = e.ends_at ? new Date(e.ends_at).getTime() : 0
  return new Date(end > start ? end : start + 4 * HOUR)
}                            
export const isUpcoming = (e) => endOf(e) >= new Date()
export const fmtDay = (d) => new Date(d).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
export const fmtTime = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })

export function splitEvents(list) {
  const t = (e) => new Date(e.starts_at).getTime()
  return {
    upcoming: list.filter(isUpcoming).sort((a, b) => t(a) - t(b)),
    past: list.filter((e) => !isUpcoming(e) && e.status === 'published').sort((a, b) => t(b) - t(a)),
  }
}
// Public: only published and cancelled drives (Row Level Security also enforces this).
export function useEvents() {
  const [s, setS] = useState({ events: [], loading: true })
  useEffect(() => {
    if (!supabase) return setS({ events: [], loading: false })
    supabase.from('events').select('*').in('status', ['published', 'cancelled']).order('starts_at')
      .then(({ data }) => setS({ events: data || [], loading: false }))
  }, [])
  return s
}
export function useEvent(slug) {
  const [s, setS] = useState({ event: null, loading: true })
  useEffect(() => {
    setS({ event: null, loading: true })
    if (!supabase) return setS({ event: null, loading: false })
    supabase.from('events').select('*').eq('slug', slug).maybeSingle().then(({ data }) => setS({ event: data, loading: false }))
  }, [slug])
  return s
}
// "Add to calendar": downloads a .ics file that opens in any calendar app.
export function downloadIcs(e) {
  const f = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const x = (t = '') => t.replace(/[,;\\]/g, ' ').replace(/\n/g, ' ')
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', `UID:${e.id}@stepbystep`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(e.starts_at)}`, `DTEND:${f(endOf(e))}`, `SUMMARY:${x(e.title)}`, `LOCATION:${x(e.venue)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  a.download = `${e.slug}.ics`
  a.click()
}
