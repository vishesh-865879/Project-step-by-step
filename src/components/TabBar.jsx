import { Link } from 'react-router-dom'
import { House, Leaf, TrendingUp, BookOpen, HandHeart } from 'lucide-react'
const tabs = [['home', 'Home', House], ['work', 'Work', Leaf], ['impact', 'Impact', TrendingUp]]
const cls = 'flex-1 flex flex-col items-center gap-0.5 py-1.5 text-[11px] font-semibold'
export default function TabBar({ active, onHelp }) {
  return (
    <nav aria-label="Quick navigation" className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-paper/95 backdrop-blur border-t border-line flex px-2 pt-1.5" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 6px)' }}>
      {tabs.map(([id, label, Icon]) => (
        <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined} className={`${cls} ${active === id ? 'text-plum' : 'text-muted'}`}>
          <Icon size={21} strokeWidth={active === id ? 2.2 : 1.7} />{label}
        </a>
      ))}
      <Link to="/resources" className={`${cls} text-muted`}><BookOpen size={21} strokeWidth={1.7} />Read</Link>
      <button onClick={() => onHelp('volunteer')} className={`${cls} text-evergreen`}><HandHeart size={21} strokeWidth={1.9} />Help</button>
    </nav>
  )
}
