import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { clearAdminToken, clearDonorId, clearDonorToken, getAdminToken, getDonorId, getDonorToken } from '../lib/storage.js'

function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => (isActive ? 'nav-link nav-link--active' : 'nav-link')}
    >
      {children}
    </NavLink>
  )
}

export default function Layout() {
  const navigate = useNavigate()
  const donorId = getDonorId()
  const donorToken = getDonorToken()
  const adminToken = getAdminToken()

  return (
    <div>
      <header className="header">
        <div
          className="container"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px' }}
        >
          <div className="brand">
            <div className="brand-mark" aria-hidden="true" />
            <div>
              <div className="brand-name">Cheyutha</div>
              <div className="muted">Transparent • Verifiable • Impact-driven</div>
            </div>
          </div>

          <nav className="nav" aria-label="Primary navigation">
            {!donorToken && (
              <>
                <NavItem to="/login">Login</NavItem>
                <NavItem to="/signup">Signup</NavItem>
              </>
            )}

            {!adminToken && <NavItem to="/admin/login">Admin</NavItem>}
            {adminToken && <NavItem to="/admin/panel">Admin panel</NavItem>}

            {donorToken && <NavItem to="/dashboard">Dashboard</NavItem>}

            {(donorId || donorToken || adminToken) && (
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => {
                  clearDonorId()
                  clearDonorToken()
                  clearAdminToken()
                  navigate('/login')
                }}
              >
                Sign out
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="container page">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div className="muted">© {new Date().getFullYear()} Cheyutha</div>
          <div className="muted">Receipts and proof photos uploaded within 24 hours (admin-verified)</div>
        </div>
      </footer>
    </div>
  )
}
