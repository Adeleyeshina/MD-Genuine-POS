import { Route } from 'react-router-dom'
import { ProtectedRoute } from '@/modules/auth'
import RolesPermissionsPage from './pages/RolesPermissionsPage'
import StaffListPage from './pages/StaffListPage'

export const staffRoutes = (
  <>
    <Route element={<ProtectedRoute permission="staff:view" />}>
      <Route path="/staff" element={<StaffListPage />} />
    </Route>

    <Route element={<ProtectedRoute permission="roles:manage" />}>
      <Route path="/staff/roles" element={<RolesPermissionsPage />} />
    </Route>
  </>
)
