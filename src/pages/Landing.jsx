import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ShieldCheck, Users, HeartHandshake } from 'lucide-react'
import Header from '../components/Header.jsx'
import TabBar from '../components/TabBar.jsx'
import Sheet from '../components/Sheet.jsx'
import MoodCheck from '../components/MoodCheck.jsx'
import Faq from '../components/Faq.jsx'
import Img from '../components/Img.jsx'
import SiteFooter from '../components/SiteFooter.jsx'
import UpcomingDrives from '../components/UpcomingDrives.jsx'
import Moments from '../components/Moments.jsx'
import { images } from '../images.js'
import '../movement.css'

const IDS = ['home', 'work', 'impact', 'stories', 'faq']
// Sample content: replace with real numbers and stories before launch.
const stats = [['1,200', 'children in our classrooms'], ['85', 'trained volunteers'], ['40', 'awareness sessions held'], ['12', 'communities reached']]
const stories = [
  ['Meena, 14', 'I used to hide in the back row. My mentor kept asking what I thought, and now I raise my hand first.', 'bg-chiffon text-ink', '-rotate-2'],
  ['Rahul, volunteer', 'I joined for one Saturday. What stayed with me was how much people open up when someone simply listens.', 'bg-evergreen text-paper', 'rotate-1'],
  ['A parent', 'My son sleeps better and wants to go to school again. Nobody judged us here.', 'bg-sage text-ink', '-rotate-1'],
]
const programmes = [
  ['mind', '01', 'Mental health and well-being', 'Listening circles, school and community awareness sessions, and volunteers trained to talk about feelings without judgement.', 'from-lilac to-plum/70', 'rounded-t-[999px]'],
  ['learn', '02', 'Education and empowerment', 'Community classrooms, learning supplies and mentors who help children stay in school and see a future for themselves.', 'from-sage to-evergreen/70', 'rounded-3xl'],
]
const btn = 'inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full font-semibold transition-all duration-200'
const hard = 'shadow-[6px_6px_0_theme(colors.evergreen)] hover:shadow-[9px_9px_0_theme(colors.evergreen)] hover:-translate-x-0.5 hover:-translate-y-0.5'
// Real photos become a warm duotone that turns to full colour on hover. Placeholders are left untouched.
const DUOTONE = false // set to true for the warm brown duotone photo look
const pic = (d) => (DUOTONE && d.src ? 'mix-blend-multiply grayscale contrast-110 transition duration-500 group-hover:grayscale-0' : '')
const Tag = ({ children }) => <p className="text-xs font-bold tracking-[.22em] uppercase text-plum">{children}</p>

