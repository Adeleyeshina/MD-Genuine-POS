import { Route } from 'react-router-dom'
import { ProtectedRoute } from '@/modules/auth'
import InvoicesPage from './pages/InvoicesPage'
import QuotationsPage from './pages/QuotationsPage'
import SalesOrdersPage from './pages/SalesOrdersPage'
import SalesReturnsPage from './pages/SalesReturnsPage'

export const salesRoutes = (
  <>
    <Route element={<ProtectedRoute permission="sales:view" />}>
      <Route path="/sales" element={<SalesOrdersPage />} />
      <Route path="/sales/invoices" element={<InvoicesPage />} />
      <Route path="/sales/quotations" element={<QuotationsPage />} />
    </Route>
    <Route element={<ProtectedRoute permission="sales:refund" />}>
      <Route path="/sales/returns" element={<SalesReturnsPage />} />
    </Route>
  </>
)
