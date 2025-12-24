import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { donorResetPassword } from '../lib/api.js'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const tokenFromUrl = useMemo(() => params.get('token') || '', [params])

  const [token, setToken] = useState(tokenFromUrl)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!token) {
      setError('Reset token is required.')
      return
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setBusy(true)
    try {
      const payload = await donorResetPassword({ token, password })
      setMessage(payload?.message || 'Password updated successfully.')
      setTimeout(() => navigate('/login'), 800)
    } catch (err) {
      setError(err?.message || 'Reset failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid" style={{ maxWidth: 560, margin: '0 auto' }}>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Reset password</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Set a new password for your donor account.
        </p>

        <form onSubmit={onSubmit} className="grid" style={{ gap: 12, marginTop: 12 }}>
          <div>
            <label className="label">Reset token</label>
            <input
              className="input"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste token"
              autoComplete="one-time-code"
            />
          </div>

          <div>
            <label className="label">New password</label>
            <input
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="At least 6 characters"
              autoComplete="new-password"
            />
          </div>

          <div>
            <label className="label">Confirm new password</label>
            <input
              className="input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              type="password"
              placeholder="Re-enter new password"
              autoComplete="new-password"
            />
          </div>

          {error && <div className="error">{error}</div>}
          {message && <div className="card" style={{ background: 'rgba(255,255,255,0.06)' }}>{message}</div>}

          <button className="btn" disabled={busy} type="submit">
            {busy ? 'Updating…' : 'Update password'}
          </button>
        </form>

        <div className="muted" style={{ marginTop: 12 }}>
          <Link to="/login" style={{ textDecoration: 'underline' }}>
            Back to login
          </Link>
        </div>
      </div>
    </div>
  )
}
