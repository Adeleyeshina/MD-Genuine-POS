export type ProductType = 'single' | 'variable'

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
