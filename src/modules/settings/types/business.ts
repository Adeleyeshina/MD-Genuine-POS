export type BusinessType = string

export type PosLayoutId =
  | 'design-1'
  | 'design-2'
  | 'design-3'
  | 'design-4'
  | 'design-5'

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
  posLayout: PosLayoutId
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
