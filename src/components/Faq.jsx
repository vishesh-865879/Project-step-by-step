import { useState } from 'react'
import { Plus } from 'lucide-react'
const items = [
  ['Are your sessions free?', 'Yes. Listening circles, awareness sessions and classes are free for everyone who joins.'],
  ['Do I need training to volunteer?', 'No. We train every volunteer before their first session, and an experienced mentor stays with you.'],
  ['Is what I share kept private?', 'Yes. Conversations in our circles stay in the circle, and we never share personal details without consent.'],
  ['Are you a replacement for therapy?', 'No. We offer listening, awareness and community support. For clinical care or a crisis, we guide you to qualified professionals.'],
]
export default function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map(([q, a], i) => (
        <div key={q}>
          <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="w-full flex items-center justify-between gap-4 py-5 text-left font-semibold">
            {q}<Plus size={20} className={`shrink-0 text-plum transition-transform ${open === i ? 'rotate-45' : ''}`} />
          </button>
          {open === i && <p className="pb-5 pr-8 text-muted leading-relaxed">{a}</p>}
        </div>
      ))}
    </div>
  )
}
