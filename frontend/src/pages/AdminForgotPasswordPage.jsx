import { useState } from 'react'
import { Link } from 'react-router-dom'
import { adminForgotPassword } from '../lib/api.js'

export default function AdminForgotPasswordPage() {
  const [username, setUsername] = useState('')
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
      const payload = await adminForgotPassword({ username })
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
        <h2 style={{ marginTop: 0 }}>Admin forgot password</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Enter your admin username to reset your password.
        </p>

        <form onSubmit={onSubmit} className="grid" style={{ gap: 12, marginTop: 12 }}>
          <div>
            <label className="label">Username</label>
            <input
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Admin username"
              autoComplete="username"
            />
          </div>

          {error && <div className="error">{error}</div>}
          {message && <div className="card" style={{ background: 'rgba(255,255,255,0.06)' }}>{message}</div>}

          {devToken && (
            <div className="card callout">
              <div style={{ fontWeight: 900 }}>Dev reset token</div>
              <div className="muted" style={{ marginTop: 6 }}>
                Copy this token into the admin reset page.
              </div>
              <div style={{ marginTop: 10, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace' }}>{devToken}</div>
              <div style={{ marginTop: 10 }}>
                <Link className="btn" to={`/admin/reset-password?token=${encodeURIComponent(devToken)}`}>
                  Reset admin password
                </Link>
              </div>
            </div>
          )}

          <button className="btn" disabled={busy} type="submit">
            {busy ? 'Sending…' : 'Send reset instructions'}
          </button>
        </form>

        <div className="muted" style={{ marginTop: 12 }}>
          <Link to="/admin/login" style={{ textDecoration: 'underline' }}>
            Back to admin login
          </Link>
        </div>
      </div>
    </div>
  )
}
