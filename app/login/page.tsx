'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError('Correu o contrasenya incorrectes.')
      setLoading(false)
    } else {
      router.push('/')
      router.refresh()
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-box">
        <div className="login-logo">
          <svg width="52" height="52" viewBox="0 0 80 80">
            <polygon points="40,4 72,22 72,58 40,76 8,58 8,22" fill="#F5A800"/>
            <text x="40" y="52" textAnchor="middle" fontSize="38" fontFamily="Georgia,serif" fill="white" fontWeight="700">e</text>
          </svg>
          <div>
            <div className="login-title">ESCOLA ACESCO</div>
            <div className="login-subtitle">Gestió d&apos;Entrades</div>
          </div>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label className="form-label">Correu electrònic</label>
            <input
              className="form-input"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="secretaria@acesco.cat"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="form-label">Contrasenya</label>
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          {error && <div className="form-error">⚠️ {error}</div>}
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ marginTop: '6px', justifyContent: 'center' }}>
            {loading ? 'Entrant...' : '🔐 Accedir'}
          </button>
        </form>
      </div>
    </div>
  )
}
