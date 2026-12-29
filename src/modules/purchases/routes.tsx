import { Route } from 'react-router-dom'
import { ProtectedRoute } from '@/modules/auth'
import PurchasesPage from './pages/PurchasesPage'
import SuppliersPage from './pages/SuppliersPage'

export const purchaseRoutes = (
  <>
    <Route element={<ProtectedRoute permission="suppliers:view" />}>
      <Route path="/peoples/suppliers" element={<SuppliersPage />} />
    </Route>
    <Route element={<ProtectedRoute permission="purchases:view" />}>
      <Route path="/purchases" element={<PurchasesPage />} />
    </Route>
  </>
)
