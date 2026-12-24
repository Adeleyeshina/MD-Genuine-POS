import { Route } from 'react-router-dom'
import { ProtectedRoute, type Permission, type Role } from '@/modules/auth'
import PlaceholderPage from './PlaceholderPage'

interface PlaceholderEntry {
  path: string
  title: string
  permission?: Permission
  roles?: Array<Role>
}

// Temporary demo placeholders for sidebar links whose modules are not built yet.
// Each will be remove  here when its real `src/modules/<module>/routes.tsx` is created.
const PLACEHOLDER_PAGES: Array<PlaceholderEntry> = [
  { path: '/dashboard', title: 'Admin Dashboard', permission: 'dashboard:view', roles: ['admin'] },
  { path: '/dashboard/sales', title: 'Sales Dashboard', permission: 'dashboard:view' },
  { path: '/super-admin', title: 'Super Admin Overview', roles: ['admin'] },
  { path: '/pos', title: 'POS Terminal', permission: 'pos:access' },

  // Sales & Promo
  { path: '/sales', title: 'Sales Orders', permission: 'sales:view' },
  { path: '/sales/invoices', title: 'Invoices', permission: 'sales:view' },
  { path: '/sales/returns', title: 'Sales Return', permission: 'sales:refund' },
  { path: '/sales/quotations', title: 'Quotations', permission: 'sales:view' },
  { path: '/promo/coupons', title: 'Coupons', permission: 'promo:view' },
  { path: '/promo/gift-cards', title: 'Gift Cards', permission: 'promo:view' },
  { path: '/promo/discounts', title: 'Discounts', permission: 'promo:view' },

  // Products & Catalog (excluding /products/create which is already built)
  { path: '/products', title: 'Products', permission: 'products:view' },
  { path: '/products/categories', title: 'Categories', permission: 'products:view' },
  { path: '/products/sub-categories', title: 'Sub Categories', permission: 'products:view' },
  { path: '/products/brands', title: 'Brands', permission: 'products:view' },
  { path: '/products/units', title: 'Units', permission: 'products:view' },
  { path: '/products/variants', title: 'Variant Attributes', permission: 'products:view' },
  { path: '/products/warranties', title: 'Warranties', permission: 'products:view' },
  { path: '/products/barcode', title: 'Print Barcode', permission: 'products:view' },
  { path: '/products/qr-code', title: 'Print QR Code', permission: 'products:view' },

  // Stock & Purchases
  { path: '/stock', title: 'Manage Stock', permission: 'inventory:view' },
  { path: '/inventory/expired', title: 'Expired Products', permission: 'inventory:view' },
  { path: '/inventory/low-stock', title: 'Low Stocks', permission: 'inventory:view' },
  { path: '/stock/adjustment', title: 'Stock Adjustment', permission: 'inventory:adjust' },
  { path: '/stock/transfer', title: 'Stock Transfer', permission: 'inventory:transfer' },
  { path: '/purchases', title: 'Purchases', permission: 'purchases:view' },
  { path: '/purchases/orders', title: 'Purchase Orders', permission: 'purchases:manage' },
  { path: '/purchases/returns', title: 'Purchase Return', permission: 'purchases:manage' },

  // Peoples & Finance
  { path: '/peoples/customers', title: 'Customers', permission: 'customers:view' },
  { path: '/peoples/billers', title: 'Billers', permission: 'sales:view' },
  { path: '/peoples/suppliers', title: 'Suppliers', permission: 'suppliers:view' },
  { path: '/peoples/stores', title: 'Stores', permission: 'stores:manage' },
  { path: '/peoples/warehouses', title: 'Warehouses', permission: 'inventory:view' },
  { path: '/finance/expenses', title: 'Expenses', permission: 'finance:view' },
  { path: '/finance/income', title: 'Income', permission: 'finance:view' },
  { path: '/finance/accounts', title: 'Bank Accounts', permission: 'finance:manage' },
  { path: '/finance/cash-flow', title: 'Cash Flow', permission: 'finance:view' },

  // Reports & Settings
  { path: '/reports/sales', title: 'Sales Report', permission: 'reports:view' },
  { path: '/reports/purchases', title: 'Purchase Report', permission: 'reports:view' },
  { path: '/reports/inventory', title: 'Inventory Report', permission: 'reports:view' },
  { path: '/reports/products', title: 'Product Report', permission: 'reports:view' },
  { path: '/reports/customers', title: 'Customer Report', permission: 'reports:view' },
  { path: '/reports/suppliers', title: 'Supplier Report', permission: 'reports:view' },
  { path: '/settings', title: 'General Settings', permission: 'settings:manage' },
]

export const placeholderRoutes = PLACEHOLDER_PAGES.map((item) => (
  <Route
    key={item.path}
    element={
      <ProtectedRoute permission={item.permission} roles={item.roles} />
    }
  >
    <Route path={item.path} element={<PlaceholderPage title={item.title} />} />
  </Route>
))
