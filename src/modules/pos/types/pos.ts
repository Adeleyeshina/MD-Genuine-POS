export type PosPaymentMethod = 'cash' | 'transfer' | 'card' | 'credit' | 'split'
export type PriceTier = 'retail' | 'wholesale'

export interface Customer {
  id: string
  code: string
  name: string
  email: string
  phone: string
  country: string
  address?: string
  debtBalance: number
  isWalkIn?: boolean
  isActive: boolean
  isArchived?: boolean
}

export interface CartItem {
  productId: string
  name: string
  sku: string
  unit: string
  image?: string
  quantity: number
  maxQty: number
  priceTier: PriceTier
  retailPrice: number
  wholesalePrice: number
  minPrice?: number
  unitPrice: number
}

export interface PaymentEntry {
  method: 'cash' | 'transfer' | 'card' | 'credit'
  amount: number
}

export interface SaleRecord {
  id: string
  reference: string
  branchId: string
  branchName: string
  customerId: string
  customerName: string
  items: Array<CartItem>
  subtotal: number
  taxRate: number
  taxAmount: number
  shippingAmount: number
  discountType: 'percent' | 'fixed'
  discountValue: number
  discountAmount: number
  grandTotal: number
  paymentMethod: PosPaymentMethod
  payments: Array<PaymentEntry>
  amountPaid: number
  changeDue: number
  debtAdded: number
  cashierName: string
  createdAt: string
  reprintCount: number
  idempotencyKey: string
  isVoided?: boolean
  voidReason?: string
  managerApprovedBy?: string
}

export interface HeldOrder {
  id: string
  label: string
  customerId: string
  customerName: string
  items: Array<CartItem>
  taxEnabled: boolean
  shippingAmount: number
  discountType: 'percent' | 'fixed'
  discountValue: number
  createdAt: string
}
