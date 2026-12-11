import { useAuth } from '../auth/AuthContext.jsx'
import { supabase } from '../lib/supabase.js'
import { useLoad, PageHead } from './ui.jsx'
import { Link } from 'react-router-dom'
const count = async (t, col, val) => (await supabase.from(t).select('id', { count: 'exact', head: true }).eq(col, val)).count ?? 0
export default function Overview() {
  const { profile } = useAuth()
  const admin = profile.role === 'admin'
  const { data } = useLoad(async () => ({
    data: {
      vol: admin ? await count('volunteer_applications', 'status', 'new') : null,
      don: admin ? await count('donation_pledges', 'status', 'new') : null,
      draft: await count('posts', 'status', 'draft'), pub: await count('posts', 'status', 'published'),
    },
  }), [admin])
  const cards = [admin && ['New volunteers', data?.vol, '/admin/volunteers'], admin && ['New donation pledges', data?.don, '/admin/donations'], ['Draft posts', data?.draft, '/admin/posts'], ['Published posts', data?.pub, '/admin/posts']].filter(Boolean)
  return (
    <>
      <PageHead title={`Welcome${profile.full_name ? ', ' + profile.full_name.split(' ')[0] : ''}`} />
      <div className="grid grid-cols-2 gap-4">
        {cards.map(([l, n, to]) => (
          <Link key={l} to={to} className="rounded-3xl border border-line bg-sand p-6 hover:border-plum">
            <div className="font-serif text-5xl text-plum">{n ?? '–'}</div><div className="text-sm text-muted mt-2">{l}</div>
          </Link>
        ))}
      </div>
    </>
  )
}
