import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useDebounce } from '@/hooks/useDebounce'
import { useDisclosure } from '@/hooks/useDisclosure'
import { useCatalogStore, useProductStore } from '@/modules/products'
import { useBusinessStore } from '@/modules/settings'
import { useCustomerStore } from '../stores/customerStore'
import { calculatePosTotals, usePosStore } from '../stores/posStore'
import type { PaymentEntry, SaleRecord } from '../types/pos'

export function usePosScreen() {
  const products = useProductStore((s) => s.products)
  const categories = useCatalogStore((s) => s.categories)
  const customers = useCustomerStore((s) => s.customers)
  const { business, features, activeBranchId } = useBusinessStore()
  const pos = usePosStore()

  const [selectedCategory, setSelectedCategory] = useState('all')
  const [productSearch, setProductSearch] = useState('')
  const debouncedProductSearch = useDebounce(productSearch, 250)
  const [ordersTab, setOrdersTab] = useState<'held' | 'recent'>('held')
  const [activeReceipt, setActiveReceipt] = useState<SaleRecord | null>(null)

  const customerModal = useDisclosure()
  const checkoutModal = useDisclosure()
  const ordersModal = useDisclosure()

  const activeProducts = useMemo(
    () =>
      products.filter((p) => {
        if (p.isArchived) return false
        if (activeBranchId === 'all') return true
        if (p.availableInAllBranches !== false) return true
        return p.branchIds?.includes(activeBranchId) ?? false
      }),
    [products, activeBranchId],
  )

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>()
    for (const p of activeProducts) {
      map.set(p.category, (map.get(p.category) ?? 0) + 1)
    }
    return map
  }, [activeProducts])

  const visibleCategories = useMemo(() => {
    const firstImageByCat = new Map<string, string>()
    for (const p of activeProducts) {
      if (p.image && !firstImageByCat.has(p.category)) {
        firstImageByCat.set(p.category, p.image)
      }
    }
    const names = Array.from(
      new Set([
        ...categories
          .filter((c) => !c.isArchived && c.isActive)
          .map((c) => c.name),
        ...Array.from(categoryCounts.keys()),
      ]),
    )
    return names.map((name) => ({
      name,
      count: categoryCounts.get(name) ?? 0,
      image: firstImageByCat.get(name),
    }))
  }, [categories, categoryCounts, activeProducts])

  const filteredProducts = useMemo(() => {
    const q = debouncedProductSearch.trim().toLowerCase()
    return activeProducts.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) {
        return false
      }
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      )
    })
  }, [activeProducts, selectedCategory, debouncedProductSearch])

  const customerOptions = useMemo(
    () =>
      customers
        .filter((c) => !c.isArchived && c.isActive)
        .map((c) => ({
          value: c.id,
          label:
            c.phone && c.phone !== '-' ? `${c.name} (${c.phone})` : c.name,
        })),
    [customers],
  )

  const totals = calculatePosTotals({
    cart: pos.cart,
    taxEnabled: pos.taxEnabled,
    vatRate: business.vatRate,
    shippingAmount: pos.shippingAmount,
    discountType: pos.discountType,
    discountValue: pos.discountValue,
  })

  const handleHold = () => {
    const held = pos.holdCurrentOrder()
    if (!held) {
      toast.error('Add at least one product to hold an order')
      return
    }
    toast.success(`Held order ${held.label}`)
  }

  const handleVoid = () => {
    if (pos.cart.length === 0) return
    pos.clearCart()
    toast.success('Order cleared')
  }

  const handleOpenCheckout = () => {
    if (pos.cart.length === 0) {
      toast.error('Add at least one product to continue')
      return
    }
    checkoutModal.open()
  }

  const handleConfirmSale = (
    payments: Array<PaymentEntry>,
    managerApprovedBy?: string,
  ) => {
    const sale = pos.completeSale(payments, managerApprovedBy)
    checkoutModal.close()
    if (sale) {
      toast.success(`Sale ${sale.reference} completed`)
      setActiveReceipt(sale)
    }
  }

  const handleOpenOrders = (tab: 'held' | 'recent') => {
    setOrdersTab(tab)
    ordersModal.open()
  }

  const handleReprint = (saleId: string) => {
    pos.incrementReprint(saleId)
    setActiveReceipt((prev) =>
      prev && prev.id === saleId
        ? { ...prev, reprintCount: prev.reprintCount + 1 }
        : prev,
    )
  }

  return {
    ...pos,
    business,
    features,
    activeProducts,
    visibleCategories,
    filteredProducts,
    customerOptions,
    selectedCategory,
    setSelectedCategory,
    productSearch,
    setProductSearch,
    totals,
    ordersTab,
    activeReceipt,
    setActiveReceipt,
    customerModal,
    checkoutModal,
    ordersModal,
    handleHold,
    handleVoid,
    handleOpenCheckout,
    handleConfirmSale,
    handleOpenOrders,
    handleReprint,
  }
}
