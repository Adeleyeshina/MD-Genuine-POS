import { Route } from 'react-router-dom'
import { ProtectedRoute } from '@/modules/auth'
import LowStocksPage from './pages/LowStocksPage'

export const inventoryRoutes = (
  <Route element={<ProtectedRoute permission="inventory:view" />}>
    <Route path="/inventory/low-stock" element={<LowStocksPage />} />
  </Route>
)
