import { Route } from 'react-router-dom'
import { ProtectedRoute } from '@/modules/auth'
import BrandsPage from './pages/BrandsPage'
import CategoriesPage from './pages/CategoriesPage'
import CreateProductPage from './pages/CreateProductPage'
import ProductsPage from './pages/ProductsPage'
import UnitsPage from './pages/UnitsPage'
import VariantAttributesPage from './pages/VariantAttributesPage'

export const productRoutes = (
  <>
    <Route element={<ProtectedRoute permission="products:view" />}>
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/products/categories" element={<CategoriesPage />} />
      <Route path="/products/brands" element={<BrandsPage />} />
      <Route path="/products/units" element={<UnitsPage />} />
      <Route path="/products/variants" element={<VariantAttributesPage />} />
    </Route>

    <Route element={<ProtectedRoute permission="products:create" />}>
      <Route path="/products/create" element={<CreateProductPage />} />
    </Route>

    <Route element={<ProtectedRoute permission="products:edit" />}>
      <Route path="/products/:id/edit" element={<CreateProductPage />} />
    </Route>
  </>
)
