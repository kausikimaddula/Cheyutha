import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { listDonations, myDonations, publicFileUrl } from '../lib/api.js'
import { formatCause, formatDateTime, within24h } from '../lib/format.js'
import { getDonorId, getDonorToken, setDonorId } from '../lib/storage.js'

export default function DashboardPage() {
  const [donorIdInput, setDonorIdInput] = useState(getDonorId())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [donations, setDonations] = useState([])

  const donorToken = getDonorToken()

  const donorId = useMemo(() => donorIdInput.trim(), [donorIdInput])

  async function load() {
    setError('')

    if (donorToken) {
      setBusy(true)
      try {
        const payload = await myDonations()
        setDonations(payload.donations || [])
      } catch (err) {
        setError(err?.message || 'Failed to load donations')
      } finally {
        setBusy(false)
      }
      return
    }

    if (!donorId) {
      setDonations([])
      return
    }

    setBusy(true)
    try {
      const payload = await listDonations({ donorId })
      setDonations(payload.donations || [])
      setDonorId(donorId)
    } catch (err) {
      setError(err?.message || 'Failed to load donations')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>My dashboard</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Enter your Donor ID to view donation history and proof photos.
        </p>

        {donorToken && (
          <div className="card" style={{ marginTop: 12 }}>
            <div style={{ fontWeight: 900 }}>Logged in</div>
            <div className="muted" style={{ marginTop: 6 }}>
              Showing donations linked to your account.
            </div>
          </div>
        )}

        {!donorToken && (
          <div className="grid" style={{ gap: 10, marginTop: 12 }}>
          <div>
            <label className="label">Donor ID</label>
            <input className="input" value={donorIdInput} onChange={(e) => setDonorIdInput(e.target.value)} placeholder="e.g. 3f1a..." />
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn" type="button" onClick={load} disabled={busy}>
              {busy ? 'Loading…' : 'Load donations'}
            </button>
            <Link className="btn btn-secondary" to="/donate">
              Make another donation
            </Link>
          </div>
          {error && <div className="error">{error}</div>}
          </div>
        )}

        {donorToken && (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            <button className="btn" type="button" onClick={load} disabled={busy}>
              {busy ? 'Loading…' : 'Refresh'}
            </button>
            <Link className="btn btn-secondary" to="/donate">
              Make another donation
            </Link>
            {error && <div className="error" style={{ width: '100%' }}>{error}</div>}
          </div>
        )}
      </div>

      <div className="card">
        <div style={{ fontWeight: 900, marginBottom: 10 }}>Donation history</div>

        {!donorToken && !donorId && <div className="muted">Enter a donor ID to see your donations.</div>}
        {donorToken && !busy && donations.length === 0 && <div className="muted">No donations found for your account yet.</div>}
        {!donorToken && donorId && !busy && donations.length === 0 && <div className="muted">No donations found yet.</div>}

        <div className="grid" style={{ gap: 12 }}>
          {donations.map((d) => (
            <div key={d._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 900 }}>{formatCause(d.cause)}</div>
                  <div className="muted">{formatDateTime(d.createdAt)}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 900 }}>
                    {d.currency} {d.amount}
                  </div>
                  <div className="muted">{d.receipt?.transactionId}</div>
                </div>
              </div>

              <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="badge">Status: {d.status}</span>
                {within24h(d.createdAt) ? (
                  <span className="badge">Proof window: open (24h)</span>
                ) : (
                  <span className="badge">Proof window: closed</span>
                )}
                {d.photos?.length ? <span className="badge">Photos: {d.photos.length}</span> : <span className="badge">Photos: 0</span>}
                {d.receipt?.transactionId && (
                  <Link className="btn btn-secondary" to={`/receipt/${encodeURIComponent(d.receipt.transactionId)}`}>
                    View receipt
                  </Link>
                )}
              </div>

              {d.photos?.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <div className="proof-photo-title" style={{ fontWeight: 900, marginBottom: 8 }}>Proof photos</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
                    {d.photos.map((p) => (
                      <a key={p.url} href={publicFileUrl(p.url)} target="_blank" rel="noreferrer" className="card proof-photo-card" style={{ padding: 10 }}>
                        <img
                          src={publicFileUrl(p.url)}
                          alt={p.caption || 'Proof'}
                          className="proof-photo-img"
                          style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 10 }}
                        />
                        <div className="muted" style={{ marginTop: 6 }}>
                          {p.caption || 'Proof photo'}
                        </div>
                        <div className="muted">{formatDateTime(p.uploadedAt)}</div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
