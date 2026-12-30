import { Route } from 'react-router-dom'
import { ProtectedRoute } from '@/modules/auth'
import CustomersPage from './pages/CustomersPage'
import PosPage from './pages/PosPage'

export const posTerminalRoutes = (
  <Route element={<ProtectedRoute permission="pos:access" />}>
    <Route path="/pos" element={<PosPage />} />
  </Route>
)

export const posRoutes = (
  <Route element={<ProtectedRoute permission="customers:view" />}>
    <Route path="/peoples/customers" element={<CustomersPage />} />
  </Route>
)
