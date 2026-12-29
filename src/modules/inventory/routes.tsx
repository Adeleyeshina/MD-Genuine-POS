import { Route } from 'react-router-dom'
import { ProtectedRoute } from '@/modules/auth'
import LowStocksPage from './pages/LowStocksPage'
import ManageStockPage from './pages/ManageStockPage'
import StockAdjustmentPage from './pages/StockAdjustmentPage'
import StockTransferPage from './pages/StockTransferPage'

export const inventoryRoutes = (
  <>
    <Route element={<ProtectedRoute permission="inventory:view" />}>
      <Route path="/stock" element={<ManageStockPage />} />
      <Route path="/inventory/low-stock" element={<LowStocksPage />} />
    </Route>
    <Route element={<ProtectedRoute permission="inventory:adjust" />}>
      <Route path="/stock/adjustment" element={<StockAdjustmentPage />} />
    </Route>
    <Route element={<ProtectedRoute permission="inventory:transfer" />}>
      <Route path="/stock/transfer" element={<StockTransferPage />} />
    </Route>
  </>
)
