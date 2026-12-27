import { Route } from 'react-router-dom'
import { ProtectedRoute } from '@/modules/auth'
import BranchesPage from './pages/BranchesPage'
import BusinessSettingsPage from './pages/BusinessSettingsPage'

export const settingsRoutes = (
  <>
    <Route element={<ProtectedRoute permission="settings:manage" />}>
      <Route path="/settings" element={<BusinessSettingsPage />} />
    </Route>

    <Route element={<ProtectedRoute permission="stores:manage" />}>
      <Route path="/peoples/stores" element={<BranchesPage />} />
    </Route>
  </>
)
