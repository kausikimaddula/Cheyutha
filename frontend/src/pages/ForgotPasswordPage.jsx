import { useState } from 'react'
import { Link } from 'react-router-dom'
import { donorForgotPassword } from '../lib/api.js'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [devToken, setDevToken] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setDevToken('')

    setBusy(true)
    try {
      const payload = await donorForgotPassword({ email })
      setMessage(payload?.message || 'If an account exists, you will receive reset instructions.')
      if (payload?.resetToken) setDevToken(payload.resetToken)
    } catch (err) {
      setError(err?.message || 'Request failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid" style={{ maxWidth: 560, margin: '0 auto' }}>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Forgot password</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Enter your email and we’ll help you reset your donor password.
        </p>

        <form onSubmit={onSubmit} className="grid" style={{ gap: 12, marginTop: 12 }}>
          <div>
            <label className="label">Email</label>
            <input
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          {error && <div className="error">{error}</div>}
          {message && <div className="card" style={{ background: 'rgba(255,255,255,0.06)' }}>{message}</div>}

          {devToken && (
            <div className="card callout">
              <div style={{ fontWeight: 900 }}>Dev reset token</div>
              <div className="muted" style={{ marginTop: 6 }}>
                Copy this token into the reset page.
              </div>
              <div style={{ marginTop: 10, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace' }}>{devToken}</div>
              <div style={{ marginTop: 10 }}>
                <Link className="btn" to={`/reset-password?token=${encodeURIComponent(devToken)}`}>
                  Reset password
                </Link>
              </div>
            </div>
          )}

          <button className="btn" disabled={busy} type="submit">
            {busy ? 'Sending…' : 'Send reset instructions'}
          </button>
        </form>

        <div className="muted" style={{ marginTop: 12 }}>
          Remembered it?{' '}
          <Link to="/login" style={{ textDecoration: 'underline' }}>
            Back to login
          </Link>
        </div>
      </div>
    </div>
  )
}
