import { Route } from 'react-router-dom'
import { ProtectedRoute } from '@/modules/auth'
import CreateProductPage from './pages/CreateProductPage'

export const productRoutes = (
  <Route element={<ProtectedRoute permission="products:create" />}>
    <Route path="/products/create" element={<CreateProductPage />} />
  </Route>
)
