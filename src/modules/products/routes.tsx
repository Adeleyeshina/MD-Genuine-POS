import { Route } from 'react-router-dom'
import { ProtectedRoute } from '@/modules/auth'
import CreateProductPage from './pages/CreateProductPage'
import ProductsPage from './pages/ProductsPage'

export const productRoutes = (
  <>
    <Route element={<ProtectedRoute permission="products:view" />}>
      <Route path="/products" element={<ProductsPage />} />
    </Route>

    <Route element={<ProtectedRoute permission="products:create" />}>
      <Route path="/products/create" element={<CreateProductPage />} />
    </Route>

    <Route element={<ProtectedRoute permission="products:edit" />}>
      <Route path="/products/:id/edit" element={<CreateProductPage />} />
    </Route>
  </>
)
