export type ProductType = 'single' | 'variable'

export interface UnitConversion {
  unit: string
  factor: number
}

export interface Product {
  id: string
  sku: string
  name: string
  slug: string
  category: string
  subCategory: string
  brand: string
  price: number
  costPrice?: number
  wholesalePrice?: number
  minPrice?: number
  trackSerial?: boolean
  unit: string
  unitConversions?: Array<UnitConversion>
  attributes?: Record<string, Array<string>>
  qty: number
  qtyAlert: number
  store: string
  warehouse: string
  createdBy: string
  image?: string
  description?: string
  isArchived?: boolean
  availableInAllBranches?: boolean
  branchIds?: Array<string>
}

export interface CreateProductFormValues {
  store: string
  warehouse: string
  name: string
  slug: string
  sku: string
  sellingType: string
  category: string
  subCategory: string
  brand: string
  unit: string
  itemCode: string
  barcodeSymbology: string
  description: string
  productType: ProductType
  quantity: string
  price: string
  costPrice: string
  wholesalePrice: string
  minPrice: string
  trackSerial: boolean
  taxType: string
  discountType: string
  discountValue: string
  quantityAlert: string
  hasWarranty: boolean
  hasManufacturer: boolean
  hasExpiry: boolean
  warranty: string
  manufacturer: string
  manufacturedDate: string
  expiryOn: string
}
