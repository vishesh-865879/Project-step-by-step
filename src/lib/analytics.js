// Cloudflare Web Analytics (free, cookie-free). Active only in production builds
// when VITE_CF_ANALYTICS_TOKEN is set. Admin pages opened first are not tracked.
export function initAnalytics() {
  const token = import.meta.env.VITE_CF_ANALYTICS_TOKEN
  if (!token || !import.meta.env.PROD || location.pathname.startsWith('/admin')) return
  const s = document.createElement('script')
  s.defer = true
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js'
  s.setAttribute('data-cf-beacon', JSON.stringify({ token, spa: true }))
  document.head.appendChild(s)
}
