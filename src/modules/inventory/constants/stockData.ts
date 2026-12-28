import { INITIAL_PRODUCTS } from '@/modules/products/constants/productData'
import { INITIAL_BRANCHES } from '@/modules/settings/constants/businessData'
import type { StockMovement } from '../types/stock'

const DEFAULT_BRANCH = INITIAL_BRANCHES.find((b) => b.isDefault) ?? INITIAL_BRANCHES[0]

// Seed initial opening-stock movements so the ledger matches current product balances.
export const INITIAL_STOCK_MOVEMENTS: Array<StockMovement> = INITIAL_PRODUCTS
  .filter((p) => !p.isArchived && p.qty > 0)
  .slice(0, 12)
  .map((product, index) => {
    const branch = INITIAL_BRANCHES[index % INITIAL_BRANCHES.length] ?? DEFAULT_BRANCH
    const day = String(Math.max(1, 20 - index)).padStart(2, '0')
    return {
      id: `mov-seed-${index + 1}`,
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      branchId: branch.id,
      branchName: branch.name,
      type: 'opening',
      quantityDelta: product.qty,
      previousQty: 0,
      newQty: product.qty,
      unitCost: product.costPrice ?? Math.round(product.price * 0.72),
      reference: `OPN-2026-${String(index + 101)}`,
      reason: 'Initial opening stock balance',
      performedBy: 'Admin',
      createdAt: `2026-12-${day}T09:${String((index * 5) % 60).padStart(2, '0')}:00Z`,
    }
  })
