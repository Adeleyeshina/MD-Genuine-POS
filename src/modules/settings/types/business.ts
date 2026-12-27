export type BusinessType =
  | 'supermarket'
  | 'electrical'
  | 'electronics'
  | 'pharmacy'
  | 'fashion'
  | 'hardware'
  | 'general'

export interface BusinessProfile {
  name: string
  type: BusinessType
  logo?: string
  phone: string
  email: string
  address: string
  receiptFooter: string
  currencySymbol: string
  vatEnabled: boolean
  vatRate: number
}

export interface TenantFeatures {
  inlineCatalogCreate: boolean
  enableVariants: boolean
  enableWholesale: boolean
  enableSerialTracking: boolean
}

export interface Branch {
  id: string
  name: string
  code: string
  phone: string
  address: string
  image?: string
  isDefault: boolean
  isActive: boolean
}
