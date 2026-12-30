import type {
  Branch,
  BusinessProfile,
  BusinessType,
  TenantFeatures,
} from '../types/business'

export const BUSINESS_TYPE_OPTIONS: Array<{
  label: string
  value: BusinessType
}> = [
  { label: 'Supermarket & Grocery', value: 'supermarket' },
  { label: 'Electrical & Cables', value: 'electrical' },
  { label: 'Phones & Electronics', value: 'electronics' },
  { label: 'Pharmacy & Health', value: 'pharmacy' },
  { label: 'Fashion & Apparel', value: 'fashion' },
  { label: 'Hardware & Building', value: 'hardware' },
  { label: 'General Retail', value: 'general' },
]

export const INITIAL_BUSINESS_PROFILE: BusinessProfile = {
  name: 'MD Genuine POS',
  type: 'general',
  phone: '+234 800 000 0000',
  email: 'info@mdgenuinepos.com',
  address: '12 Broad Street, Lagos, Nigeria',
  receiptFooter: 'Thank you for shopping with us!',
  currencySymbol: '₦',
  vatEnabled: true,
  vatRate: 7.5,
}

export const INITIAL_TENANT_FEATURES: TenantFeatures = {
  inlineCatalogCreate: true,
  enableVariants: true,
  enableWholesale: true,
  enableSerialTracking: false,
  posLayout: 'design-1',
}

export const POS_LAYOUT_OPTIONS: Array<{
  label: string
  value: TenantFeatures['posLayout']
  description: string
  previewImage: string
}> = [
  {
    label: 'POS Design 1 (Classic Split)',
    value: 'design-1',
    description: 'Category strip + product grid on left, order list on right',
    previewImage: '/images/pos-layouts/design-1.png',
  },
  {
    label: 'POS Design 2',
    value: 'design-2',
    description: 'Compact top categories with wide product cards',
    previewImage: '/images/pos-layouts/design-2.png',
  },
  {
    label: 'POS Design 3',
    value: 'design-3',
    description: 'Touch-friendly grid with streamlined cart sidebar',
    previewImage: '/images/pos-layouts/design-3.png',
  },
  {
    label: 'POS Design 4',
    value: 'design-4',
    description: 'Modern card layout with prominent totals panel',
    previewImage: '/images/pos-layouts/design-4.png',
  },
  {
    label: 'POS Design 5',
    value: 'design-5',
    description: 'High-density counter view for fast checkout',
    previewImage: '/images/pos-layouts/design-5.png',
  },
]

export const INITIAL_BRANCHES: Array<Branch> = [
  {
    id: 'br-main',
    name: 'Main Branch Store',
    code: 'BR-001',
    phone: '+234 801 234 5678',
    address: '12 Broad Street, Lagos Island',
    isDefault: true,
    isActive: true,
  },
  {
    id: 'br-electro',
    name: 'Electro Mart',
    code: 'BR-002',
    phone: '+234 802 345 6789',
    address: '45 Allen Avenue, Ikeja',
    isDefault: false,
    isActive: true,
  },
  {
    id: 'br-downtown',
    name: 'Downtown Outlet',
    code: 'BR-003',
    phone: '+234 803 456 7890',
    address: '88 Adeola Odeku, Victoria Island',
    isDefault: false,
    isActive: true,
  },
]
