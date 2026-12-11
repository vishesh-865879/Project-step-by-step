import { Link } from 'react-router-dom'
import Img from './Img.jsx'
// Rotating palette gradients so posts without a cover still look intentional.
export const tones = ['from-lilac to-plum', 'from-apricot to-chiffon', 'from-sage to-evergreen', 'from-chiffon to-lilac']
export default function PostCard({ p, i = 0, className = '' }) {
  return (
    <Link to={`/resources/${p.slug}`} className={`group block ${className}`}>
      <div className="overflow-hidden rounded-2xl">
        <Img data={{ src: p.cover_url || '', alt: '' }} tone={tones[i % tones.length]} className="w-full aspect-[16/11] transition-transform duration-500 group-hover:scale-105" />
      </div>
      <div className="mt-4 text-xs font-semibold tracking-wide text-muted uppercase">{p.min} min read</div>
      <h3 className="font-serif text-xl leading-snug mt-1 group-hover:text-plum transition-colors">{p.title}</h3>
      {p.excerpt && <p className="text-muted text-sm mt-2 line-clamp-2">{p.excerpt}</p>}
    </Link>
  )
}
