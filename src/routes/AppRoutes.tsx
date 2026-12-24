import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import { authRoutes, NotFoundPage } from '@/modules/auth'
import { productRoutes } from '@/modules/products'
import { staffRoutes } from '@/modules/staff'

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route element={<AppLayout />}>
        <Route
          path="/dashboard"
          element={
            <div className="rounded-card bg-brand-white border border-secondary-soft p-6">
              <h1 className="heading-3 text-grey-900">Dashboard</h1>
              <p className="text-large text-grey-600 mt-1">
                Sidebar &amp; AppLayout shell is ready.
              </p>
            </div>
          }
        />
        <Route
          path="/pos"
          element={
            <div className="rounded-card bg-brand-white border border-secondary-soft p-6">
              <h1 className="heading-3 text-grey-900">POS Terminal</h1>
            </div>
          }
        />

        {productRoutes}
        {staffRoutes}
      </Route>

      {authRoutes}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default AppRoutes
