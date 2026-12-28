import { Route } from 'react-router-dom'
import { ProtectedRoute } from '@/modules/auth'
import LowStocksPage from './pages/LowStocksPage'
import ManageStockPage from './pages/ManageStockPage'

export const inventoryRoutes = (
  <Route element={<ProtectedRoute permission="inventory:view" />}>
    <Route path="/stock" element={<ManageStockPage />} />
    <Route path="/inventory/low-stock" element={<LowStocksPage />} />
  </Route>
)
