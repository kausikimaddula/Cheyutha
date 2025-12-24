import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminLogin } from '../lib/api.js'
import { setAdminToken } from '../lib/storage.js'

export default function AdminLoginPage() {
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')

    setBusy(true)
    try {
      const payload = await adminLogin({ username, password })
      setAdminToken(payload.token)
      navigate('/admin/panel')
    } catch (err) {
      if (err?.status === 401) {
        setError('Invalid credentials. Use the ADMIN_USERNAME/ADMIN_PASSWORD from backend/.env (and re-run seed:admin if needed).')
      } else {
        setError(err?.message || 'Login failed')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid grid-2">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Admin login</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Admins can upload proof photos within 24 hours and generate receipts.
        </p>

        <form onSubmit={onSubmit} className="grid" style={{ gap: 12, marginTop: 12 }}>
          <div>
            <label className="label">Username</label>
            <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Enter ADMIN_USERNAME from backend/.env" />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
          </div>

          <div className="muted" style={{ marginTop: -4 }}>
            <Link to="/admin/forgot-password" style={{ textDecoration: 'underline' }}>
              Forgot password?
            </Link>
          </div>

          {error && <div className="error">{error}</div>}
          <button className="btn" disabled={busy} type="submit">
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>

      <div className="card">
        <div style={{ fontWeight: 900 }}>Default dev admin</div>
        <div className="muted" style={{ marginTop: 8 }}>
          Use the seeded admin credentials from backend `.env` (see backend README). In production, store strong credentials
          and rotate secrets.
        </div>
      </div>
    </div>
  )
}
