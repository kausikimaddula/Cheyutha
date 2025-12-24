import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'

import Layout from './components/Layout.jsx'
import DonatePage from './pages/DonatePage.jsx'
import ReceiptPage from './pages/ReceiptPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import ResetPasswordPage from './pages/ResetPasswordPage.jsx'
import AdminLoginPage from './pages/AdminLoginPage.jsx'
import AdminForgotPasswordPage from './pages/AdminForgotPasswordPage.jsx'
import AdminResetPasswordPage from './pages/AdminResetPasswordPage.jsx'
import AdminPanelPage from './pages/AdminPanelPage.jsx'
import { getAdminToken, getDonorToken } from './lib/storage.js'

function RedirectRoot() {
  const token = getDonorToken()
  const adminToken = getAdminToken()
  return <Navigate to={token ? '/dashboard' : adminToken ? '/admin/panel' : '/login'} replace />
}

function RequireDonor({ children }) {
  const token = getDonorToken()
  if (!token) return <Navigate to="/login" replace />
  return children
}

function PublicOnly({ children }) {
  const token = getDonorToken()
  if (token) return <Navigate to="/dashboard" replace />
  return children
}

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<RedirectRoot />} />
        <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
        <Route path="/signup" element={<PublicOnly><SignupPage /></PublicOnly>} />
        <Route path="/forgot-password" element={<PublicOnly><ForgotPasswordPage /></PublicOnly>} />
        <Route path="/reset-password" element={<PublicOnly><ResetPasswordPage /></PublicOnly>} />

        <Route path="/dashboard" element={<RequireDonor><DashboardPage /></RequireDonor>} />
        <Route path="/donate" element={<RequireDonor><DonatePage /></RequireDonor>} />
        <Route path="/receipt/:transactionId" element={<RequireDonor><ReceiptPage /></RequireDonor>} />

        <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/forgot-password" element={<AdminForgotPasswordPage />} />
        <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />
        <Route path="/admin/panel" element={<AdminPanelPage />} />
        <Route path="*" element={<RedirectRoot />} />
      </Route>
    </Routes>
  )
}

export default App
