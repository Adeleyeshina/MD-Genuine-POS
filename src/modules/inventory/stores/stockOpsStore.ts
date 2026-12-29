import { create } from 'zustand'
import { useAuthStore } from '@/modules/auth'
import { INITIAL_PRODUCTS } from '@/modules/products/constants/productData'
import { useProductStore } from '@/modules/products'
import { useBusinessStore } from '@/modules/settings'
import { INITIAL_BRANCHES } from '@/modules/settings/constants/businessData'
import { useStockStore } from './stockStore'

export type AdjustmentReason = 'damaged' | 'lost' | 'correction' | (string & {})
export type AdjustmentStatus = 'approved' | 'pending'

export interface StockAdjustment {
  id: string
  warehouse: string
  store: string
  branchId: string
  productId: string
  productName: string
  sku: string
  productImage?: string
  reason: AdjustmentReason
  quantityDelta: number
  date: string
  person: string
  notes?: string
  status: AdjustmentStatus
}

export interface TransferItem {
  productId: string
  productName: string
  sku: string
  quantity: number
}

export interface StockTransfer {
  id: string
  reference: string
  fromBranchId: string
  fromWarehouse: string
  toBranchId: string
  toWarehouse: string
  items: Array<TransferItem>
  totalProducts: number
  totalQuantity: number
  date: string
  status: 'completed' | 'in_transit'
  notes?: string
  createdBy: string
}

interface CreateAdjustmentInput {
  productId: string
  branchId: string
  reason: AdjustmentReason
  quantityDelta: number
  notes?: string
}

interface CreateTransferInput {
  fromBranchId: string
  toBranchId: string
  items: Array<TransferItem>
  notes?: string
}

const CURRENT_YEAR = new Date().getFullYear()
const FIRST_BRANCH = INITIAL_BRANCHES[0]
const SECOND_BRANCH = INITIAL_BRANCHES[1] ?? INITIAL_BRANCHES[0]
const FIRST_PROD = INITIAL_PRODUCTS[0]
const SECOND_PROD = INITIAL_PRODUCTS[1] ?? INITIAL_PRODUCTS[0]

const INITIAL_ADJUSTMENTS: Array<StockAdjustment> = [
  FIRST_PROD && {
    id: 'adj-1',
    warehouse: FIRST_PROD.warehouse,
    store: FIRST_PROD.store,
    branchId: FIRST_BRANCH.id,
    productId: FIRST_PROD.id,
    productName: FIRST_PROD.name,
    sku: FIRST_PROD.sku,
    productImage: FIRST_PROD.image,
    reason: 'damaged',
    quantityDelta: -2,
    date: `24 Dec ${CURRENT_YEAR}`,
    person: 'Admin',
    notes: 'Box crushed during transit',
    status: 'approved',
  },
  SECOND_PROD && {
    id: 'adj-2',
    warehouse: SECOND_PROD.warehouse,
    store: SECOND_PROD.store,
    branchId: SECOND_BRANCH.id,
    productId: SECOND_PROD.id,
    productName: SECOND_PROD.name,
    sku: SECOND_PROD.sku,
    productImage: SECOND_PROD.image,
    reason: 'lost',
    quantityDelta: -1,
    date: `18 Dec ${CURRENT_YEAR}`,
    person: 'Tunde Balogun',
    notes: 'Missing during weekly shelf count',
    status: 'pending',
  },
].filter(Boolean) as Array<StockAdjustment>

const INITIAL_TRANSFERS: Array<StockTransfer> = [
  {
    id: 'trf-1',
    reference: `#${CURRENT_YEAR}101`,
    fromBranchId: FIRST_BRANCH.id,
    fromWarehouse: FIRST_BRANCH.name,
    toBranchId: SECOND_BRANCH.id,
    toWarehouse: SECOND_BRANCH.name,
    items: FIRST_PROD
      ? [
          {
            productId: FIRST_PROD.id,
            productName: FIRST_PROD.name,
            sku: FIRST_PROD.sku,
            quantity: 10,
          },
        ]
      : [],
    totalProducts: 1,
    totalQuantity: 10,
    date: `24 Dec ${CURRENT_YEAR}`,
    status: 'completed',
    notes: 'Branch restock',
    createdBy: 'Admin',
  },
]

