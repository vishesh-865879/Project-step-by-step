import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'
const links = [['work', 'Our work'], ['impact', 'Impact'], ['stories', 'Stories'], ['faq', 'Questions']]
export default function Header({ active, onDonate }) {
  return (
    <header className="sticky top-0 z-30 bg-paper/85 backdrop-blur border-b border-line/70" style={{ top: 'env(safe-area-inset-top)' }}>
      <div className="mx-auto max-w-6xl px-5 h-16 flex items-center justify-between">
        <a href="#home" aria-label="Step By Step home"><Logo /></a>
        <nav aria-label="Main" className="hidden md:flex gap-8 text-sm font-medium">
          {links.map(([id, t]) => (
            <a key={id} href={`#${id}`} className={active === id ? 'text-plum' : 'text-muted hover:text-ink'}>{t}</a>
          ))}
          <Link to="/events" className="text-muted hover:text-ink">Drives</Link>
          <Link to="/resources" className="text-muted hover:text-ink">Resources</Link>
        </nav>
        <button onClick={() => onDonate('donate')} className="rounded-full bg-plum text-paper text-sm font-semibold px-5 h-10 hover:bg-ink transition-colors">Donate</button>
      </div>
    </header>
  )
}
