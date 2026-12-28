export type StockMovementType =
  | 'opening'
  | 'purchase'
  | 'sale'
  | 'return'
  | 'adjustment_in'
  | 'adjustment_out'
  | 'transfer_in'
  | 'transfer_out'

export interface StockMovement {
  id: string
  productId: string
  productName: string
  sku: string
  branchId: string
  branchName: string
  type: StockMovementType
  quantityDelta: number
  previousQty: number
  newQty: number
  unitCost: number
  reference: string
  reason: string
  performedBy: string
  createdAt: string
}

export interface OpeningStockInput {
  productId: string
  branchId: string
  quantity: number
  unitCost: number
  reference?: string
  reason?: string
}

export interface StockMovementMeta {
  label: string
  badgeVariant: 'success' | 'danger' | 'warning' | 'info' | 'neutral'
  isIncrease: boolean
}

export const STOCK_MOVEMENT_META: Record<StockMovementType, StockMovementMeta> =
  {
    opening: { label: 'Opening Stock', badgeVariant: 'info', isIncrease: true },
    purchase: { label: 'Purchase', badgeVariant: 'success', isIncrease: true },
    sale: { label: 'Sale', badgeVariant: 'neutral', isIncrease: false },
    return: { label: 'Return', badgeVariant: 'warning', isIncrease: true },
    adjustment_in: {
      label: 'Adjustment +',
      badgeVariant: 'success',
      isIncrease: true,
    },
    adjustment_out: {
      label: 'Adjustment -',
      badgeVariant: 'danger',
      isIncrease: false,
    },
    transfer_in: {
      label: 'Transfer In',
      badgeVariant: 'info',
      isIncrease: true,
    },
    transfer_out: {
      label: 'Transfer Out',
      badgeVariant: 'warning',
      isIncrease: false,
    },
  }
