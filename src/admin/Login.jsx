import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import Logo from '../components/Logo.jsx'
import { Btn, Err, inputCls } from './ui.jsx'
export default function Login() {
  const { session, signIn } = useAuth()
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  if (session) return <Navigate to="/admin" replace />
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    const { error } = await signIn(email, pw)
    if (error) setErr(error.message)
    setBusy(false)
  }
  return (
    <div className="min-h-screen grid place-items-center p-5 bg-sand">
      <form onSubmit={go} className="w-full max-w-sm bg-paper border border-line rounded-3xl p-8 space-y-4">
        <Logo /><h1 className="font-serif text-2xl pt-2">Admin sign in</h1>
        <Err msg={err} />
        <input className={inputCls} type="email" required placeholder="Email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={inputCls} type="password" required placeholder="Password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} />
        <Btn className="w-full h-11" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Btn>
      </form>
    </div>
  )
}
