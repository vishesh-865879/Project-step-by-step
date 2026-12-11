import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'
import { supabase } from '../lib/supabase.js'
const Box = ({ children }) => <div className="min-h-screen grid place-items-center p-6 text-center text-muted">{children}</div>
export default function Protected({ roles, children }) {
  const { session, profile, loading, signOut } = useAuth()
  if (!supabase) return <Box>Supabase is not configured. Copy .env.example to .env and add your keys.</Box>
  if (loading) return <Box>Loading…</Box>
  if (!session) return <Navigate to="/admin/login" replace />
  if (!profile) return <Box><div>This account has no admin access.<br /><button className="underline mt-3" onClick={signOut}>Sign out</button></div></Box>
  if (roles && !roles.includes(profile.role)) return <Navigate to="/admin" replace />
  return children
}
