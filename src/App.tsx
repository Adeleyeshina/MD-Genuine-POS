import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import {
  ComingSoonPage,
  MaintenancePage,
  NotFoundPage,
  ProtectedRoute,
  ServerErrorPage,
  UnauthorizedPage,
} from '@/modules/auth'
import { CreateProductPage } from '@/modules/products'

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route element={<AppLayout />}>
        <Route
          path="/dashboard"
          element={
            <div className="rounded-[10px] bg-brand-white border border-secondary-soft p-6">
              <h1 className="heading-3 text-grey-900">Dashboard</h1>
              <p className="text-large text-grey-600 mt-1">
                Sidebar & AppLayout shell is ready.
              </p>
            </div>
          }
        />
        <Route
          path="/pos"
          element={
            <div className="rounded-[10px] bg-brand-white border border-secondary-soft p-6">
              <h1 className="heading-3 text-grey-900">POS Terminal</h1>
            </div>
          }
        />

        <Route element={<ProtectedRoute permission="products:create" />}>
          <Route path="/products/create" element={<CreateProductPage />} />
        </Route>
      </Route>

      <Route path="/500" element={<ServerErrorPage />} />
      <Route path="/maintenance" element={<MaintenancePage />} />
      <Route path="/coming-soon" element={<ComingSoonPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