function useActive() {
  const [a, setA] = useState('home')
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setA(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    IDS.forEach((i) => document.getElementById(i) && io.observe(document.getElementById(i)))
    return () => io.disconnect()
  }, [])
  return a
}
function CountUp({ to, className }) {
  const ref = useRef(null)
  const target = parseInt(to.replace(/,/g, ''), 10)
  const [v, setV] = useState(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setV(target)
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (t) => { const p = Math.min(1, (t - t0) / 1300); setV(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(tick) }
      requestAnimationFrame(tick)
    }, { threshold: 0.4 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [target])
  return <span ref={ref} className={className}>{v.toLocaleString('en-IN')}</span>
}
const Marquee = () => (
  <div aria-hidden="true" className="overflow-hidden py-7">
    <div className="overflow-hidden bg-sage text-evergreen py-3 -rotate-1 scale-105 border-y-2 border-evergreen">
      <div className="marquee-track font-bold uppercase tracking-[.2em] text-sm whitespace-nowrap">
        {[0, 1].map((i) => <span key={i} className="pr-6">{'Youth-led · Community-powered · Unstoppable · '.repeat(6)}</span>)}
      </div>
    </div>
  </div>
)

export default function Landing() {
  const active = useActive()
  const [sheet, setSheet] = useState(null)
  return (
    <>
      <Header active={active} onDonate={setSheet} />
      <main>
        {/* HERO */}
        <section id="home" className="grain overflow-hidden">
          <div className="mx-auto max-w-6xl px-5 pt-8 md:pt-14 pb-24 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
            <div>
              <p className="inline-block -rotate-2 bg-evergreen text-paper text-[11px] font-bold tracking-[.2em] uppercase px-3 py-1.5">Youth-led · Community-powered</p>
              <h1 className="font-serif font-medium text-[clamp(2.8rem,7.2vw,6.2rem)] leading-[.94] tracking-[-.035em] mt-6">A calmer mind. An open classroom. <span className="hl italic">Every child, every step.</span></h1>
              <p className="mt-7 text-lg text-muted max-w-md leading-relaxed">We support emotional well-being and education for children and families who are too often left out, through free, volunteer-led programmes in their own communities.</p>
              <div className="mt-9 flex flex-wrap gap-3">
                <button onClick={() => setSheet('volunteer')} className={`${btn} bg-plum text-paper ${hard}`}>Volunteer <ArrowRight size={18} /></button>
                <a href="#work" className={`${btn} border-2 border-ink/80 hover:bg-ink hover:text-paper`}>Our work</a>
              </div>
              <ul className="mt-10 flex flex-wrap gap-2.5 text-sm font-semibold">
                {[[ShieldCheck, 'Free for everyone', 'rotate-1'], [Users, 'Trained volunteers', '-rotate-1'], [HeartHandshake, 'Confidential', 'rotate-2']].map(([I, t, r]) => (
                  <li key={t} className={`flex items-center gap-2 rounded-full bg-chiffon border border-ink/20 px-3.5 py-1.5 ${r}`}><I size={16} className="text-plum" />{t}</li>
                ))}
              </ul>
            </div>
            <div className="relative h-[440px] sm:h-[540px] lg:h-[600px]">
              <div aria-hidden="true" className="absolute left-4 top-0 w-24 h-24 rounded-full bg-sage" />
              <div className="group absolute right-0 top-0 w-[62%] aspect-[3/4] rounded-t-full rounded-b-3xl overflow-hidden bg-sage shadow-[8px_8px_0_theme(colors.evergreen)]">
                <Img data={images.hero} tone="from-lilac/60 via-chiffon to-apricot" className={`w-full h-full ${pic(images.hero)}`} priority />
              </div>
              <div className="group absolute left-0 bottom-10 w-[46%] aspect-square rounded-full overflow-hidden bg-sage border-4 border-paper">
                <Img data={images.mind} tone="from-lilac to-plum/70" className={`w-full h-full ${pic(images.mind)}`} />
              </div>
              <div className="group absolute right-3 bottom-0 w-[34%] aspect-[4/5] rounded-2xl overflow-hidden bg-sage border-4 border-paper rotate-6">
                <Img data={images.learn} tone="from-sage to-evergreen/70" className={`w-full h-full ${pic(images.learn)}`} />
              </div>
              <div aria-hidden="true" className="absolute -left-1 top-[40%] w-28 h-28 rounded-full bg-paper text-evergreen p-1.5 border-2 border-evergreen">
                <svg viewBox="0 0 100 100" className="spin-slow w-full h-full"><defs><path id="ring" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" /></defs>
                  <text fontSize="9.5" fontWeight="700" letterSpacing="1.4" fill="currentColor"><textPath href="#ring">YOUTH-LED • COMMUNITY-POWERED •</textPath></text></svg>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 -mt-8 relative z-10"><div className="-rotate-[.6deg] shadow-[8px_8px_0_theme(colors.evergreen)] rounded-3xl"><MoodCheck /></div></section>
        <Marquee />

        {/* WORK */}
        <section id="work" className="py-20 md:py-28">
          <div className="mx-auto max-w-6xl px-5">
            <Tag>[ 01 · What we do ]</Tag>
            <h2 className="font-serif font-medium text-[clamp(2.3rem,5.6vw,4.8rem)] leading-[.98] tracking-[-.03em] max-w-4xl mt-4">Two programmes, one belief: people grow when they feel <span className="hl italic">safe.</span></h2>
            <div className="mt-14 grid md:grid-cols-2 gap-8 md:gap-10">
              {programmes.map(([k, n, t, d, tone, shape], i) => (
                <article key={k} className={`group relative bg-paper border-2 border-ink/85 rounded-[2rem] overflow-hidden transition-all duration-200 ${hard} ${i ? 'md:mt-20' : ''}`}>
                  <div className="p-5 pb-0">
                    <div className={`relative overflow-hidden bg-sage ${shape}`}>
                      <Img data={images[k]} tone={tone} className={`w-full aspect-[4/3] ${pic(images[k])}`} />
                      <span className="absolute left-4 bottom-3 font-serif text-6xl text-paper drop-shadow">{n}</span>
                    </div>
                  </div>
                  <div className="p-6 md:p-8">
                    <h3 className="font-serif text-3xl leading-tight">{t}</h3>
                    <p className="mt-3 text-muted leading-relaxed">{d}</p>
                    <button onClick={() => setSheet('volunteer')} className="mt-6 inline-flex items-center gap-2 font-bold text-plum border-b-2 border-plum pb-0.5 hover:gap-3 transition-all">Get involved <ArrowRight size={16} /></button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <UpcomingDrives />

        {/* IMPACT */}
        <section id="impact" className="zig bg-evergreen text-paper pt-24 pb-32 md:pt-32 md:pb-40">
          <div className="mx-auto max-w-6xl px-5">
            <p className="text-xs font-bold tracking-[.22em] uppercase text-sage">[ 02 · Impact ]</p>
            <h2 className="font-serif font-medium text-[clamp(2.3rem,5.6vw,4.8rem)] leading-[.98] tracking-[-.03em] max-w-3xl mt-4">What small steps add up to</h2>
            <dl className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
              {stats.map(([n, l]) => (
                <div key={l} className="border-t-2 border-sage pt-5">
                  <dt><CountUp to={n} className="font-serif text-[clamp(3.4rem,8vw,6.5rem)] leading-none text-sage" /></dt>
                  <dd className="mt-3 text-paper/75">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <Moments />

        {/* STORIES */}
        <section id="stories" className="py-20 md:py-28 overflow-hidden">
          <div className="mx-auto max-w-6xl px-5"><Tag>[ 04 · Voices ]</Tag>
            <h2 className="font-serif font-medium text-[clamp(2.3rem,5.6vw,4.8rem)] leading-[.98] tracking-[-.03em] mt-4">In their words</h2></div>
          <div className="mt-12 flex gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar px-5 py-6 md:px-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))]">
            {stories.map(([who, q, tone, rot]) => (
              <figure key={who} className={`snap-start shrink-0 w-[82%] sm:w-[380px] min-h-[300px] rounded-3xl p-8 flex flex-col justify-between border-2 border-ink/85 shadow-[6px_6px_0_theme(colors.plum)] ${tone} ${rot} hover:rotate-0 transition-transform duration-300`}>
                <blockquote className="font-serif text-2xl leading-snug"><span aria-hidden="true" className="block text-6xl leading-none opacity-40">“</span>{q}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 text-sm font-bold"><span className="w-9 h-9 rounded-full bg-ink/15 grid place-items-center">{who[0]}</span>{who}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-6xl px-5 pb-24 md:pb-32 grid lg:grid-cols-[1fr_1.5fr] gap-10 lg:gap-16">
          <div className="lg:sticky lg:top-28 self-start"><Tag>[ 05 · FAQ ]</Tag>
            <h2 className="font-serif font-medium text-[clamp(2.3rem,5vw,4.2rem)] leading-[.98] tracking-[-.03em] mt-4">Questions, <span className="hl italic">answered</span></h2></div>
          <Faq />
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-5 pb-24">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-evergreen text-paper border-2 border-ink shadow-[10px_10px_0_theme(colors.sage)] grid md:grid-cols-[1.2fr_1fr]">
            <div className="p-8 md:p-14 flex flex-col justify-center relative z-10">
              <h2 className="font-serif font-medium text-[clamp(2.4rem,5.6vw,4.8rem)] leading-[.96] tracking-[-.03em]">Give an hour. <span className="text-sage italic">Change a week.</span></h2>
              <p className="mt-5 text-paper/80 max-w-sm leading-relaxed">No experience needed. We train you, and you choose the time that suits you.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button onClick={() => setSheet('volunteer')} className={`${btn} bg-sage text-ink hover:bg-paper`}>Become a volunteer</button>
                <button onClick={() => setSheet('donate')} className={`${btn} border-2 border-paper/50 hover:border-paper`}>Donate</button>
              </div>
            </div>
            <div className="relative min-h-[300px] md:min-h-[420px]">
              <div aria-hidden="true" className="absolute -left-10 top-10 w-40 h-40 rounded-full bg-sage/90" />
              <div className="group absolute right-8 top-8 bottom-8 left-12 rounded-t-full rounded-b-3xl overflow-hidden bg-sage">
                <Img data={images.join} tone="from-sage to-chiffon" className={`w-full h-full ${pic(images.join)}`} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter variant="dark" />
      <TabBar active={active} onHelp={setSheet} />
      <Sheet mode={sheet} onClose={() => setSheet(null)} />
    </>
  )
}
