'use client'
import { useState, useEffect, useRef, Suspense } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useLanguage } from '@/lib/language-context'

export const dynamic = 'force-dynamic'

const T = {
  en: {
    signIn: 'Sign in to your account',
    signUp: 'Create your account',
    modeLogin: 'Sign In',
    modeSignup: 'Sign Up',
    authFailed: 'Authentication failed. Please try again.',
    checkEmail: 'Check your email for a confirmation link to finish signing up.',
    enterEmail: 'Enter your email address first.',
    magicLinkSent: (email: string) => `Magic link sent to ${email} — check your inbox.`,
    emailLabel: 'Email address',
    passwordLabel: 'Password',
    passwordPlaceholderSignup: 'Choose a strong password',
    passwordPlaceholderLogin: 'Your password',
    waiting: 'Please wait…',
    btnLogin: 'Sign In →',
    btnSignup: 'Create Account →',
    or: 'or',
    magicLinkBtn: '✉️ Send magic link (no password)',
    savedNote: 'Your results are saved automatically.',
    backToResults: '← Back to results',
    loading: 'Loading…',
  },
  hr: {
    signIn: 'Prijavi se na svoj račun',
    signUp: 'Stvori novi račun',
    modeLogin: 'Prijava',
    modeSignup: 'Registracija',
    authFailed: 'Autentifikacija nije uspjela. Pokušaj ponovo.',
    checkEmail: 'Provjeri e-mail za potvrdni link za završetak registracije.',
    enterEmail: 'Prvo unesi svoju e-mail adresu.',
    magicLinkSent: (email: string) => `Magični link poslan na ${email} — provjeri pristiglu poštu.`,
    emailLabel: 'E-mail adresa',
    passwordLabel: 'Lozinka',
    passwordPlaceholderSignup: 'Odaberi jaku lozinku',
    passwordPlaceholderLogin: 'Tvoja lozinka',
    waiting: 'Molimo pričekaj…',
    btnLogin: 'Prijava →',
    btnSignup: 'Stvori račun →',
    or: 'ili',
    magicLinkBtn: '✉️ Pošalji magični link (bez lozinke)',
    savedNote: 'Tvoji rezultati se automatski spremaju.',
    backToResults: '← Natrag na rezultate',
    loading: 'Učitavanje…',
  },
}

function AuthInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/dashboard'

  const supabaseRef = useRef(createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  ))
  const supabase = supabaseRef.current
  const { lang } = useLanguage()
  const t = T[lang]

  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  useEffect(() => {
    // If there was an auth error from the callback
    if (searchParams.get('error')) {
      setMessage({ type: 'error', text: t.authFailed })
    }
    // Check if already logged in
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace(redirect)
    })
  }, [redirect, router, searchParams, t])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/api/auth/callback?next=${redirect}` },
      })
      if (error) {
        setMessage({ type: 'error', text: error.message })
      } else {
        setMessage({ type: 'success', text: t.checkEmail })
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setMessage({ type: 'error', text: error.message })
      } else {
        router.replace(redirect)
      }
    }
    setLoading(false)
  }

  const handleMagicLink = async () => {
    if (!email) { setMessage({ type: 'error', text: t.enterEmail }); return }
    setLoading(true)
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/api/auth/callback?next=${redirect}` },
    })
    if (error) {
      setMessage({ type: 'error', text: error.message })
    } else {
      setMessage({ type: 'success', text: t.magicLinkSent(email) })
    }
    setLoading(false)
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 14px', background: '#1c2330',
    border: '1px solid #2a3441', borderRadius: 8, color: '#e6edf3',
    fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box',
  }

  return (
    <main style={{ position: 'relative', zIndex: 10, minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 16px' }}>
      <div style={{ width: '100%', maxWidth: 400 }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <span style={{ fontSize: '2rem' }}>🌙</span>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '10px 0 4px', background: 'linear-gradient(135deg,#6b8cff,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            Sleep Better
          </h1>
          <p style={{ color: '#8b949e', fontSize: '0.85rem' }}>{mode === 'login' ? t.signIn : t.signUp}</p>
        </div>

        {/* Mode toggle */}
        <div style={{ display: 'flex', background: '#161b22', border: '1px solid #2a3441', borderRadius: 10, padding: 4, marginBottom: 24 }}>
          {(['login', 'signup'] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setMessage(null) }}
              style={{ flex: 1, padding: '10px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem', transition: 'all 0.2s',
                background: mode === m ? 'linear-gradient(135deg,#6b8cff,#a78bfa)' : 'transparent',
                color: mode === m ? '#fff' : '#8b949e' }}>
              {m === 'login' ? t.modeLogin : t.modeSignup}
            </button>
          ))}
        </div>

        {/* Message */}
        {message && (
          <div style={{ marginBottom: 16, padding: '12px 14px', borderRadius: 8, fontSize: '0.85rem', lineHeight: 1.6,
            background: message.type === 'error' ? 'rgba(248,81,73,0.08)' : 'rgba(63,185,80,0.08)',
            border: `1px solid ${message.type === 'error' ? 'rgba(248,81,73,0.3)' : 'rgba(63,185,80,0.3)'}`,
            color: message.type === 'error' ? '#f85149' : '#3fb950' }}>
            {message.text}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: '#8b949e', marginBottom: 6, fontWeight: 600 }}>{t.emailLabel}</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              placeholder="ti@email.com" style={inputStyle} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: '#8b949e', marginBottom: 6, fontWeight: 600 }}>{t.passwordLabel}</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
              placeholder={mode === 'signup' ? t.passwordPlaceholderSignup : t.passwordPlaceholderLogin} style={inputStyle} />
          </div>
          <button type="submit" disabled={loading}
            style={{ padding: '13px', background: 'linear-gradient(135deg,#6b8cff,#a78bfa)', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: '0.95rem', cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.7 : 1, marginTop: 4 }}>
            {loading ? t.waiting : mode === 'login' ? t.btnLogin : t.btnSignup}
          </button>
        </form>

        {/* Magic link divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '18px 0' }}>
          <div style={{ flex: 1, height: 1, background: '#2a3441' }} />
          <span style={{ fontSize: '0.78rem', color: '#8b949e' }}>{t.or}</span>
          <div style={{ flex: 1, height: 1, background: '#2a3441' }} />
        </div>

        <button onClick={handleMagicLink} disabled={loading}
          style={{ width: '100%', padding: '12px', background: '#161b22', border: '1px solid #2a3441', borderRadius: 10, color: '#c9d1d9', fontWeight: 600, fontSize: '0.88rem', cursor: loading ? 'wait' : 'pointer' }}>
          {t.magicLinkBtn}
        </button>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.8rem', color: '#8b949e' }}>
          {t.savedNote} <Link href="/results" style={{ color: '#6b8cff', textDecoration: 'none' }}>{t.backToResults}</Link>
        </p>
      </div>
    </main>
  )
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ color: '#8b949e' }}>Učitavanje…</span></div>}>
      <AuthInner />
    </Suspense>
  )
}
