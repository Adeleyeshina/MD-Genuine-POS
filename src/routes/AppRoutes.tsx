import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import { auditRoutes } from '@/modules/audit'
import { authRoutes, NotFoundPage, protectedAuthRoutes } from '@/modules/auth'
import { dashboardRoutes } from '@/modules/dashboard'
import { inventoryRoutes } from '@/modules/inventory'
import { productRoutes } from '@/modules/products'
import { settingsRoutes } from '@/modules/settings'
import { staffRoutes } from '@/modules/staff'
import { placeholderRoutes } from './placeholderRoutes'

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route element={<AppLayout />}>
        {dashboardRoutes}
        {productRoutes}
        {inventoryRoutes}
        {staffRoutes}
        {settingsRoutes}
        {auditRoutes}
        {protectedAuthRoutes}
        {placeholderRoutes}
      </Route>

      {authRoutes}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default AppRoutes