interface StockOpsState {
  adjustments: Array<StockAdjustment>
  transfers: Array<StockTransfer>
  createAdjustment: (input: CreateAdjustmentInput) => StockAdjustment | null
  approveAdjustment: (id: string) => boolean
  createTransfer: (input: CreateTransferInput) => StockTransfer | null
}

export const useStockOpsStore = create<StockOpsState>((set, get) => ({
  adjustments: INITIAL_ADJUSTMENTS,
  transfers: INITIAL_TRANSFERS,

  createAdjustment: (input) => {
    const product = useProductStore
      .getState()
      .products.find((p) => p.id === input.productId)
    if (!product || input.quantityDelta === 0) return null

    const branch = useBusinessStore
      .getState()
      .branches.find((b) => b.id === input.branchId)
    const user = useAuthStore.getState().user
    const isAdmin = user?.role === 'admin'
    const requiresApproval =
      input.reason.trim().toLowerCase() === 'lost' && !isAdmin
    const status: AdjustmentStatus = requiresApproval ? 'pending' : 'approved'

    const adjustment: StockAdjustment = {
      id: `adj-${Date.now()}`,
      warehouse: branch?.name ?? product.warehouse,
      store: product.store,
      branchId: branch?.id ?? input.branchId,
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      productImage: product.image,
      reason: input.reason,
      quantityDelta: input.quantityDelta,
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      person: user?.name ?? 'Admin',
      notes: input.notes?.trim() || undefined,
      status,
    }

    if (status === 'approved') {
      useStockStore.getState().recordMovement({
        productId: product.id,
        branchId: adjustment.branchId,
        type: input.quantityDelta > 0 ? 'adjustment_in' : 'adjustment_out',
        quantityDelta: input.quantityDelta,
        reference: adjustment.id.toUpperCase(),
        reason: `${input.reason}${adjustment.notes ? `: ${adjustment.notes}` : ''}`,
      })
    }

    set((state) => ({
      adjustments: [adjustment, ...state.adjustments],
    }))
    return adjustment
  },

  approveAdjustment: (id) => {
    const adj = get().adjustments.find((a) => a.id === id)
    if (!adj || adj.status === 'approved') return false

    useStockStore.getState().recordMovement({
      productId: adj.productId,
      branchId: adj.branchId,
      type: adj.quantityDelta > 0 ? 'adjustment_in' : 'adjustment_out',
      quantityDelta: adj.quantityDelta,
      reference: adj.id.toUpperCase(),
      reason: `Approved ${adj.reason}${adj.notes ? `: ${adj.notes}` : ''}`,
    })

    set((state) => ({
      adjustments: state.adjustments.map((a) =>
        a.id === id ? { ...a, status: 'approved' } : a,
      ),
    }))
    return true
  },

  createTransfer: (input) => {
    const branches = useBusinessStore.getState().branches
    const fromBranch = branches.find((b) => b.id === input.fromBranchId)
    const toBranch = branches.find((b) => b.id === input.toBranchId)
    if (!fromBranch || !toBranch || fromBranch.id === toBranch.id) return null
    if (input.items.length === 0) return null

    const user = useAuthStore.getState().user
    const totalQuantity = input.items.reduce((sum, i) => sum + i.quantity, 0)
    const reference = `#${new Date().getFullYear()}${String(Date.now()).slice(-4)}`

    const transfer: StockTransfer = {
      id: `trf-${Date.now()}`,
      reference,
      fromBranchId: fromBranch.id,
      fromWarehouse: fromBranch.name,
      toBranchId: toBranch.id,
      toWarehouse: toBranch.name,
      items: input.items,
      totalProducts: input.items.length,
      totalQuantity,
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      status: 'completed',
      notes: input.notes?.trim() || undefined,
      createdBy: user?.name ?? 'Admin',
    }

    const stockStore = useStockStore.getState()
    for (const item of input.items) {
      stockStore.recordMovement({
        productId: item.productId,
        branchId: fromBranch.id,
        type: 'transfer_out',
        quantityDelta: -Math.abs(item.quantity),
        reference,
        reason: `Transfer to ${toBranch.name}`,
      })
      stockStore.recordMovement({
        productId: item.productId,
        branchId: toBranch.id,
        type: 'transfer_in',
        quantityDelta: Math.abs(item.quantity),
        reference,
        reason: `Transfer from ${fromBranch.name}`,
      })
    }

    set((state) => ({
      transfers: [transfer, ...state.transfers],
    }))
    return transfer
  },
}))
