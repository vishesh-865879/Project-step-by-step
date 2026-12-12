import { useState } from 'react'
// Photo with a graceful palette fallback if no image is set or it fails to load.
// Use "priority" for the first big image on a page so it loads immediately.
export default function Img({ data, className = '', tone = 'from-chiffon to-apricot', priority = false }) {
  const [bad, setBad] = useState(false)
  if (!data.src || bad)
    return <div role="img" aria-label={data.alt} className={`bg-gradient-to-br ${tone} ${className}`} />
  return (
    <img
      src={data.src}
      alt={data.alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchpriority={priority ? 'high' : undefined}
      decoding="async"
      onError={() => setBad(true)}
      className={`object-cover ${className}`}
    />
  )
}
