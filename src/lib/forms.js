import { supabase } from './supabase.js'
export async function getFormOpen(key) {
  if (!supabase) return { open: true }
  const { data } = await supabase.from('form_settings').select('is_open, closed_message').eq('key', key).maybeSingle()
  return data ? { open: data.is_open, message: data.closed_message } : { open: true }
}
export async function submitForm(type, payload) {
  if (!supabase) return { ok: false, error: 'Backend is not connected yet. See README, Supabase setup.' }
  const { error } = await supabase.functions.invoke('submit-form', { body: { type, ...payload } })
  if (error) {
    let msg = 'Something went wrong. Please try again.'
    try { msg = (await error.context.json()).error || msg } catch { /* keep default */ }
    return { ok: false, error: msg }
  }
  return { ok: true }
}
