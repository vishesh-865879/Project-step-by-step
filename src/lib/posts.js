import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'
export const readMin = (t = '') => Math.max(1, Math.round(t.trim().split(/\s+/).filter(Boolean).length / 200))
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '')

// Published posts only. Row Level Security also enforces this in the database.
export function usePosts() {
  const [s, setS] = useState({ posts: [], loading: true, error: '' })
  useEffect(() => {
    if (!supabase) return setS({ posts: [], loading: false, error: 'Backend is not connected yet.' })
    supabase.from('posts').select('id,title,slug,excerpt,cover_url,published_at,content').eq('status', 'published').order('published_at', { ascending: false })
      .then(({ data, error }) => setS({ posts: (data || []).map((p) => ({ ...p, min: readMin(p.content) })), loading: false, error: error?.message || '' }))
  }, [])
  return s
}
export function usePost(slug) {
  const [s, setS] = useState({ post: null, loading: true })
  useEffect(() => {
    setS({ post: null, loading: true })
    if (!supabase) return setS({ post: null, loading: false })
    supabase.from('posts').select('*').eq('slug', slug).maybeSingle()
      .then(({ data }) => setS({ post: data ? { ...data, min: readMin(data.content) } : null, loading: false }))
  }, [slug])
  return s
}
