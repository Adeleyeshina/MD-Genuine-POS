import { Route } from 'react-router-dom'
import { ProtectedRoute } from '@/modules/auth'
import DashboardPage from './pages/DashboardPage'
import SalesDashboardPage from './pages/SalesDashboardPage'

export const dashboardRoutes = (
  <>
    <Route
      element={<ProtectedRoute permission="dashboard:view" roles={['admin']} />}
    >
      <Route path="/dashboard" element={<DashboardPage />} />
    </Route>

    <Route element={<ProtectedRoute permission="dashboard:view" />}>
      <Route path="/dashboard/sales" element={<SalesDashboardPage />} />
    </Route>
  </>
)
