import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Phone } from 'lucide-react'
import SiteShell from '../components/SiteShell.jsx'
import PostCard from '../components/PostCard.jsx'
import CtaBand from '../components/CtaBand.jsx'
import Img from '../components/Img.jsx'
import { usePosts } from '../lib/posts.js'
import { helplines } from '../data/helplines.js'
import { images } from '../images.js'

// Edit these to match the topics you write about: [label, keyword pattern].
const TOPICS = [['Stress', 'stress|pressure'], ['Sleep', 'sleep'], ['Anxiety', 'anxi|worry|panic'], ['Exams', 'exam|study|focus'], ['Parenting', 'parent|child|family'], ['Motivation', 'motivat|hope|confidence']]
const gutter = 'px-5 md:px-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))]'

function Row({ title, sub, posts }) {
  return (
    <section className="pt-14">
      <div className="mx-auto max-w-6xl px-5 mb-5"><h2 className="font-serif text-3xl">{title}</h2>{sub && <p className="text-muted text-sm mt-1">{sub}</p>}</div>
      <div className={`flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 ${gutter}`}>
        {posts.map((p, i) => <PostCard key={p.id} p={p} i={i + 1} className="snap-start shrink-0 w-[72%] sm:w-[300px]" />)}
      </div>
    </section>
  )
}
const Skeleton = () => (
  <div className="mx-auto max-w-6xl px-5 pt-6 animate-pulse" aria-busy="true">
    <div className="rounded-[2rem] bg-chiffon h-[460px]" />
    <div className="grid grid-cols-3 gap-4 mt-10">{[0, 1, 2].map((i) => <div key={i} className="h-48 rounded-2xl bg-chiffon" />)}</div>
  </div>
)

function Content() {
  const { posts, loading, error } = usePosts()
  const [topic, setTopic] = useState('')
  const featured = posts[0]
  const filtered = useMemo(() => {
    const t = TOPICS.find((x) => x[0] === topic)
    return t ? posts.filter((p) => new RegExp(t[1], 'i').test(`${p.title} ${p.excerpt || ''}`)) : posts
  }, [posts, topic])
  const quick = posts.filter((p) => p.min <= 3)
  const pick = (t) => { setTopic(t === topic ? '' : t); setTimeout(() => document.getElementById('all')?.scrollIntoView({ behavior: 'smooth' }), 50) }

  return (
    <main>
      <section className="mx-auto max-w-6xl px-5 pt-10 md:pt-14">
        <p className="text-sm font-semibold tracking-wide uppercase text-evergreen">Resources</p>
        <h1 className="font-serif font-light text-[clamp(2.4rem,6vw,4.4rem)] leading-[1.05] tracking-tight mt-3 max-w-3xl">Small reads for heavy days.</h1>
        <p className="mt-4 text-lg text-muted max-w-xl leading-relaxed">Gentle, practical articles on mental health, learning and growing. Each one takes a few minutes.</p>
      </section>

      {loading ? <Skeleton /> : (
        <>
          <section className="mx-auto max-w-6xl px-5 pt-8">
            <div className="relative overflow-hidden rounded-[2rem] min-h-[440px] md:min-h-[540px] flex items-end">
              <Img data={{ src: featured?.cover_url || images.resources.src, alt: '' }} tone="from-plum to-evergreen" className="absolute inset-0 w-full h-full" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/35 to-transparent" />
              <div className="relative p-7 md:p-12 text-paper max-w-2xl">
                {featured ? (
                  <>
                    <p className="text-xs font-semibold tracking-widest uppercase opacity-90">Featured · {featured.min} min read</p>
                    <h2 className="font-serif text-[clamp(2rem,5vw,3.6rem)] leading-[1.05] mt-3">{featured.title}</h2>
                    {featured.excerpt && <p className="mt-4 text-paper/85 text-lg leading-relaxed line-clamp-3">{featured.excerpt}</p>}
                    <div className="mt-7 flex flex-wrap gap-3">
                      <Link to={`/resources/${featured.slug}`} className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-paper text-ink font-semibold hover:bg-chiffon transition-colors">Read now <ArrowRight size={18} /></Link>
                      <a href="#help" className="inline-flex items-center h-12 px-7 rounded-full border border-paper/50 font-semibold hover:border-paper transition-colors">Need to talk now?</a>
                    </div>
                  </>
                ) : (
                  <>
                    <h2 className="font-serif text-4xl leading-tight">Our first stories are on the way.</h2>
                    <p className="mt-4 text-paper/85 text-lg">{error || 'Publish a post from the admin dashboard and it will appear here.'}</p>
                    <a href="#help" className="mt-7 inline-flex items-center h-12 px-7 rounded-full bg-paper text-ink font-semibold">See helplines</a>
                  </>
                )}
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-6xl px-5 pt-12">
            <h2 className="font-serif text-2xl">What’s on your mind?</h2>
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Choose a topic">
              {TOPICS.map(([t]) => (
                <button key={t} onClick={() => pick(t)} aria-pressed={topic === t} className={`h-11 px-5 rounded-full border text-sm font-semibold transition-colors ${topic === t ? 'bg-plum border-plum text-paper' : 'bg-paper border-line hover:border-plum'}`}>{t}</button>
              ))}
            </div>
          </section>

          {posts.length > 1 && !topic && <Row title="Latest" sub="Fresh from our team and volunteers" posts={posts.slice(1, 9)} />}
          {quick.length > 1 && !topic && <Row title="Quick reads" sub="Three minutes or less" posts={quick} />}

          <section id="all" className="mx-auto max-w-6xl px-5 pt-14">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div><h2 className="font-serif text-3xl">{topic ? topic : 'All articles'}</h2><p className="text-muted text-sm mt-1">{filtered.length} {filtered.length === 1 ? 'article' : 'articles'}</p></div>
              {topic && <button onClick={() => setTopic('')} className="text-sm font-semibold text-plum underline underline-offset-4">Clear filter</button>}
            </div>
            {filtered.length ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">{filtered.map((p, i) => <PostCard key={p.id} p={p} i={i} />)}</div>
            ) : (
              <p className="rounded-2xl bg-sand p-8 text-center text-muted">{posts.length ? 'No articles on this topic yet. Try another one, or clear the filter.' : 'Nothing published yet.'}</p>
            )}
          </section>
        </>
      )}

      <section id="help" className="mt-20 bg-sand py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="font-serif font-light text-4xl md:text-5xl tracking-tight max-w-xl">If you need to talk to someone now</h2>
          <p className="mt-4 text-muted max-w-lg">You do not have to be sure it is serious enough. These services are free, independent of us, and ready to listen.</p>
          <div className="mt-10 grid md:grid-cols-3 gap-4">
            {helplines.map((h) => (
              <a key={h.name} href={`tel:${h.number}`} className="rounded-3xl bg-paper border border-line p-6 hover:border-plum transition-colors">
                <div className="flex items-center gap-2 text-sm font-semibold text-evergreen"><Phone size={16} />{h.name}</div>
                <div className="font-serif text-4xl mt-2 text-plum">{h.number}</div>
                <p className="text-sm text-muted mt-2">{h.note}</p>
              </a>
            ))}
          </div>
        </div>
      </section>
      <div className="pt-20"><CtaBand /></div>
    </main>
  )
}
export default function Resources() {
  return <SiteShell><Content /></SiteShell>
}
