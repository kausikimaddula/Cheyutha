import { Link, useParams } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { getReceipt, receiptPdfUrl } from '../lib/api.js'
import { getDonorId } from '../lib/storage.js'
import { formatCause, formatDateTime } from '../lib/format.js'

export default function ReceiptPage() {
  const { transactionId } = useParams()
  const donorId = getDonorId()

  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [data, setData] = useState(null)

  const pdfHref = useMemo(() => {
    if (!donorId || !transactionId) return ''
    return receiptPdfUrl({ donorId, transactionId })
  }, [donorId, transactionId])

  useEffect(() => {
    let mounted = true
    async function load() {
      setBusy(true)
      setError('')
      try {
        if (!donorId) {
          throw new Error('Missing donorId. Make a donation first or open Dashboard to set donorId.')
        }
        const payload = await getReceipt({ donorId, transactionId })
        if (mounted) setData(payload)
      } catch (err) {
        if (mounted) setError(err?.message || 'Failed to load receipt')
      } finally {
        if (mounted) setBusy(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [donorId, transactionId])

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Donation receipt</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Keep this transaction ID for reference.
        </p>

        {busy && <div className="muted">Loading…</div>}
        {error && <div className="error">{error}</div>}

        {!busy && !error && data?.receipt && (
          <div className="grid" style={{ gap: 10 }}>
            <div className="grid grid-2">
              <div>
                <div className="label">Donor</div>
                <div style={{ fontWeight: 800 }}>{data.receipt.donorName}</div>
                <div className="muted">{data.receipt.donorEmail}</div>
              </div>
              <div>
                <div className="label">Transaction</div>
                <div style={{ fontWeight: 800 }}>{data.receipt.transactionId}</div>
                <div className="muted">{formatDateTime(data.receipt.date)}</div>
              </div>
            </div>

            <div className="grid grid-2">
              <div>
                <div className="label">Cause</div>
                <div style={{ fontWeight: 800 }}>{formatCause(data.receipt.cause)}</div>
              </div>
              <div>
                <div className="label">Amount</div>
                <div style={{ fontWeight: 800 }}>
                  {data.receipt.currency} {data.receipt.amount}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
              <Link className="btn btn-secondary" to="/dashboard">
                View Dashboard
              </Link>
              {pdfHref && (
                <a className="btn" href={pdfHref} target="_blank" rel="noreferrer">
                  Download PDF Receipt
                </a>
              )}
            </div>

            <div className="card callout" style={{ marginTop: 10 }}>
              <div className="proof-photo-title" style={{ fontWeight: 900 }}>Proof photos</div>
              <div className="muted" style={{ marginTop: 6 }}>
                Admins upload proof photos within 24 hours. Check your Dashboard for updates.
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <div style={{ fontWeight: 900 }}>Donor ID (for your dashboard)</div>
        <div className="muted" style={{ marginTop: 6 }}>
          This app stores a donor ID locally in your browser to show donation history.
        </div>
        <div style={{ marginTop: 10, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace' }}>
          {donorId || 'Not set'}
        </div>
      </div>
    </div>
  )
}
