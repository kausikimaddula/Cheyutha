import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { donorSignup } from '../lib/api.js'
import { setDonorToken } from '../lib/storage.js'

function getPasswordStrength(password) {
  const value = password || ''
  if (!value) return { score: 0, label: 'Enter a password', hint: '' }

  let score = 0
  if (value.length >= 8) score += 1
  if (value.length >= 12) score += 1
  if (/[A-Z]/.test(value)) score += 1
  if (/[0-9]/.test(value)) score += 1
  if (/[^A-Za-z0-9]/.test(value)) score += 1

  if (value.length < 6) {
    return { score: 0, label: 'Too short', hint: 'Use at least 6 characters.' }
  }

  if (score <= 2) return { score: 2, label: 'Weak', hint: 'Add length or a mix of characters.' }
  if (score <= 4) return { score: 4, label: 'Good', hint: 'Nice—this is reasonably strong.' }
  return { score: 5, label: 'Strong', hint: 'Great—strong and hard to guess.' }
}

export default function SignupPage() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [confirmTouched, setConfirmTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const strength = getPasswordStrength(password)
  const passwordsMatch = password && confirmPassword && password === confirmPassword
  const passwordsMismatch = confirmTouched && confirmPassword && password !== confirmPassword

  async function onSubmit(e) {
    e.preventDefault()
    setError('')

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (!confirmPassword) {
      setError('Please confirm your password.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setBusy(true)
    try {
      const payload = await donorSignup({ name, email, password })
      setDonorToken(payload.token)
      navigate('/dashboard')
    } catch (err) {
      if (err?.status === 409) {
        setError('Email is already registered. Try logging in instead.')
      } else {
        setError(err?.message || 'Signup failed')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid" style={{ maxWidth: 560, margin: '0 auto' }}>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Create your donor account</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Track every donation with full transparency
        </p>

        <form id="signup-form" onSubmit={onSubmit} className="grid" style={{ gap: 12, marginTop: 12 }}>
          <div>
            <label className="label">Full name</label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              autoComplete="name"
            />
          </div>
          <div>
            <label className="label">Email</label>
            <input
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              aria-describedby="email-help"
            />
            <div id="email-help" className="helper">Donation receipts are sent here.</div>
          </div>
          <div>
            <label className="label">Password</label>
            <div className="input-icon-wrap">
              <input
                className="input input--with-icon"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type={showPassword ? 'text' : 'password'}
                placeholder="At least 6 characters"
                autoComplete="new-password"
                aria-describedby="password-strength"
              />
              <button
                className="input-icon-btn"
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" stroke="currentColor" strokeWidth="2" />
                    <path d="M4 4l16 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" stroke="currentColor" strokeWidth="2" />
                    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                  </svg>
                )}
              </button>
            </div>
            <div id="password-strength" className="strength" aria-live="polite">
              <div className="strength-top">
                <div className="muted">Strength: <span className="strength-label">{strength.label}</span></div>
                <div className="muted">Min 6 chars</div>
              </div>
              <div className="strength-bar" role="progressbar" aria-valuemin={0} aria-valuemax={5} aria-valuenow={strength.score} aria-label="Password strength">
                <div className="strength-fill" style={{ width: `${Math.min(100, (strength.score / 5) * 100)}%` }} />
              </div>
              {strength.hint && <div className="helper">{strength.hint}</div>}
            </div>
          </div>
          <div>
            <label className="label">Confirm password</label>
            <div className="input-icon-wrap">
              <input
                className="input input--with-icon"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onBlur={() => setConfirmTouched(true)}
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                aria-invalid={passwordsMismatch ? 'true' : 'false'}
                aria-describedby="confirm-help"
              />
              <button
                className="input-icon-btn"
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" stroke="currentColor" strokeWidth="2" />
                    <path d="M4 4l16 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" stroke="currentColor" strokeWidth="2" />
                    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                  </svg>
                )}
              </button>
            </div>
            <div id="confirm-help" className={passwordsMatch ? 'helper helper-ok' : passwordsMismatch ? 'helper helper-warn' : 'helper'} aria-live="polite">
              {passwordsMatch ? 'Passwords match.' : passwordsMismatch ? 'Passwords do not match.' : ' '}
            </div>
          </div>

          {error && <div className="error">{error}</div>}

          <button className="btn hide-on-mobile" disabled={busy} type="submit">
            {busy ? 'Creating…' : 'Create my donor account'}
          </button>
        </form>

        <div className="muted" style={{ marginTop: 12 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ textDecoration: 'underline' }}>
            Log in →
          </Link>
        </div>

        <div className="muted" style={{ marginTop: 10 }}>
          Receipts and proof photos uploaded within 24 hours (admin-verified)
        </div>
      </div>

      <div className="mobile-sticky-cta" aria-hidden="false">
        <div className="mobile-sticky-cta-inner">
          <button className="btn" disabled={busy} type="submit" form="signup-form">
            {busy ? 'Creating…' : 'Create my donor account'}
          </button>
        </div>
      </div>
    </div>
  )
}
