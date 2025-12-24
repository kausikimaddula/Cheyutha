import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminDownloadReceiptPdf, adminGetReceipt, adminListDonations, adminUploadPhotos, publicFileUrl } from '../lib/api.js'
import { formatCause, formatDateTime, within24h } from '../lib/format.js'
import { clearAdminToken, getAdminToken } from '../lib/storage.js'

export default function AdminPanelPage() {
  const navigate = useNavigate()
  const token = getAdminToken()

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [donations, setDonations] = useState([])

  const [caption, setCaption] = useState('')
  const [selectedFiles, setSelectedFiles] = useState([])
  const [selectedDonationId, setSelectedDonationId] = useState('')

  const selectedDonation = useMemo(() => donations.find((d) => d._id === selectedDonationId) || null, [donations, selectedDonationId])

  async function load() {
    setError('')
    setBusy(true)
    try {
      const payload = await adminListDonations()
      setDonations(payload.donations || [])
    } catch (err) {
      if (err?.status === 401) {
        navigate('/admin/login')
        return
      }
      setError(err?.message || 'Failed to load donations')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (!token) {
      navigate('/admin/login')
      return
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  async function onUpload(e) {
    e.preventDefault()
    setError('')

    if (!selectedDonationId) {
      setError('Select a donation first.')
      return
    }
    if (!selectedFiles.length) {
      setError('Select at least one photo.')
      return
    }

    setBusy(true)
    try {
      await adminUploadPhotos({ donationId: selectedDonationId, files: selectedFiles, caption })
      setSelectedFiles([])
      setCaption('')
      await load()
    } catch (err) {
      setError(err?.message || 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  async function onDownloadPdf(donationId) {
    setError('')
    try {
      const blob = await adminDownloadReceiptPdf({ donationId })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `receipt-${donationId}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      setError(err?.message || 'Download failed')
    }
  }

  async function onViewReceipt(donationId) {
    setError('')
    try {
      const payload = await adminGetReceipt({ donationId })
      const text = JSON.stringify(payload.receipt, null, 2)
      alert(text)
    } catch (err) {
      setError(err?.message || 'Failed to fetch receipt')
    }
  }

  if (!token) return null

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0 }}>Admin panel</h2>
          <div className="muted" style={{ marginTop: 6 }}>
            Upload proof photos within 24 hours and generate receipts.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" type="button" onClick={load} disabled={busy}>
            Refresh
          </button>
          <button
            className="btn"
            type="button"
            onClick={() => {
              clearAdminToken()
              navigate('/admin/login')
            }}
          >
            Sign out
          </button>
        </div>
      </div>

      {error && <div className="card error">{error}</div>}

      <div className="grid grid-2">
        <div className="card">
          <div style={{ fontWeight: 900, marginBottom: 10 }}>Upload proof photos (within 24h)</div>
          <form onSubmit={onUpload} className="grid" style={{ gap: 12 }}>
            <div>
              <label className="label">Donation</label>
              <select className="input" value={selectedDonationId} onChange={(e) => setSelectedDonationId(e.target.value)}>
                <option value="">Select a donation…</option>
                {donations.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.receipt?.transactionId} — {formatCause(d.cause)} — {d.currency} {d.amount}
                  </option>
                ))}
              </select>
              {selectedDonation && (
                <div className="muted" style={{ marginTop: 6 }}>
                  Created: {formatDateTime(selectedDonation.createdAt)} | Upload window:{' '}
                  {within24h(selectedDonation.createdAt) ? 'open' : 'closed'}
                </div>
              )}
            </div>

            <div>
              <label className="label">Caption (optional)</label>
              <input className="input" value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="e.g. Grocery kit distribution" />
            </div>

            <div>
              <label className="label">Photos (max 5, 5MB each)</label>
              <input
                className="input"
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
              />
              <div className="muted" style={{ marginTop: 6 }}>
                Selected: {selectedFiles.length}
              </div>
            </div>

            <button className="btn" disabled={busy} type="submit">
              {busy ? 'Uploading…' : 'Upload photos'}
            </button>
          </form>
        </div>

        <div className="card">
          <div style={{ fontWeight: 900, marginBottom: 10 }}>Recent donations</div>
          <div className="muted" style={{ marginBottom: 10 }}>Showing latest 200 (backend limit).</div>

          <div className="grid" style={{ gap: 12 }}>
            {donations.map((d) => (
              <div key={d._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontWeight: 900 }}>{d.donorName}</div>
                    <div className="muted">{d.donorEmail}</div>
                    <div className="muted">{formatDateTime(d.createdAt)}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 900 }}>
                      {d.currency} {d.amount}
                    </div>
                    <div className="muted">{formatCause(d.cause)}</div>
                    <div className="muted">{d.receipt?.transactionId}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10, alignItems: 'center' }}>
                  <span className="badge">Proof window: {within24h(d.createdAt) ? 'open' : 'closed'}</span>
                  <span className="badge">Photos: {d.photos?.length || 0}</span>
                  <button className="btn btn-secondary" type="button" onClick={() => onViewReceipt(d._id)}>
                    View receipt
                  </button>
                  <button className="btn" type="button" onClick={() => onDownloadPdf(d._id)}>
                    Download PDF
                  </button>
                </div>

                {d.photos?.length > 0 && (
                  <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
                    {d.photos.map((p) => (
                      <a key={p.url} href={publicFileUrl(p.url)} target="_blank" rel="noreferrer" className="card proof-photo-card" style={{ padding: 10 }}>
                        <img
                          src={publicFileUrl(p.url)}
                          alt={p.caption || 'Proof'}
                          className="proof-photo-img"
                          style={{ width: '100%', height: 110, objectFit: 'cover', borderRadius: 10 }}
                        />
                        <div className="muted" style={{ marginTop: 6 }}>
                          {p.caption || 'Proof photo'}
                        </div>
                        <div className="muted">{formatDateTime(p.uploadedAt)}</div>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
