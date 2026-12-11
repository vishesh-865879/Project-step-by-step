import { Link } from 'react-router-dom'
import { Mail, MapPin } from 'lucide-react'
import Logo from './Logo.jsx'
import SocialLinks from './SocialLinks.jsx'
import { SITE } from '../config/site.js'

// One footer for the whole site. variant="dark" on the home page, "light" everywhere else.
export default function SiteFooter({ variant = 'light' }) {
  const dark = variant === 'dark'
  const c = dark
    ? { wrap: 'bg-evergreen text-paper', muted: 'text-paper/70', head: 'text-sage', line: 'border-paper/20', link: 'hover:text-sage', crisis: 'bg-paper/10 text-paper', tel: 'text-sage' }
    : { wrap: 'bg-paper text-ink border-t border-line', muted: 'text-muted', head: 'text-plum', line: 'border-line', link: 'hover:text-plum', crisis: 'bg-sand text-ink', tel: 'text-evergreen' }
  const head = `text-xs font-bold tracking-[.22em] uppercase ${c.head}`
  return (
    <footer className={`${c.wrap} pt-14 pb-28 md:pb-10`}>
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            {dark ? <span className="inline-block rounded-xl bg-paper text-ink px-4 py-3"><Logo size="lg" showText={false} /></span> : <Logo size="lg" showText={false} />}
            <p className={`mt-4 max-w-xs ${c.muted}`}>{SITE.tagline}</p>
            <div className="mt-6"><SocialLinks dark={dark} /></div>
          </div>
          <nav aria-label="Footer" className="md:col-span-3">
            <h2 className={head}>Explore</h2>
            <ul className="mt-4 space-y-2.5 font-medium">
              <li><a href="/#work" className={c.link}>Our work</a></li>
              <li><a href="/#impact" className={c.link}>Impact</a></li>
              <li><Link to="/events" className={c.link}>Drives</Link></li>
              <li><Link to="/resources" className={c.link}>Resources</Link></li>
            </ul>
          </nav>
          <div className="md:col-span-4">
            <h2 className={head}>Contact</h2>
            <ul className="mt-4 space-y-3">
              {SITE.emails.map((e) => (
                <li key={e}><a href={`mailto:${e}`} className={`flex items-start gap-2.5 break-all ${c.link}`}><Mail size={18} className="mt-0.5 shrink-0" />{e}</a></li>
              ))}
              <li className={`flex items-start gap-2.5 ${c.muted}`}><MapPin size={18} className="mt-0.5 shrink-0" />{SITE.location}</li>
            </ul>
          </div>
        </div>
        <p className={`mt-12 rounded-2xl px-5 py-4 text-sm ${c.crisis}`}>In a crisis? Call Tele-MANAS <a className={`${c.tel} font-semibold underline`} href="tel:14416">14416</a>, free and open 24/7.</p>
        <div className={`mt-6 pt-6 border-t ${c.line} text-sm ${c.muted}`}>© {new Date().getFullYear()} {SITE.name}</div>
      </div>
    </footer>
  )
}
