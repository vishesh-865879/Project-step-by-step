import { useSheet } from './SiteShell.jsx'
export default function CtaBand() {
  const open = useSheet()
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24">
      <div className="rounded-[2rem] bg-evergreen text-paper p-8 md:p-16 text-center">
        <h2 className="font-serif font-light text-4xl md:text-5xl leading-tight max-w-2xl mx-auto">Reading helps. Showing up helps more.</h2>
        <p className="mt-4 text-paper/80 max-w-md mx-auto leading-relaxed">Give an hour a week, or support a child’s classroom. Both start with one small step.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button onClick={() => open('volunteer')} className="h-12 px-7 rounded-full bg-paper text-evergreen font-semibold hover:bg-chiffon transition-colors">Become a volunteer</button>
          <button onClick={() => open('donate')} className="h-12 px-7 rounded-full border border-paper/40 font-semibold hover:border-paper transition-colors">Donate</button>
        </div>
      </div>
    </section>
  )
}
