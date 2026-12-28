import { create } from 'zustand'
import { useAuthStore } from '@/modules/auth'
import { useProductStore } from '@/modules/products'
import { useBusinessStore } from '@/modules/settings'
import { INITIAL_STOCK_MOVEMENTS } from '../constants/stockData'
import type {
  OpeningStockInput,
  StockMovement,
  StockMovementType,
} from '../types/stock'

interface RecordMovementInput {
  productId: string
  branchId: string
  type: StockMovementType
  quantityDelta: number
  unitCost?: number
  reference?: string
  reason?: string
}

interface StockState {
  movements: Array<StockMovement>
  recordOpeningStock: (input: OpeningStockInput) => StockMovement | null
  recordMovement: (input: RecordMovementInput) => StockMovement | null
}

export const useStockStore = create<StockState>((set) => ({
  movements: INITIAL_STOCK_MOVEMENTS,

  recordOpeningStock: (input) => {
    const products = useProductStore.getState().products
    const product = products.find((p) => p.id === input.productId)
    if (!product || input.quantity <= 0) return null

    const branches = useBusinessStore.getState().branches
    const branch = branches.find((b) => b.id === input.branchId)
    const user = useAuthStore.getState().user

    const previousQty = product.qty
    const newQty = previousQty + input.quantity

    const movement: StockMovement = {
      id: `mov-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      branchId: branch?.id ?? input.branchId,
      branchName: branch?.name ?? 'Main Branch',
      type: 'opening',
      quantityDelta: input.quantity,
      previousQty,
      newQty,
      unitCost: input.unitCost,
      reference:
        input.reference?.trim() ||
        `OPN-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
      reason: input.reason?.trim() || 'Opening stock entry',
      performedBy: user?.name ?? 'Admin',
      createdAt: new Date().toISOString(),
    }

    useProductStore.getState().setProductQty(product.id, newQty)
    set((state) => ({
      movements: [movement, ...state.movements],
    }))

    return movement
  },

  recordMovement: (input) => {
    const products = useProductStore.getState().products
    const product = products.find((p) => p.id === input.productId)
    if (!product || input.quantityDelta === 0) return null

    const branches = useBusinessStore.getState().branches
    const branch = branches.find((b) => b.id === input.branchId)
    const user = useAuthStore.getState().user

    const previousQty = product.qty
    const newQty = Math.max(0, previousQty + input.quantityDelta)

    const movement: StockMovement = {
      id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      branchId: branch?.id ?? input.branchId,
      branchName: branch?.name ?? 'Main Branch',
      type: input.type,
      quantityDelta: input.quantityDelta,
      previousQty,
      newQty,
      unitCost: input.unitCost ?? product.costPrice ?? product.price,
      reference:
        input.reference?.trim() ||
        `MOV-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
      reason: input.reason?.trim() || 'Stock movement',
      performedBy: user?.name ?? 'Admin',
      createdAt: new Date().toISOString(),
    }

    useProductStore.getState().setProductQty(product.id, newQty)
    set((state) => ({
      movements: [movement, ...state.movements],
    }))

    return movement
  },
}))
