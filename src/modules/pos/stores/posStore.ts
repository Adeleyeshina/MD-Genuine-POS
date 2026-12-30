import { create } from 'zustand'
import { useAuthStore } from '@/modules/auth'
import { useStockStore } from '@/modules/inventory'
import type { Product } from '@/modules/products'
import { useBusinessStore } from '@/modules/settings'
import type {
  CartItem,
  HeldOrder,
  PaymentEntry,
  PosPaymentMethod,
  PriceTier,
  SaleRecord,
} from '../types/pos'
import { useCustomerStore, WALK_IN_CUSTOMER_ID } from './customerStore'

interface PosState {
  cart: Array<CartItem>
  customerId: string
  taxEnabled: boolean
  shippingAmount: number
  discountType: 'percent' | 'fixed'
  discountValue: number
  selectedPaymentMethod: PosPaymentMethod
  heldOrders: Array<HeldOrder>
  sales: Array<SaleRecord>
  addToCart: (product: Product) => void
  updateItemQty: (productId: string, qty: number) => void
  setItemPriceTier: (productId: string, tier: PriceTier) => void
  removeFromCart: (productId: string) => void
  clearCart: () => void
  setCustomerId: (id: string) => void
  setTaxEnabled: (enabled: boolean) => void
  setShippingAmount: (amount: number) => void
  setDiscount: (type: 'percent' | 'fixed', value: number) => void
  setPaymentMethod: (method: PosPaymentMethod) => void
  holdCurrentOrder: (label?: string) => HeldOrder | null
  resumeHeldOrder: (id: string) => void
  deleteHeldOrder: (id: string) => void
  completeSale: (payments: Array<PaymentEntry>) => SaleRecord | null
  incrementReprint: (saleId: string) => void
  resetRegister: () => void
}

export function calculatePosTotals(state: {
  cart: Array<CartItem>
  taxEnabled: boolean
  vatRate: number
  shippingAmount: number
  discountType: 'percent' | 'fixed'
  discountValue: number
}) {
  const subtotal = state.cart.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  )
  const rawDiscount =
    state.discountType === 'percent'
      ? (subtotal * Math.min(100, Math.max(0, state.discountValue))) / 100
      : Math.max(0, state.discountValue)
  const discountAmount = Math.min(subtotal, rawDiscount)
  const taxable = Math.max(0, subtotal - discountAmount)
  const taxAmount = state.taxEnabled ? (taxable * state.vatRate) / 100 : 0
  const grandTotal = taxable + taxAmount + Math.max(0, state.shippingAmount)
  return {
    subtotal,
    discountAmount,
    taxAmount,
    grandTotal,
  }
}

