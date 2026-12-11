import { Instagram } from 'lucide-react'
// To add more networks later, add another item to this list.
export const SOCIALS = [
  { name: 'Instagram', handle: '@project.stepbystep', href: 'https://www.instagram.com/project.stepbystep', Icon: Instagram },
]
export default function SocialLinks({ dark = false }) {
  return (
    <ul className="flex flex-wrap gap-3">
      {SOCIALS.map(({ name, handle, href, Icon }) => (
        <li key={name}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${name}: ${handle}`}
            className={`group inline-flex items-center gap-2.5 h-11 pl-2 pr-4 rounded-full border-2 font-semibold text-sm transition-all duration-200 hover:-translate-y-0.5 ${
              dark
                ? 'border-paper/40 text-paper hover:bg-sage hover:border-sage hover:text-ink'
                : 'border-ink/80 text-ink hover:bg-plum hover:border-plum hover:text-paper'
            }`}
          >
            <span className="grid place-items-center w-8 h-8 rounded-full bg-sage text-ink transition-colors group-hover:bg-paper">
              <Icon size={17} />
            </span>
            {handle}
          </a>
        </li>
      ))}
    </ul>
  )
}
