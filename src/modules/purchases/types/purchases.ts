export interface Supplier {
  id: string
  code: string
  name: string
  email: string
  phone: string
  country: string
  address?: string
  balanceOwed: number
  isActive: boolean
  isArchived?: boolean
}

export type PurchaseStatus = 'pending' | 'received'
export type PurchasePaymentStatus = 'unpaid' | 'partial' | 'paid'

export interface PurchaseItem {
  productId: string
  productName: string
  sku: string
  quantity: number
  unitCost: number
}

export interface Purchase {
  id: string
  reference: string
  supplierId: string
  supplierName: string
  branchId: string
  branchName: string
  date: string
  items: Array<PurchaseItem>
  totalAmount: number
  paidAmount: number
  status: PurchaseStatus
  notes?: string
  createdBy: string
}

export interface SupplierPayment {
  id: string
  supplierId: string
  supplierName: string
  purchaseId?: string
  amount: number
  method: 'cash' | 'transfer' | 'card'
  reference: string
  notes?: string
  createdAt: string
  recordedBy: string
}
