import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Share2, Check } from 'lucide-react'
import SiteShell from '../components/SiteShell.jsx'
import PostCard from '../components/PostCard.jsx'
import CtaBand from '../components/CtaBand.jsx'
import { usePost, usePosts, fmtDate } from '../lib/posts.js'
import { renderMd } from '../lib/md.js'
import { helplines } from '../data/helplines.js'

function Content() {
  const { slug } = useParams()
  const { post, loading } = usePost(slug)
  const { posts } = usePosts()
  const [pct, setPct] = useState(0), [copied, setCopied] = useState(false)
  useEffect(() => {
    const on = () => { const h = document.documentElement; setPct(Math.min(100, (h.scrollTop / ((h.scrollHeight - h.clientHeight) || 1)) * 100)) }
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => { if (post) document.title = `${post.title} | Step By Step` }, [post])
  const share = async () => {
    const url = window.location.href
    if (navigator.share) { try { await navigator.share({ title: post.title, url }) } catch { /* cancelled */ } }
    else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  }
  if (loading) return <main className="mx-auto max-w-2xl px-5 py-24 text-muted">Loading…</main>
  if (!post) return (
    <main className="mx-auto max-w-2xl px-5 py-24 text-center">
      <h1 className="font-serif text-4xl">We couldn’t find that article</h1>
      <Link to="/resources" className="inline-block mt-6 text-plum font-semibold underline underline-offset-4">Back to all resources</Link>
    </main>
  )
  const more = posts.filter((p) => p.slug !== post.slug).slice(0, 3)
  return (
    <main>
      <div className="fixed inset-x-0 z-40 h-[3px]" style={{ top: 'env(safe-area-inset-top)' }}><div className="h-full bg-plum transition-[width] duration-100" style={{ width: `${pct}%` }} /></div>
      {post.status !== 'published' && <p className="bg-apricot/50 text-center text-sm font-semibold py-2">Draft preview. Only signed-in staff can see this.</p>}
      <article className="mx-auto max-w-3xl px-5 pt-8 md:pt-12">
        <Link to="/resources" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink"><ArrowLeft size={16} />Resources</Link>
        <p className="mt-8 text-xs font-semibold tracking-widest uppercase text-evergreen">{post.min} min read{post.published_at ? ` · ${fmtDate(post.published_at)}` : ''}</p>
        <h1 className="font-serif font-light text-[clamp(2.3rem,6vw,4rem)] leading-[1.05] tracking-tight mt-3">{post.title}</h1>
        {post.excerpt && <p className="mt-5 text-xl text-muted leading-relaxed">{post.excerpt}</p>}
        {post.cover_url && <img src={post.cover_url} alt="" className="mt-10 w-full aspect-[16/9] object-cover rounded-3xl" />}
        <div className="prose-sbs text-[1.125rem] mt-10 max-w-[68ch] mx-auto" dangerouslySetInnerHTML={{ __html: renderMd(post.content) }} />
        <div className="mt-12 pt-6 border-t border-line flex items-center justify-between gap-4">
          <p className="text-sm text-muted">Found this useful? Pass it to someone who might need it.</p>
          <button onClick={share} className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-line font-semibold text-sm hover:border-plum">{copied ? <><Check size={16} />Link copied</> : <><Share2 size={16} />Share</>}</button>
        </div>
        <aside className="mt-10 rounded-3xl bg-sand p-6 text-sm text-muted leading-relaxed">
          This article is for general awareness, not a substitute for professional care. If you are struggling, call Tele-MANAS <a className="text-evergreen font-semibold underline" href={`tel:${helplines[0].number}`}>{helplines[0].number}</a>. It is free and open 24/7.
        </aside>
      </article>
      {more.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pt-20">
          <h2 className="font-serif text-3xl mb-6">Keep reading</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">{more.map((p, i) => <PostCard key={p.id} p={p} i={i} />)}</div>
        </section>
      )}
      <div className="pt-20"><CtaBand /></div>
    </main>
  )
}
export default function Post() {
  return <SiteShell><Content /></SiteShell>
}
