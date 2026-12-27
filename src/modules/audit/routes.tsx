import { Route } from 'react-router-dom'
import { ProtectedRoute } from '@/modules/auth'
import AuditLogPage from './pages/AuditLogPage'

export const auditRoutes = (
  <Route element={<ProtectedRoute roles={['admin']} />}>
    <Route path="/audit-logs" element={<AuditLogPage />} />
  </Route>
)
