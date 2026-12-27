import type { LucideIcon } from 'lucide-react'
import {
  AlertTriangle,
  ArrowLeftRight,
  Award,
  BadgePercent,
  Box,
  Boxes,
  Building2,
  CalendarClock,
  ClipboardList,
  CreditCard,
  FileBarChart,
  FileSpreadsheet,
  FileText,
  Gift,
  Layers,
  LayoutGrid,
  MonitorSmartphone,
  PackagePlus,
  PieChart,
  Receipt,
  RotateCcw,
  Ruler,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Store,
  Tag,
  Ticket,
  TrendingDown,
  Truck,
  UserCheck,
  UserCog,
  Users,
  Wallet,
  Warehouse,
} from 'lucide-react'
import type { Permission, Role } from '@/modules/auth'

export interface NavItem {
  label: string
  path?: string
  icon?: LucideIcon
  permission?: Permission
  anyPermission?: Array<Permission>
  roles?: Array<Role>
  children?: Array<NavItem>
}

export interface NavGroup {
  title: string
  items: Array<NavItem>
}

export const NAV_GROUPS: Array<NavGroup> = [
  {
    title: 'Main',
    items: [
      {
        label: 'Dashboard',
        icon: LayoutGrid,
        permission: 'dashboard:view',
        children: [
          { label: 'Admin Dashboard', path: '/dashboard', icon: LayoutGrid, roles: ['admin'] },
          { label: 'Sales Dashboard', path: '/dashboard/sales', icon: PieChart, permission: 'dashboard:view' },
        ],
      },
      {
        label: 'Super Admin',
        icon: ShieldCheck,
        roles: ['admin'],
        children: [
          { label: 'Overview', path: '/super-admin', icon: ShieldCheck, roles: ['admin'] },
          { label: 'Stores & Branches', path: '/peoples/stores', icon: Store, roles: ['admin'] },
        ],
      },
    ],
  },
  {
    title: 'POS & Sales',
    items: [
      {
        label: 'POS Terminal',
        path: '/pos',
        icon: MonitorSmartphone,
        permission: 'pos:access',
      },
      {
        label: 'Sales',
        icon: ShoppingCart,
        permission: 'sales:view',
        children: [
          { label: 'Sales Orders', path: '/sales', icon: ShoppingCart, permission: 'sales:view' },
          { label: 'Invoices', path: '/sales/invoices', icon: FileText, permission: 'sales:view' },
          { label: 'Sales Return', path: '/sales/returns', icon: RotateCcw, permission: 'sales:refund' },
          { label: 'Quotation', path: '/sales/quotations', icon: FileSpreadsheet, permission: 'sales:view' },
        ],
      },
      {
        label: 'Promo',
        icon: Ticket,
        permission: 'promo:view',
        children: [
          { label: 'Coupons', path: '/promo/coupons', icon: Ticket, permission: 'promo:view' },
          { label: 'Gift Cards', path: '/promo/gift-cards', icon: Gift, permission: 'promo:view' },
          { label: 'Discounts', path: '/promo/discounts', icon: BadgePercent, permission: 'promo:view' },
        ],
      },
    ],
  },
  {
    title: 'Inventory & Stock',
    items: [
      {
        label: 'Products & Catalog',
        icon: Layers,
        permission: 'products:view',
        children: [
          { label: 'Products', path: '/products', icon: Box, permission: 'products:view' },
          { label: 'Create Product', path: '/products/create', icon: PackagePlus, permission: 'products:create' },
          // { label: 'Category', path: '/products/categories', icon: Layers, permission: 'products:view' },
          // { label: 'Sub Category', path: '/products/sub-categories', icon: FolderTree, permission: 'products:view' },
          { label: 'Brands', path: '/products/brands', icon: Tag, permission: 'products:view' },
          { label: 'Units', path: '/products/units', icon: Ruler, permission: 'products:view' },
          { label: 'Variant Attributes', path: '/products/variants', icon: SlidersHorizontal, permission: 'products:view' },
          { label: 'Warranties', path: '/products/warranties', icon: Award, permission: 'products:view' },
          // { label: 'Print Barcode', path: '/products/barcode', icon: Barcode, permission: 'products:view' },
          // { label: 'Print QR Code', path: '/products/qr-code', icon: QrCode, permission: 'products:view' },
        ],
      },
      {
        label: 'Stock',
        icon: Boxes,
        permission: 'inventory:view',
        children: [
          { label: 'Manage Stock', path: '/stock', icon: Boxes, permission: 'inventory:view' },
          { label: 'Expired Products', path: '/inventory/expired', icon: CalendarClock, permission: 'inventory:view' },
          { label: 'Low Stocks', path: '/inventory/low-stock', icon: TrendingDown, permission: 'inventory:view' },
          { label: 'Stock Adjustment', path: '/stock/adjustment', icon: ClipboardList, permission: 'inventory:adjust' },
          { label: 'Stock Transfer', path: '/stock/transfer', icon: ArrowLeftRight, permission: 'inventory:transfer' },
        ],
      },
      {
        label: 'Purchases',
        icon: ShoppingBag,
        permission: 'purchases:view',
        children: [
          { label: 'Purchases', path: '/purchases', icon: ShoppingBag, permission: 'purchases:view' },
          { label: 'Purchase Order', path: '/purchases/orders', icon: ClipboardList, permission: 'purchases:manage' },
          { label: 'Purchase Return', path: '/purchases/returns', icon: AlertTriangle, permission: 'purchases:manage' },
        ],
      },
    ],
  },
  {
    title: 'Peoples & Finance',
    items: [
      {
        label: 'Peoples',
        icon: Users,
        anyPermission: ['customers:view', 'suppliers:view', 'stores:manage'],
        children: [
          { label: 'Customers', path: '/peoples/customers', icon: Users, permission: 'customers:view' },
          { label: 'Billers', path: '/peoples/billers', icon: UserCheck, permission: 'sales:view' },
          { label: 'Suppliers', path: '/peoples/suppliers', icon: Truck, permission: 'suppliers:view' },
          { label: 'Stores', path: '/peoples/stores', icon: Store, permission: 'stores:manage' },
          { label: 'Warehouses', path: '/peoples/warehouses', icon: Warehouse, permission: 'inventory:view' },
        ],
      },
      {
        label: 'Finance & Accounts',
        icon: Wallet,
        permission: 'finance:view',
        children: [
          { label: 'Expenses', path: '/finance/expenses', icon: Receipt, permission: 'finance:view' },
          { label: 'Income', path: '/finance/income', icon: Wallet, permission: 'finance:view' },
          { label: 'Bank Accounts', path: '/finance/accounts', icon: Building2, permission: 'finance:manage' },
          { label: 'Cash Flow', path: '/finance/cash-flow', icon: CreditCard, permission: 'finance:view' },
        ],
      },
    ],
  },
  {
    title: 'Reports & Admin',
    items: [
      {
        label: 'Reports',
        icon: FileBarChart,
        permission: 'reports:view',
        children: [
          { label: 'Sales Report', path: '/reports/sales', icon: FileBarChart, permission: 'reports:view' },
          { label: 'Purchase Report', path: '/reports/purchases', icon: PieChart, permission: 'reports:view' },
          { label: 'Inventory Report', path: '/reports/inventory', icon: FileBarChart, permission: 'reports:view' },
          { label: 'Product Report', path: '/reports/products', icon: FileBarChart, permission: 'reports:view' },
          { label: 'Customer Report', path: '/reports/customers', icon: FileBarChart, permission: 'reports:view' },
          { label: 'Supplier Report', path: '/reports/suppliers', icon: FileBarChart, permission: 'reports:view' },
        ],
      },
      {
        label: 'User Management',
        icon: UserCog,
        permission: 'staff:view',
        children: [
          { label: 'Users & Staff', path: '/staff', icon: UserCog, permission: 'staff:view' },
          { label: 'Roles & Permissions', path: '/staff/roles', icon: ShieldCheck, permission: 'roles:manage' },
        ],
      },
      {
        label: 'Audit Log',
        path: '/audit-logs',
        icon: FileText,
        roles: ['admin'],
      },
      {
        label: 'Settings',
        path: '/settings',
        icon: Settings,
        permission: 'settings:manage',
      },
    ],
  },
]
