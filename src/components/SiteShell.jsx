import { createContext, useContext, useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { House, BookOpen, CalendarDays, HandHeart } from 'lucide-react'
import Logo from './Logo.jsx'
import Sheet from './Sheet.jsx'
import SiteFooter from './SiteFooter.jsx'
const Ctx = createContext(() => {})
export const useSheet = () => useContext(Ctx)

// Shared header, footer, mobile tab bar and form sheet for inner pages.
export default function SiteShell({ children }) {
  const [sheet, setSheet] = useState(null)
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const nav = ({ isActive }) => (isActive ? 'text-plum' : 'text-muted hover:text-ink')
  const tab = ({ isActive }) => `flex-1 flex flex-col items-center gap-0.5 py-1.5 text-[11px] font-semibold ${isActive ? 'text-plum' : 'text-muted'}`
  return (
    <Ctx.Provider value={setSheet}>
      <header className="sticky z-30 bg-paper/85 backdrop-blur border-b border-line/70" style={{ top: 'env(safe-area-inset-top)' }}>
        <div className="mx-auto max-w-6xl px-5 h-16 flex items-center justify-between">
          <Link to="/" aria-label="Step By Step home"><Logo /></Link>
          <nav aria-label="Main" className="hidden md:flex gap-8 text-sm font-medium">
            <NavLink to="/" end className={nav}>Home</NavLink>
            <a href="/#work" className="text-muted hover:text-ink">Our work</a>
            <NavLink to="/events" className={nav}>Drives</NavLink>
            <NavLink to="/resources" className={nav}>Resources</NavLink>
          </nav>
          <button onClick={() => setSheet('donate')} className="rounded-full bg-plum text-paper text-sm font-semibold px-5 h-10 hover:bg-ink transition-colors">Donate</button>
        </div>
      </header>
      {children}
      <SiteFooter />
      <nav aria-label="Quick navigation" className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-paper/95 backdrop-blur border-t border-line flex px-2 pt-1.5" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 6px)' }}>
        <NavLink to="/" end className={tab}><House size={21} />Home</NavLink>
        <NavLink to="/events" className={tab}><CalendarDays size={21} />Drives</NavLink>
        <NavLink to="/resources" className={tab}><BookOpen size={21} />Read</NavLink>
        <button onClick={() => setSheet('volunteer')} className="flex-1 flex flex-col items-center gap-0.5 py-1.5 text-[11px] font-semibold text-evergreen"><HandHeart size={21} />Help</button>
      </nav>
      <Sheet mode={sheet} onClose={() => setSheet(null)} />
    </Ctx.Provider>
  )
}
