import { Link } from 'react-router-dom'

export default function HomePage() {
  return (
    <div className="grid" style={{ gap: 18 }}>
      <div className="card">
        <h1 style={{ margin: 0, fontSize: 28, lineHeight: 1.2 }}>Donate with trust and transparency</h1>
        <p className="muted" style={{ marginTop: 10 }}>
          Cheyutha helps donors support real social welfare with clear receipts and proof photos uploaded within 24 hours.
        </p>

        <div className="grid grid-2" style={{ marginTop: 14 }}>
          <div className="card" style={{ background: '#f9fafb' }}>
            <div style={{ fontWeight: 800 }}>Children Healthcare</div>
            <div className="muted" style={{ marginTop: 6 }}>
              Support essential care, medicines, and health checkups for children.
            </div>
          </div>
          <div className="card" style={{ background: '#f9fafb' }}>
            <div style={{ fontWeight: 800 }}>Food Donation</div>
            <div className="muted" style={{ marginTop: 6 }}>
              Provide nutritious meals and groceries to families in need.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
          <Link to="/donate" className="btn">
            Donate Now
          </Link>
          <Link to="/dashboard" className="btn btn-secondary">
            View My Donations
          </Link>
        </div>
      </div>

      <div className="card">
        <div style={{ fontWeight: 900, marginBottom: 8 }}>How it works</div>
        <div className="grid grid-2">
          <div>
            <div className="badge">1</div>
            <div style={{ fontWeight: 800, marginTop: 8 }}>Donate</div>
            <div className="muted">Choose a cause and amount, then confirm a secure payment simulation.</div>
          </div>
          <div>
            <div className="badge">2</div>
            <div style={{ fontWeight: 800, marginTop: 8 }}>Receipt</div>
            <div className="muted">Get an instant digital receipt with a transaction ID and date.</div>
          </div>
          <div>
            <div className="badge">3</div>
            <div style={{ fontWeight: 800, marginTop: 8 }}>Proof photos</div>
            <div className="muted">Admins upload proof photos and link them to your donation within 24 hours.</div>
          </div>
          <div>
            <div className="badge">4</div>
            <div style={{ fontWeight: 800, marginTop: 8 }}>Dashboard</div>
            <div className="muted">See donation history and proof photos in your personal dashboard.</div>
          </div>
        </div>
      </div>
    </div>
  )
}
