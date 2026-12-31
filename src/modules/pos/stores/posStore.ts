import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useAuthStore } from '@/modules/auth'
import { useStockStore } from '@/modules/inventory'
import type { Product } from '@/modules/products'
import { useBusinessStore } from '@/modules/settings'
import { INITIAL_BRANCHES } from '@/modules/settings/constants/businessData'
import { INITIAL_PRODUCTS } from '@/modules/products/constants/productData'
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
  setItemUnitPrice: (productId: string, price: number) => void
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
  completeSale: (
    payments: Array<PaymentEntry>,
    managerApprovedBy?: string,
  ) => SaleRecord | null
  voidSale: (saleId: string, reason?: string) => boolean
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

const CURRENT_YEAR = new Date().getFullYear()
const MAIN_BRANCH = INITIAL_BRANCHES[0]
const ELECTRO_BRANCH = INITIAL_BRANCHES[1] ?? MAIN_BRANCH
const P1 = INITIAL_PRODUCTS[0]
const P2 = INITIAL_PRODUCTS[1] ?? P1
const P3 = INITIAL_PRODUCTS[2] ?? P1
const P4 = INITIAL_PRODUCTS[7] ?? P1

const INITIAL_SALES: Array<SaleRecord> = [
  {
    id: 'sale-seed-1',
    reference: `INV-${CURRENT_YEAR}-10412`,
    branchId: MAIN_BRANCH.id,
    branchName: MAIN_BRANCH.name,
    customerId: 'cust-1',
    customerName: 'Chidi Okafor',
    items: P2
      ? [
          {
            productId: P2.id,
            name: P2.name,
            sku: P2.sku,
            unit: P2.unit,
            image: P2.image,
            quantity: 2,
            maxQty: P2.qty,
            priceTier: 'retail',
            retailPrice: P2.price,
            wholesalePrice: P2.wholesalePrice ?? P2.price,
            unitPrice: P2.price,
          },
        ]
      : [],
    subtotal: P2 ? P2.price * 2 : 75000,
    taxRate: 0,
    taxAmount: 0,
    shippingAmount: 0,
    discountType: 'fixed',
    discountValue: 0,
    discountAmount: 0,
    grandTotal: P2 ? P2.price * 2 : 75000,
    paymentMethod: 'credit',
    payments: [{ method: 'credit', amount: P2 ? P2.price * 2 : 75000 }],
    amountPaid: 0,
    changeDue: 0,
    debtAdded: P2 ? P2.price * 2 : 75000,
    cashierName: 'Admin',
    createdAt: `${CURRENT_YEAR}-12-26T10:30:00Z`,
    reprintCount: 0,
    idempotencyKey: 'seed-sale-1',
  },
  {
    id: 'sale-seed-2',
    reference: `INV-${CURRENT_YEAR}-10413`,
    branchId: ELECTRO_BRANCH.id,
    branchName: ELECTRO_BRANCH.name,
    customerId: 'cust-2',
    customerName: 'Amina Yusuf',
    items: P4
      ? [
          {
            productId: P4.id,
            name: P4.name,
            sku: P4.sku,
            unit: P4.unit,
            image: P4.image,
            quantity: 1,
            maxQty: P4.qty,
            priceTier: 'retail',
            retailPrice: P4.price,
            wholesalePrice: P4.wholesalePrice ?? P4.price,
            unitPrice: P4.price,
          },
        ]
      : [],
    subtotal: P4 ? P4.price : 540,
    taxRate: 7.5,
    taxAmount: P4 ? Math.round(P4.price * 0.075) : 41,
    shippingAmount: 0,
    discountType: 'percent',
    discountValue: 0,
    discountAmount: 0,
    grandTotal: P4 ? Math.round(P4.price * 1.075) : 581,
    paymentMethod: 'transfer',
    payments: [
      { method: 'transfer', amount: P4 ? Math.round(P4.price * 1.075) : 581 },
    ],
    amountPaid: P4 ? Math.round(P4.price * 1.075) : 581,
    changeDue: 0,
    debtAdded: 0,
    cashierName: 'Admin',
    createdAt: `${CURRENT_YEAR}-12-27T14:12:00Z`,
    reprintCount: 1,
    idempotencyKey: 'seed-sale-2',
  },
  {
    id: 'sale-seed-3',
    reference: `INV-${CURRENT_YEAR}-10414`,
    branchId: MAIN_BRANCH.id,
    branchName: MAIN_BRANCH.name,
    customerId: WALK_IN_CUSTOMER_ID,
    customerName: 'Walk In Customer',
    items: P1
      ? [
          {
            productId: P1.id,
            name: P1.name,
            sku: P1.sku,
            unit: P1.unit,
            image: P1.image,
            quantity: 1,
            maxQty: P1.qty,
            priceTier: 'retail',
            retailPrice: P1.price,
            wholesalePrice: P1.wholesalePrice ?? P1.price,
            unitPrice: P1.price,
          },
        ]
      : [],
    subtotal: P1 ? P1.price : 600,
    taxRate: 0,
    taxAmount: 0,
    shippingAmount: 0,
    discountType: 'percent',
    discountValue: 0,
    discountAmount: 0,
    grandTotal: P1 ? P1.price : 600,
    paymentMethod: 'cash',
    payments: [{ method: 'cash', amount: P1 ? P1.price : 600 }],
    amountPaid: P1 ? P1.price : 600,
    changeDue: 0,
    debtAdded: 0,
    cashierName: 'Tunde Balogun',
    createdAt: `${CURRENT_YEAR}-12-28T09:45:00Z`,
    reprintCount: 0,
    idempotencyKey: 'seed-sale-3',
  },
  {
    id: 'sale-seed-4',
    reference: `INV-${CURRENT_YEAR}-10415`,
    branchId: ELECTRO_BRANCH.id,
    branchName: ELECTRO_BRANCH.name,
    customerId: 'cust-3',
    customerName: 'Tunde Adeyemi',
    items: P3
      ? [
          {
            productId: P3.id,
            name: P3.name,
            sku: P3.sku,
            unit: P3.unit,
            image: P3.image,
            quantity: 1,
            maxQty: P3.qty,
            priceTier: 'retail',
            retailPrice: P3.price,
            wholesalePrice: P3.wholesalePrice ?? P3.price,
            unitPrice: P3.price,
          },
        ]
      : [],
    subtotal: P3 ? P3.price : 110,
    taxRate: 0,
    taxAmount: 0,
    shippingAmount: 0,
    discountType: 'percent',
    discountValue: 0,
    discountAmount: 0,
    grandTotal: P3 ? P3.price : 110,
    paymentMethod: 'card',
    payments: [{ method: 'card', amount: P3 ? P3.price : 110 }],
    amountPaid: P3 ? P3.price : 110,
    changeDue: 0,
    debtAdded: 0,
    cashierName: 'Admin',
    createdAt: `${CURRENT_YEAR}-12-29T16:20:00Z`,
    reprintCount: 0,
    isVoided: true,
    voidReason: 'Customer cancelled before pickup',
    idempotencyKey: 'seed-sale-4',
  },
]

