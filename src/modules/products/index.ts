export { default as BrandsPage } from './pages/BrandsPage'
export { default as CategoriesPage } from './pages/CategoriesPage'
export { default as CreateProductPage } from './pages/CreateProductPage'
export { default as ProductsPage } from './pages/ProductsPage'
export { default as UnitsPage } from './pages/UnitsPage'
export { default as VariantAttributesPage } from './pages/VariantAttributesPage'
export { productRoutes } from './routes'
export { useCatalogStore } from './stores/catalogStore'
export { useProductStore } from './stores/productStore'
export type { Brand, Category, Unit, VariantAttribute } from './types/catalog'
export type {
  CreateProductFormValues,
  Product,
  ProductType,
} from './types/product'
