import type { SelectOption } from '@/components/ui/Select'
import { ALL_PERMISSIONS, STAFF_PERMISSION_PRESETS, type Permission } from '@/modules/auth'
import type { StaffFormValues, StaffMember } from '../types/staff'

export const DEFAULT_STAFF_VALUES: StaffFormValues = {
  name: '',
  email: '',
  phone: '',
  password: '',
  role: 'staff',
  branch: 'Main Branch Store',
  status: 'active',
  permissions: [...STAFF_PERMISSION_PRESETS.cashier.permissions],
}

export interface PermissionGroup {
  title: string
  items: Array<{ key: Permission; label: string }>
}

export const PERMISSION_GROUPS: Array<PermissionGroup> = [
  {
    title: 'Dashboard',
    items: [{ key: 'dashboard:view', label: 'View Dashboard & KPIs' }],
  },
  {
    title: 'POS & Sales',
    items: [
      { key: 'pos:access', label: 'Access POS Terminal' },
      { key: 'sales:create', label: 'Create / Complete Sales' },
      { key: 'sales:view', label: 'View Sales & Invoices' },
      { key: 'sales:discount', label: 'Apply Checkout Discounts' },
      { key: 'sales:refund', label: 'Issue Refunds & Returns' },
    ],
  },
  {
    title: 'Products & Catalog',
    items: [
      { key: 'products:view', label: 'View Products & Categories' },
      { key: 'products:create', label: 'Create Products' },
      { key: 'products:edit', label: 'Edit Products' },
      { key: 'products:delete', label: 'Delete Products' },
    ],
  },
  {
    title: 'Inventory & Stock',
    items: [
      { key: 'inventory:view', label: 'View Stock Levels' },
      { key: 'inventory:adjust', label: 'Adjust Stock Quantities' },
      { key: 'inventory:transfer', label: 'Transfer Stock Between Stores' },
    ],
  },
  {
    title: 'Purchases & Promo',
    items: [
      { key: 'purchases:view', label: 'View Purchases' },
      { key: 'purchases:manage', label: 'Create & Manage Purchases' },
      { key: 'promo:view', label: 'View Coupons & Discounts' },
      { key: 'promo:manage', label: 'Create & Manage Promos' },
    ],
  },
  {
    title: 'Peoples & Stores',
    items: [
      { key: 'customers:view', label: 'View Customers' },
      { key: 'customers:manage', label: 'Create & Edit Customers' },
      { key: 'suppliers:view', label: 'View Suppliers' },
      { key: 'suppliers:manage', label: 'Create & Edit Suppliers' },
      { key: 'stores:manage', label: 'Manage Stores & Branches' },
    ],
  },
  {
    title: 'Finance & Reports',
    items: [
      { key: 'finance:view', label: 'View Expenses & Income' },
      { key: 'finance:manage', label: 'Manage Bank Accounts & Cash Flow' },
      { key: 'reports:view', label: 'View Reports' },
      { key: 'reports:export', label: 'Export Reports (CSV / PDF)' },
    ],
  },
  {
    title: 'User Management & Settings',
    items: [
      { key: 'staff:view', label: 'View Users & Staff' },
      { key: 'staff:manage', label: 'Create & Edit Staff Accounts' },
      { key: 'roles:manage', label: 'Grant & Revoke Permissions' },
      { key: 'settings:manage', label: 'Manage Store Settings' },
    ],
  },
]

export const BRANCH_OPTIONS: Array<SelectOption> = [
  { label: 'Main Branch Store', value: 'Main Branch Store' },
  { label: 'Electro Mart', value: 'Electro Mart' },
  { label: 'Downtown Outlet', value: 'Downtown Outlet' },
]

export const INITIAL_STAFF_LIST: Array<StaffMember> = [
  {
    id: 'usr-1',
    name: 'Michael Adeyemi',
    email: 'michael@mdgenuinepos.com',
    phone: '+234 803 111 2233',
    role: 'admin',
    permissions: [...ALL_PERMISSIONS],
    status: 'active',
    branch: 'Main Branch Store',
    createdAt: '2025-01-10',
  },
  {
    id: 'usr-2',
    name: 'Chidinma Okafor',
    email: 'chidinma@mdgenuinepos.com',
    phone: '+234 805 444 5566',
    role: 'staff',
    permissions: [...STAFF_PERMISSION_PRESETS.manager.permissions],
    status: 'active',
    branch: 'Main Branch Store',
    createdAt: '2025-02-04',
  },
  {
    id: 'usr-3',
    name: 'Tunde Balogun',
    email: 'tunde@mdgenuinepos.com',
    phone: '+234 809 777 8899',
    role: 'staff',
    permissions: [...STAFF_PERMISSION_PRESETS.editor.permissions],
    status: 'active',
    branch: 'Electro Mart',
    createdAt: '2025-02-18',
  },
  {
    id: 'usr-4',
    name: 'Amaka Nwosu',
    email: 'amaka@mdgenuinepos.com',
    phone: '+234 802 333 9900',
    role: 'staff',
    permissions: [...STAFF_PERMISSION_PRESETS.cashier.permissions],
    status: 'active',
    branch: 'Downtown Outlet',
    createdAt: '2025-03-02',
  },
]
