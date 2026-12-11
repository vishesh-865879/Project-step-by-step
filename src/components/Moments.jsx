import { useState } from 'react'
import { moments } from '../images.js'

const tilt = ['-rotate-1', 'rotate-1', 'rotate-0', '-rotate-1', 'rotate-1', 'rotate-0', 'rotate-1', '-rotate-1']
// A photo that quietly disappears if its file is missing.
function Photo({ p, i }) {
  const [bad, setBad] = useState(false)
  if (bad) return null
  return (
    <figure className={`break-inside-avoid mb-5 md:mb-6 ${tilt[i % tilt.length]} hover:rotate-0 transition-transform duration-300`}>
      <img src={p.src} alt={p.alt} loading="lazy" onError={() => setBad(true)} className="w-full h-auto rounded-2xl border-2 border-ink/85 shadow-[5px_5px_0_theme(colors.plum)]" />
    </figure>
  )
}
export default function Moments() {
  return (
    <section id="moments" className="py-20 md:py-28 overflow-hidden">
      <div className="mx-auto max-w-6xl px-5">
        <p className="text-xs font-bold tracking-[.22em] uppercase text-plum">[ 03 · Moments ]</p>
        <h2 className="font-serif font-medium text-[clamp(2.3rem,5.6vw,4.8rem)] leading-[.98] tracking-[-.03em] mt-4 max-w-3xl">Moments from the <span className="hl italic">ground</span></h2>
        <div className="mt-12 columns-2 md:columns-3 gap-5 md:gap-6">{moments.map((p, i) => <Photo key={p.src} p={p} i={i} />)}</div>
      </div>
    </section>
  )
}
