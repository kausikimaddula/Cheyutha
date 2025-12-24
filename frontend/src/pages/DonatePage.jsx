import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createDonation } from '../lib/api.js'
import { getDonorId, setDonorId } from '../lib/storage.js'

const CAUSES = [
  { value: 'CHILDREN_HEALTHCARE', label: 'Children Healthcare' },
  { value: 'FOOD_DONATION', label: 'Food Donation' },
]

export default function DonatePage() {
  const navigate = useNavigate()

  const [donorName, setDonorName] = useState('')
  const [donorEmail, setDonorEmail] = useState('')
  const [cause, setCause] = useState(CAUSES[0].value)
  const [amount, setAmount] = useState('500')
  const [confirmed, setConfirmed] = useState(false)

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const numericAmount = useMemo(() => {
    const n = Number(amount)
    return Number.isFinite(n) ? n : 0
  }, [amount])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')

    if (!confirmed) {
      setError('Please confirm the payment simulation to continue.')
      return
    }

    setBusy(true)
    try {
      const donorId = getDonorId()
      const payload = await createDonation({
        donorName,
        donorEmail,
        cause,
        amount: numericAmount,
        donorId: donorId || undefined,
      })

      setDonorId(payload.donorId)
      navigate(`/receipt/${encodeURIComponent(payload.receipt.transactionId)}`)
    } catch (err) {
      setError(err?.message || 'Donation failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid grid-2">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Make a donation</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Select a cause, enter an amount, and receive a digital receipt instantly.
        </p>

        <form onSubmit={onSubmit} className="grid" style={{ gap: 12, marginTop: 12 }}>
          <div>
            <label className="label">Donor Name</label>
            <input className="input" value={donorName} onChange={(e) => setDonorName(e.target.value)} placeholder="Your name" />
          </div>

          <div>
            <label className="label">Email</label>
            <input
              className="input"
              value={donorEmail}
              onChange={(e) => setDonorEmail(e.target.value)}
              placeholder="you@example.com"
              type="email"
            />
          </div>

          <div>
            <label className="label">Cause</label>
            <select className="input" value={cause} onChange={(e) => setCause(e.target.value)}>
              {CAUSES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Amount (INR)</label>
            <input className="input" value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="500" />
            <div className="muted" style={{ marginTop: 6 }}>
              Tip: try 100, 500, 1000.
            </div>
          </div>

          <div className="card callout">
            <div className="callout-title">Secure payment simulation</div>
            <div className="muted" style={{ marginTop: 6 }}>
              This project simulates a payment step. You can integrate a payment gateway later.
            </div>
            <label style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 10 }}>
              <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
              <span style={{ fontSize: 14 }}>I confirm the payment (simulated).</span>
            </label>
          </div>

          {error && <div className="error">{error}</div>}

          <button className="btn" disabled={busy} type="submit">
            {busy ? 'Processing…' : 'Submit Donation'}
          </button>
        </form>
      </div>

      <div className="card">
        <div style={{ fontWeight: 900 }}>What you will receive</div>
        <ul className="muted" style={{ marginTop: 10, paddingLeft: 18 }}>
          <li>Instant on-screen receipt with transaction ID</li>
          <li>Optional PDF receipt download</li>
          <li>Proof photos uploaded within 24 hours (admin enforced)</li>
          <li>Donation history in your dashboard</li>
        </ul>
      </div>
    </div>
  )
}