export const usePosStore = create<PosState>((set, get) => ({
  cart: [],
  customerId: WALK_IN_CUSTOMER_ID,
  taxEnabled: false,
  shippingAmount: 0,
  discountType: 'percent',
  discountValue: 0,
  selectedPaymentMethod: 'cash',
  heldOrders: [],
  sales: [],

  addToCart: (product) =>
    set((state) => {
      const existing = state.cart.find((i) => i.productId === product.id)
      if (existing) {
        const nextQty = Math.min(existing.quantity + 1, Math.max(1, product.qty))
        return {
          cart: state.cart.map((i) =>
            i.productId === product.id ? { ...i, quantity: nextQty } : i,
          ),
        }
      }
      const retail = product.price
      const wholesale = product.wholesalePrice ?? product.price
      return {
        cart: [
          ...state.cart,
          {
            productId: product.id,
            name: product.name,
            sku: product.sku,
            unit: product.unit,
            image: product.image,
            quantity: 1,
            maxQty: product.qty,
            priceTier: 'retail',
            retailPrice: retail,
            wholesalePrice: wholesale,
            unitPrice: retail,
          },
        ],
      }
    }),

  updateItemQty: (productId, qty) =>
    set((state) => {
      if (qty <= 0) {
        return { cart: state.cart.filter((i) => i.productId !== productId) }
      }
      return {
        cart: state.cart.map((i) =>
          i.productId === productId
            ? { ...i, quantity: Math.min(qty, Math.max(1, i.maxQty)) }
            : i,
        ),
      }
    }),

  setItemPriceTier: (productId, tier) =>
    set((state) => ({
      cart: state.cart.map((i) =>
        i.productId === productId
          ? {
              ...i,
              priceTier: tier,
              unitPrice: tier === 'wholesale' ? i.wholesalePrice : i.retailPrice,
            }
          : i,
      ),
    })),

  removeFromCart: (productId) =>
    set((state) => ({
      cart: state.cart.filter((i) => i.productId !== productId),
    })),

  clearCart: () =>
    set({
      cart: [],
      shippingAmount: 0,
      discountValue: 0,
    }),

  setCustomerId: (id) => set({ customerId: id }),
  setTaxEnabled: (enabled) => set({ taxEnabled: enabled }),
  setShippingAmount: (amount) => set({ shippingAmount: Math.max(0, amount) }),
  setDiscount: (type, value) =>
    set({ discountType: type, discountValue: Math.max(0, value) }),
  setPaymentMethod: (method) => set({ selectedPaymentMethod: method }),

  holdCurrentOrder: (label) => {
    const state = get()
    if (state.cart.length === 0) return null
    const customer = useCustomerStore
      .getState()
      .customers.find((c) => c.id === state.customerId)
    const held: HeldOrder = {
      id: `hold-${Date.now()}`,
      label: label?.trim() || `Hold #${state.heldOrders.length + 1}`,
      customerId: state.customerId,
      customerName: customer?.name ?? 'Walk In Customer',
      items: state.cart,
      taxEnabled: state.taxEnabled,
      shippingAmount: state.shippingAmount,
      discountType: state.discountType,
      discountValue: state.discountValue,
      createdAt: new Date().toISOString(),
    }
    set((s) => ({
      heldOrders: [held, ...s.heldOrders],
      cart: [],
      shippingAmount: 0,
      discountValue: 0,
      customerId: WALK_IN_CUSTOMER_ID,
    }))
    return held
  },

  resumeHeldOrder: (id) => {
    const order = get().heldOrders.find((h) => h.id === id)
    if (!order) return
    set((s) => ({
      cart: order.items,
      customerId: order.customerId,
      taxEnabled: order.taxEnabled,
      shippingAmount: order.shippingAmount,
      discountType: order.discountType,
      discountValue: order.discountValue,
      heldOrders: s.heldOrders.filter((h) => h.id !== id),
    }))
  },

  deleteHeldOrder: (id) =>
    set((s) => ({
      heldOrders: s.heldOrders.filter((h) => h.id !== id),
    })),

  completeSale: (payments) => {
    const state = get()
    if (state.cart.length === 0) return null

    const { business, branches, activeBranchId } = useBusinessStore.getState()
    const branch =
      branches.find((b) => b.id === activeBranchId) ??
      branches.find((b) => b.isDefault) ??
      branches[0]
    const customer = useCustomerStore
      .getState()
      .customers.find((c) => c.id === state.customerId)
    const cashier = useAuthStore.getState().user

    const { subtotal, discountAmount, taxAmount, grandTotal } =
      calculatePosTotals({
        cart: state.cart,
        taxEnabled: state.taxEnabled,
        vatRate: business.vatRate,
        shippingAmount: state.shippingAmount,
        discountType: state.discountType,
        discountValue: state.discountValue,
      })

    const amountPaid = payments
      .filter((p) => p.method !== 'credit')
      .reduce((sum, p) => sum + p.amount, 0)
    const creditPortion = payments
      .filter((p) => p.method === 'credit')
      .reduce((sum, p) => sum + p.amount, 0)
    const changeDue = Math.max(0, amountPaid - Math.max(0, grandTotal - creditPortion))
    const debtAdded = creditPortion

    const reference = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`
    const sale: SaleRecord = {
      id: `sale-${Date.now()}`,
      reference,
      branchId: branch?.id ?? 'br-main',
      branchName: branch?.name ?? 'Main Branch',
      customerId: customer?.id ?? WALK_IN_CUSTOMER_ID,
      customerName: customer?.name ?? 'Walk In Customer',
      items: state.cart,
      subtotal,
      taxRate: state.taxEnabled ? business.vatRate : 0,
      taxAmount,
      shippingAmount: state.shippingAmount,
      discountType: state.discountType,
      discountValue: state.discountValue,
      discountAmount,
      grandTotal,
      paymentMethod:
        payments.length > 1 ? 'split' : (payments[0]?.method ?? 'cash'),
      payments,
      amountPaid,
      changeDue,
      debtAdded,
      cashierName: cashier?.name ?? 'Cashier',
      createdAt: new Date().toISOString(),
      reprintCount: 0,
      idempotencyKey:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `idem-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    }

    const stockStore = useStockStore.getState()
    for (const item of sale.items) {
      stockStore.recordMovement({
        productId: item.productId,
        branchId: sale.branchId,
        type: 'sale',
        quantityDelta: -item.quantity,
        reference: sale.reference,
        reason: `POS sale to ${sale.customerName}`,
      })
    }

    if (debtAdded > 0 && customer && !customer.isWalkIn) {
      useCustomerStore.getState().adjustDebt(customer.id, debtAdded)
    }

    set((s) => ({
      sales: [sale, ...s.sales],
      cart: [],
      shippingAmount: 0,
      discountValue: 0,
      customerId: WALK_IN_CUSTOMER_ID,
      selectedPaymentMethod: 'cash',
    }))

    return sale
  },

  incrementReprint: (saleId) =>
    set((s) => ({
      sales: s.sales.map((sale) =>
        sale.id === saleId
          ? { ...sale, reprintCount: sale.reprintCount + 1 }
          : sale,
      ),
    })),

  resetRegister: () =>
    set({
      cart: [],
      customerId: WALK_IN_CUSTOMER_ID,
      taxEnabled: false,
      shippingAmount: 0,
      discountType: 'percent',
      discountValue: 0,
      selectedPaymentMethod: 'cash',
    }),
}))
