import type { SelectOption } from '@/components/ui/Select'
import type { CreateProductFormValues } from '../types/product'

export const DEFAULT_PRODUCT_VALUES: CreateProductFormValues = {
  store: '',
  warehouse: '',
  name: '',
  slug: '',
  sku: '',
  sellingType: '',
  category: '',
  subCategory: '',
  brand: '',
  unit: '',
  itemCode: '',
  barcodeSymbology: '',
  description: '',
  productType: 'single',
  quantity: '',
  price: '',
  costPrice: '',
  wholesalePrice: '',
  minPrice: '',
  trackSerial: false,
  taxType: '',
  discountType: '',
  discountValue: '',
  quantityAlert: '',
  hasWarranty: true,
  hasManufacturer: true,
  hasExpiry: true,
  warranty: '',
  manufacturer: '',
  manufacturedDate: '',
  expiryOn: '',
}

export const STORE_OPTIONS: Array<SelectOption> = [
  { label: 'Main Branch Store', value: 'main-store' },
  { label: 'Electro Mart', value: 'electro-mart' },
  { label: 'Downtown Outlet', value: 'downtown-outlet' },
]

export const WAREHOUSE_OPTIONS: Array<SelectOption> = [
  { label: 'Lavish Warehouse', value: 'lavish' },
  { label: 'Central Hub', value: 'central' },
  { label: 'North Storage', value: 'north' },
]

export const SELLING_TYPE_OPTIONS: Array<SelectOption> = [
  { label: 'Transactional Selling', value: 'transactional' },
  { label: 'Solution Selling', value: 'solution' },
  { label: 'Retail & Wholesale', value: 'retail-wholesale' },
]

export const CATEGORY_OPTIONS: Array<SelectOption> = [
  { label: 'Electronics', value: 'electronics' },
  { label: 'Computers', value: 'computers' },
  { label: 'Accessories', value: 'accessories' },
  { label: 'Appliances', value: 'appliances' },
]

export const SUB_CATEGORY_OPTIONS: Array<SelectOption> = [
  { label: 'Laptops', value: 'laptops' },
  { label: 'Smartphones', value: 'smartphones' },
  { label: 'Audio & Headsets', value: 'audio' },
  { label: 'Cables & Chargers', value: 'cables' },
]

export const BRAND_OPTIONS: Array<SelectOption> = [
  { label: 'Apple', value: 'apple' },
  { label: 'Samsung', value: 'samsung' },
  { label: 'Lenovo', value: 'lenovo' },
  { label: 'Nike', value: 'nike' },
]

export const UNIT_OPTIONS: Array<SelectOption> = [
  { label: 'Piece (Pc)', value: 'pc' },
  { label: 'Box', value: 'box' },
  { label: 'Kilogram (Kg)', value: 'kg' },
  { label: 'Pack', value: 'pack' },
]

export const BARCODE_SYMBOLOGY_OPTIONS: Array<SelectOption> = [
  { label: 'Code 128', value: 'code128' },
  { label: 'Code 39', value: 'code39' },
  { label: 'EAN-13', value: 'ean13' },
  { label: 'UPC-A', value: 'upca' },
]

export const TAX_TYPE_OPTIONS: Array<SelectOption> = [
  { label: 'Exclusive', value: 'exclusive' },
  { label: 'Inclusive', value: 'inclusive' },
  { label: 'VAT (7.5%)', value: 'vat-7.5' },
]

export const DISCOUNT_TYPE_OPTIONS: Array<SelectOption> = [
  { label: 'Percentage', value: 'percentage' },
  { label: 'Fixed Amount', value: 'fixed' },
]

export const WARRANTY_OPTIONS: Array<SelectOption> = [
  { label: '6 Months Warranty', value: '6m' },
  { label: '1 Year Warranty', value: '1y' },
  { label: '2 Years Warranty', value: '2y' },
]
