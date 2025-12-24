import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { donorLogin } from '../lib/api.js'
import { setDonorToken } from '../lib/storage.js'

export default function LoginPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')

    setBusy(true)
    try {
      const payload = await donorLogin({ email, password })
      setDonorToken(payload.token)
      navigate('/dashboard')
    } catch (err) {
      if (err?.status === 401) {
        setError('Invalid email or password.')
      } else {
        setError(err?.message || 'Login failed')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid" style={{ maxWidth: 560, margin: '0 auto' }}>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Login</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Login to view your donation history across devices.
        </p>

        <form onSubmit={onSubmit} className="grid" style={{ gap: 12, marginTop: 12 }}>
          <div>
            <label className="label">Email</label>
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@example.com" />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Your password" />
          </div>

          <div className="muted" style={{ marginTop: -4 }}>
            <Link to="/forgot-password" style={{ textDecoration: 'underline' }}>
              Forgot password?
            </Link>
          </div>

          {error && <div className="error">{error}</div>}

          <button className="btn" disabled={busy} type="submit">
            {busy ? 'Signing in…' : 'Login'}
          </button>
        </form>

        <div className="muted" style={{ marginTop: 12 }}>
          New here? <Link to="/signup" style={{ textDecoration: 'underline' }}>Create an account</Link>
        </div>

        <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.18)' }}>
          <div className="muted">
            Admin access: <Link to="/admin/login" style={{ textDecoration: 'underline' }}>Go to Admin Login</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