export const usePosStore = create<PosState>()(
  persist(
    (set, get) => ({
  cart: [],
  customerId: WALK_IN_CUSTOMER_ID,
  taxEnabled: false,
  shippingAmount: 0,
  discountType: 'percent',
  discountValue: 0,
  selectedPaymentMethod: 'cash',
  heldOrders: [],
  sales: INITIAL_SALES,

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
            minPrice: product.minPrice,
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

  setItemUnitPrice: (productId, price) =>
    set((state) => ({
      cart: state.cart.map((i) =>
        i.productId === productId
          ? { ...i, unitPrice: Math.max(0, price) }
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

  completeSale: (payments, managerApprovedBy) => {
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
      managerApprovedBy,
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
      useCustomerStore.getState().adjustDebt(customer.id, debtAdded, {
        reference: sale.reference,
        note: `Credit sale (${sale.items.length} item${sale.items.length === 1 ? '' : 's'})`,
      })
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

  voidSale: (saleId, reason) => {
    const target = get().sales.find((s) => s.id === saleId)
    if (!target || target.isVoided) return false

    const stockStore = useStockStore.getState()
    for (const item of target.items) {
      stockStore.recordMovement({
        productId: item.productId,
        branchId: target.branchId,
        type: 'return',
        quantityDelta: item.quantity,
        reference: target.reference,
        reason: `Voided sale${reason ? `: ${reason}` : ''}`,
      })
    }

    if (
      target.debtAdded > 0 &&
      target.customerId !== WALK_IN_CUSTOMER_ID
    ) {
      useCustomerStore.getState().adjustDebt(target.customerId, -target.debtAdded, {
        reference: target.reference,
        note: 'Debt reversed (voided sale)',
      })
    }

    set((s) => ({
      sales: s.sales.map((sale) =>
        sale.id === saleId
          ? { ...sale, isVoided: true, voidReason: reason?.trim() || undefined }
          : sale,
      ),
    }))
    return true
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
    }),
    {
      name: 'md-pos-register',
      partialize: (state) => ({
        cart: state.cart,
        customerId: state.customerId,
        taxEnabled: state.taxEnabled,
        shippingAmount: state.shippingAmount,
        discountType: state.discountType,
        discountValue: state.discountValue,
        selectedPaymentMethod: state.selectedPaymentMethod,
        heldOrders: state.heldOrders,
      }),
    },
  ),
)
