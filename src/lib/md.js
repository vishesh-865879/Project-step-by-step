// Tiny, safe markdown renderer: HTML is escaped first, then a small syntax subset is converted.
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const safe = (u) => (/^(https?:\/\/|\/)/.test(u) ? u : '#')
const inline = (t) => esc(t)
  .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, a, u) => `<img src="${safe(u)}" alt="${a}" loading="lazy">`)
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, u) => `<a href="${safe(u)}" rel="noopener">${a}</a>`)
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>')
export function renderMd(src = '') {
  return src.split(/\n{2,}/).map((b) => {
    b = b.trim()
    if (!b) return ''
    if (b.startsWith('### ')) return `<h3>${inline(b.slice(4))}</h3>`
    if (b.startsWith('## ')) return `<h2>${inline(b.slice(3))}</h2>`
    if (b.startsWith('> ')) return `<blockquote>${inline(b.replace(/^> ?/gm, ''))}</blockquote>`
    if (/^- /.test(b)) return `<ul>${b.split('\n').map((l) => `<li>${inline(l.replace(/^- /, ''))}</li>`).join('')}</ul>`
    return `<p>${inline(b).replace(/\n/g, '<br>')}</p>`
  }).join('')
}
