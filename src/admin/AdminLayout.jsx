import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, Users, HandCoins, ToggleRight, FileText, Image, CalendarDays, LogOut } from 'lucide-react'
import { useAuth } from '../auth/AuthContext.jsx'
import Logo from '../components/Logo.jsx'
import { cx } from './ui.jsx'
const items = [
  ['/admin', 'Overview', LayoutDashboard, ['admin', 'editor'], true], ['/admin/volunteers', 'Volunteers', Users, ['admin']],
  ['/admin/donations', 'Donations', HandCoins, ['admin']], ['/admin/events', 'Events', CalendarDays, ['admin', 'editor']], ['/admin/forms', 'Forms', ToggleRight, ['admin']],
  ['/admin/posts', 'Posts', FileText, ['admin', 'editor']], ['/admin/media', 'Media', Image, ['admin', 'editor']],
]
export default function AdminLayout() {
  const { profile, signOut } = useAuth()
  const nav = items.filter((i) => i[3].includes(profile.role))
  return (
    <div className="min-h-screen md:flex bg-paper">
      <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-line p-5 sticky top-0 h-screen">
        <Logo />
        <nav className="mt-8 space-y-1 flex-1">
          {nav.map(([to, label, Icon, , end]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => cx('flex items-center gap-3 px-3 h-11 rounded-xl text-sm font-semibold', isActive ? 'bg-plum text-paper' : 'text-muted hover:bg-sand')}><Icon size={18} />{label}</NavLink>
          ))}
        </nav>
        <p className="text-xs text-muted mb-2 capitalize">{profile.full_name || 'Signed in'} · {profile.role}</p>
        <button onClick={signOut} className="flex items-center gap-2 text-sm text-muted hover:text-ink"><LogOut size={16} />Sign out</button>
      </aside>
      <div className="flex-1 min-w-0">
        <div className="md:hidden flex items-center justify-between px-5 h-14 border-b border-line"><Logo /><button onClick={signOut} aria-label="Sign out"><LogOut size={20} className="text-muted" /></button></div>
        <main className="p-5 md:p-10 pb-28 md:pb-10 max-w-5xl"><Outlet /></main>
      </div>
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-paper/95 backdrop-blur border-t border-line flex px-1 pt-1" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 4px)' }}>
        {nav.map(([to, label, Icon, , end]) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => cx('flex-1 flex flex-col items-center gap-0.5 py-1.5 text-[10px] font-semibold', isActive ? 'text-plum' : 'text-muted')}><Icon size={20} />{label}</NavLink>
        ))}
      </nav>
    </div>
  )
}
