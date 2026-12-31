import { create } from 'zustand'
import { useAuthStore } from '@/modules/auth'
import { useStockStore } from '@/modules/inventory'
import { INITIAL_PRODUCTS } from '@/modules/products/constants/productData'
import { useBusinessStore } from '@/modules/settings'
import { INITIAL_BRANCHES } from '@/modules/settings/constants/businessData'

export interface QuotationItem {
  productId: string
  productName: string
  sku: string
  quantity: number
  unitPrice: number
}

export interface Quotation {
  id: string
  reference: string
  customerName: string
  branchId: string
  branchName: string
  date: string
  validUntil: string
  items: Array<QuotationItem>
  totalAmount: number
  status: 'open' | 'converted' | 'expired'
  notes?: string
  createdBy: string
}

export interface SalesReturn {
  id: string
  reference: string
  saleReference: string
  customerName: string
  branchId: string
  branchName: string
  productId: string
  productName: string
  sku: string
  quantity: number
  refundAmount: number
  reason: string
  date: string
  recordedBy: string
}

const CURRENT_YEAR = new Date().getFullYear()
const FIRST_BRANCH = INITIAL_BRANCHES[0]
const FIRST_PRODUCT = INITIAL_PRODUCTS[0]

const INITIAL_QUOTATIONS: Array<Quotation> = [
  {
    id: 'quo-1',
    reference: `QT-${CURRENT_YEAR}-101`,
    customerName: 'Chidi Okafor',
    branchId: FIRST_BRANCH.id,
    branchName: FIRST_BRANCH.name,
    date: `26 Dec ${CURRENT_YEAR}`,
    validUntil: `10 Jan ${CURRENT_YEAR + 1}`,
    items: FIRST_PRODUCT
      ? [
          {
            productId: FIRST_PRODUCT.id,
            productName: FIRST_PRODUCT.name,
            sku: FIRST_PRODUCT.sku,
            quantity: 5,
            unitPrice: FIRST_PRODUCT.price,
          },
        ]
      : [],
    totalAmount: FIRST_PRODUCT ? 5 * FIRST_PRODUCT.price : 3000,
    status: 'open',
    notes: 'Bulk office request',
    createdBy: 'Admin',
  },
]

const INITIAL_RETURNS: Array<SalesReturn> = [
  FIRST_PRODUCT && {
    id: 'ret-1',
    reference: `RET-${CURRENT_YEAR}-101`,
    saleReference: `INV-${CURRENT_YEAR}-10398`,
    customerName: 'Amina Yusuf',
    branchId: FIRST_BRANCH.id,
    branchName: FIRST_BRANCH.name,
    productId: FIRST_PRODUCT.id,
    productName: FIRST_PRODUCT.name,
    sku: FIRST_PRODUCT.sku,
    quantity: 1,
    refundAmount: FIRST_PRODUCT.price,
    reason: 'Defective item exchanged',
    date: `22 Dec ${CURRENT_YEAR}`,
    recordedBy: 'Admin',
  },
].filter(Boolean) as Array<SalesReturn>

interface SalesExtrasState {
  quotations: Array<Quotation>
  returns: Array<SalesReturn>
  addQuotation: (input: {
    customerName: string
    branchId: string
    validUntil: string
    items: Array<QuotationItem>
    notes?: string
  }) => Quotation
  markQuotationConverted: (id: string) => void
  recordReturn: (input: {
    saleReference: string
    customerName: string
    branchId: string
    productId: string
    productName: string
    sku: string
    quantity: number
    refundAmount: number
    reason: string
  }) => SalesReturn
}

export const useSalesExtrasStore = create<SalesExtrasState>((set) => ({
  quotations: INITIAL_QUOTATIONS,
  returns: INITIAL_RETURNS,

  addQuotation: (input) => {
    const branch = useBusinessStore
      .getState()
      .branches.find((b) => b.id === input.branchId)
    const user = useAuthStore.getState().user
    const totalAmount = input.items.reduce(
      (sum, i) => sum + i.quantity * i.unitPrice,
      0,
    )
    const created: Quotation = {
      id: `quo-${Date.now()}`,
      reference: `QT-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
      customerName: input.customerName.trim() || 'Walk In Customer',
      branchId: branch?.id ?? input.branchId,
      branchName: branch?.name ?? 'Main Branch',
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      validUntil: input.validUntil || '-',
      items: input.items,
      totalAmount,
      status: 'open',
      notes: input.notes?.trim() || undefined,
      createdBy: user?.name ?? 'Admin',
    }
    set((s) => ({ quotations: [created, ...s.quotations] }))
    return created
  },

  markQuotationConverted: (id) =>
    set((s) => ({
      quotations: s.quotations.map((q) =>
        q.id === id ? { ...q, status: 'converted' } : q,
      ),
    })),

  recordReturn: (input) => {
    const branch = useBusinessStore
      .getState()
      .branches.find((b) => b.id === input.branchId)
    const user = useAuthStore.getState().user
    const created: SalesReturn = {
      id: `ret-${Date.now()}`,
      reference: `RET-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
      saleReference: input.saleReference.trim() || '-',
      customerName: input.customerName.trim() || 'Walk In Customer',
      branchId: branch?.id ?? input.branchId,
      branchName: branch?.name ?? 'Main Branch',
      productId: input.productId,
      productName: input.productName,
      sku: input.sku,
      quantity: input.quantity,
      refundAmount: input.refundAmount,
      reason: input.reason.trim() || 'Customer return',
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      recordedBy: user?.name ?? 'Admin',
    }

    useStockStore.getState().recordMovement({
      productId: input.productId,
      branchId: created.branchId,
      type: 'return',
      quantityDelta: input.quantity,
      reference: created.reference,
      reason: `Sales return (${created.saleReference}): ${created.reason}`,
    })

    set((s) => ({ returns: [created, ...s.returns] }))
    return created
  },
}))
