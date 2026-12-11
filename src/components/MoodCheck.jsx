import { useState } from 'react'
import { Phone } from 'lucide-react'
const moods = [
  { k: 'Calm', msg: 'Good to hear. A few slow breaths can help you hold on to that feeling.' },
  { k: 'Okay', msg: 'Okay is a fair place to be. If you would like company, our listening circles are open to everyone.' },
  { k: 'Anxious', msg: 'That sounds heavy. Try breathing in for four counts and out for six, a few times. You do not have to carry this alone.', care: true },
  { k: 'Low', msg: 'Thank you for being honest. Talking to someone can make a real difference, and support is available right now.', care: true },
]
export default function MoodCheck() {
  const [pick, setPick] = useState(null)
  const m = moods.find((x) => x.k === pick)
  return (
    <div className="rounded-3xl bg-sand border border-line p-6 md:p-8">
      <h3 className="font-serif text-2xl">How are you feeling today?</h3>
      <p className="text-muted text-sm mt-1">A private check-in. Nothing is saved or shared.</p>
      <div className="flex flex-wrap gap-2 mt-5" role="group" aria-label="Choose a mood">
        {moods.map(({ k }) => (
          <button key={k} onClick={() => setPick(k)} aria-pressed={pick === k}
            className={`h-11 px-5 rounded-full border text-sm font-semibold transition-colors ${pick === k ? 'bg-plum border-plum text-paper' : 'bg-paper border-line hover:border-plum'}`}>{k}</button>
        ))}
      </div>
      {m && (
        <div className="mt-5 text-[15px] leading-relaxed" aria-live="polite">
          <p>{m.msg}</p>
          {m.care && (
            <a href="tel:14416" className="mt-3 inline-flex items-center gap-2 text-evergreen font-semibold underline underline-offset-4">
              <Phone size={16} /> Call Tele-MANAS 14416 (free, 24/7)
            </a>
          )}
        </div>
      )}
    </div>
  )
}
