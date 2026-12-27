import { Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import ChangePasswordPage from './pages/ChangePasswordPage'
import ComingSoonPage from './pages/ComingSoonPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import LoginPage from './pages/LoginPage'
import MaintenancePage from './pages/MaintenancePage'
import ServerErrorPage from './pages/ServerErrorPage'
import UnauthorizedPage from './pages/UnauthorizedPage'

export const authRoutes = (
  <>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/500" element={<ServerErrorPage />} />
    <Route path="/maintenance" element={<MaintenancePage />} />
    <Route path="/coming-soon" element={<ComingSoonPage />} />
    <Route path="/unauthorized" element={<UnauthorizedPage />} />
  </>
)

export const protectedAuthRoutes = (
  <Route element={<ProtectedRoute />}>
    <Route path="/change-password" element={<ChangePasswordPage />} />
  </Route>
)
