import { create } from 'zustand'
import { useAuthStore } from '@/modules/auth'
import { useStockStore } from '@/modules/inventory'
import { useBusinessStore } from '@/modules/settings'
import { INITIAL_PURCHASES, INITIAL_SUPPLIERS } from '../constants/purchasesData'
import type {
  Purchase,
  PurchaseItem,
  Supplier,
  SupplierPayment,
} from '../types/purchases'

interface CreatePurchaseInput {
  supplierId: string
  branchId: string
  items: Array<PurchaseItem>
  paidAmount: number
  notes?: string
}

interface RecordPaymentInput {
  supplierId: string
  purchaseId?: string
  amount: number
  method: 'cash' | 'transfer' | 'card'
  reference?: string
  notes?: string
}

interface PurchasesState {
  suppliers: Array<Supplier>
  purchases: Array<Purchase>
  payments: Array<SupplierPayment>
  addSupplier: (supplier: Omit<Supplier, 'id' | 'code' | 'balanceOwed'>) => void
  updateSupplier: (
    id: string,
    supplier: Omit<Supplier, 'id' | 'code' | 'balanceOwed'>,
  ) => void
  archiveSupplier: (id: string) => void
  createPurchase: (input: CreatePurchaseInput) => Purchase | null
  receivePurchase: (purchaseId: string) => boolean
  recordSupplierPayment: (input: RecordPaymentInput) => SupplierPayment | null
}

export const usePurchasesStore = create<PurchasesState>((set, get) => ({
  suppliers: INITIAL_SUPPLIERS,
  purchases: INITIAL_PURCHASES,
  payments: [],

  addSupplier: (supplier) =>
    set((state) => {
      const nextNum = state.suppliers.length + 1
      const code = `SU${String(nextNum).padStart(3, '0')}`
      return {
        suppliers: [
          {
            ...supplier,
            id: `sup-${Date.now()}`,
            code,
            balanceOwed: 0,
          },
          ...state.suppliers,
        ],
      }
    }),

  updateSupplier: (id, supplier) =>
    set((state) => ({
      suppliers: state.suppliers.map((item) =>
        item.id === id ? { ...item, ...supplier } : item,
      ),
    })),

  archiveSupplier: (id) =>
    set((state) => ({
      suppliers: state.suppliers.map((item) =>
        item.id === id ? { ...item, isArchived: true } : item,
      ),
    })),

  createPurchase: (input) => {
    const supplier = get().suppliers.find((s) => s.id === input.supplierId)
    if (!supplier || input.items.length === 0) return null

    const branch = useBusinessStore
      .getState()
      .branches.find((b) => b.id === input.branchId)
    const user = useAuthStore.getState().user
    const totalAmount = input.items.reduce(
      (sum, item) => sum + item.quantity * item.unitCost,
      0,
    )
    const paidAmount = Math.min(Math.max(0, input.paidAmount), totalAmount)
    const owedDelta = totalAmount - paidAmount

    const purchase: Purchase = {
      id: `pur-${Date.now()}`,
      reference: `PO-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
      supplierId: supplier.id,
      supplierName: supplier.name,
      branchId: branch?.id ?? input.branchId,
      branchName: branch?.name ?? 'Main Branch',
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      items: input.items,
      totalAmount,
      paidAmount,
      status: 'pending',
      notes: input.notes?.trim() || undefined,
      createdBy: user?.name ?? 'Admin',
    }

    set((state) => ({
      purchases: [purchase, ...state.purchases],
      suppliers: state.suppliers.map((s) =>
        s.id === supplier.id
          ? { ...s, balanceOwed: s.balanceOwed + owedDelta }
          : s,
      ),
    }))

    return purchase
  },

  receivePurchase: (purchaseId) => {
    const purchase = get().purchases.find((p) => p.id === purchaseId)
    if (!purchase || purchase.status === 'received') return false

    const stockStore = useStockStore.getState()
    for (const item of purchase.items) {
      stockStore.recordMovement({
        productId: item.productId,
        branchId: purchase.branchId,
        type: 'purchase',
        quantityDelta: item.quantity,
        unitCost: item.unitCost,
        reference: purchase.reference,
        reason: `Received from ${purchase.supplierName}`,
      })
    }

    set((state) => ({
      purchases: state.purchases.map((p) =>
        p.id === purchaseId ? { ...p, status: 'received' } : p,
      ),
    }))

    return true
  },

  recordSupplierPayment: (input) => {
    const supplier = get().suppliers.find((s) => s.id === input.supplierId)
    if (!supplier || input.amount <= 0) return null

    const user = useAuthStore.getState().user
    const payment: SupplierPayment = {
      id: `spay-${Date.now()}`,
      supplierId: supplier.id,
      supplierName: supplier.name,
      purchaseId: input.purchaseId,
      amount: input.amount,
      method: input.method,
      reference:
        input.reference?.trim() ||
        `PAY-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
      notes: input.notes?.trim() || undefined,
      createdAt: new Date().toISOString(),
      recordedBy: user?.name ?? 'Admin',
    }

    set((state) => ({
      payments: [payment, ...state.payments],
      suppliers: state.suppliers.map((s) =>
        s.id === supplier.id
          ? { ...s, balanceOwed: Math.max(0, s.balanceOwed - input.amount) }
          : s,
      ),
      purchases: input.purchaseId
        ? state.purchases.map((p) =>
            p.id === input.purchaseId
              ? {
                  ...p,
                  paidAmount: Math.min(p.totalAmount, p.paidAmount + input.amount),
                }
              : p,
          )
        : state.purchases,
    }))

    return payment
  },
}))
