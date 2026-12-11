import { useState } from 'react'
// Set showText to false if your logo image already contains the name "Step By Step".
const LOGO = { src: '/images/logo.png', showText: true }
export default function Logo({ size = 'md', showText = LOGO.showText }) {
  const [ok, setOk] = useState(true)
  return (
    <span className="flex items-center gap-2.5">
      {ok ? (
        <img src={LOGO.src} alt={showText ? '' : 'Step By Step'} onError={() => setOk(false)} className={`${size === 'lg' ? 'h-14' : 'h-9'} w-auto`} />
      ) : (
        <span aria-hidden="true" className="flex items-end gap-[3px] h-6">
          <i className="w-[6px] h-2 rounded-sm bg-lilac" /><i className="w-[6px] h-4 rounded-sm bg-apricot" /><i className="w-[6px] h-6 rounded-sm bg-plum" />
        </span>
      )}
      {(showText || !ok) && <span className="font-serif text-xl tracking-tight">Step By Step</span>}
    </span>
  )
}
