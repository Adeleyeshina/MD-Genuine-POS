import {
  ArrowLeftRight,
  Banknote,
  CreditCard,
  LayoutGrid,
  Minus,
  Package,
  PauseCircle,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
  Split,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import CreatableSelect from '@/components/ui/CreatableSelect'
import Image from '@/components/ui/Image'
import { useDebounce } from '@/hooks/useDebounce'
import { useDisclosure } from '@/hooks/useDisclosure'
import { formatCurrency } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { useCatalogStore, useProductStore } from '@/modules/products'
import { useBusinessStore } from '@/modules/settings'
import CheckoutModal from '../components/CheckoutModal'
import CustomerFormModal from '../components/CustomerFormModal'
import OrdersModal from '../components/OrdersModal'
import ReceiptModal from '../components/ReceiptModal'
import { useCustomerStore } from '../stores/customerStore'
import { calculatePosTotals, usePosStore } from '../stores/posStore'
import type { PosPaymentMethod, SaleRecord } from '../types/pos'

const PAYMENT_METHODS: Array<{
  id: PosPaymentMethod
  label: string
  icon: typeof Banknote
}> = [
  { id: 'cash', label: 'Cash', icon: Banknote },
  { id: 'transfer', label: 'Transfer', icon: ArrowLeftRight },
  { id: 'card', label: 'Card', icon: CreditCard },
  { id: 'split', label: 'Split', icon: Split },
]

const PosDesign1 = () => {
  const products = useProductStore((s) => s.products)
  const categories = useCatalogStore((s) => s.categories)
  const customers = useCustomerStore((s) => s.customers)
  const { business, features, activeBranchId } = useBusinessStore()

  const {
    cart,
    customerId,
    taxEnabled,
    shippingAmount,
    discountType,
    discountValue,
    selectedPaymentMethod,
    heldOrders,
    sales,
    addToCart,
    updateItemQty,
    setItemPriceTier,
    setItemUnitPrice,
    removeFromCart,
    clearCart,
    setCustomerId,
    setTaxEnabled,
    setShippingAmount,
    setDiscount,
    setPaymentMethod,
    holdCurrentOrder,
    completeSale,
    incrementReprint,
    resetRegister,
  } = usePosStore()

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
        ...categories.filter((c) => !c.isArchived && c.isActive).map((c) => c.name),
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

  const productQuickOptions = useMemo(
    () =>
      activeProducts.map((p) => ({
        value: p.id,
        label: `${p.name} · ${formatCurrency(p.price)} (${p.qty} left)`,
      })),
    [activeProducts],
  )

  const totals = calculatePosTotals({
    cart,
    taxEnabled,
    vatRate: business.vatRate,
    shippingAmount,
    discountType,
    discountValue,
  })

  const handleHold = () => {
    const held = holdCurrentOrder()
    if (!held) {
      toast.error('Add at least one product to hold an order')
      return
    }
    toast.success(`Held order ${held.label}`)
  }

  const handleVoid = () => {
    if (cart.length === 0) return
    clearCart()
    toast.success('Order cleared')
  }

  const handleOpenCheckout = () => {
    if (cart.length === 0) {
      toast.error('Add at least one product to continue')
      return
    }
    checkoutModal.open()
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div className="lg:col-span-8 flex flex-col gap-4 min-w-0">
        <div className="flex flex-wrap items-center gap-2 rounded-card border border-secondary-soft bg-brand-white p-3">
          <button
            type="button"
            onClick={() => {
              setOrdersTab('held')
              ordersModal.open()
            }}
            className="h-9 rounded-control bg-teal text-brand-white px-3.5 text-medium font-medium inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90"
          >
            <ShoppingCart className="size-3.5" />
            View Orders ({heldOrders.length})
          </button>
          <button
            type="button"
            onClick={() => {
              resetRegister()
              toast.success('Register reset')
            }}
            className="h-9 rounded-control bg-brand-secondary text-brand-white px-3.5 text-medium font-medium inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => {
              setOrdersTab('recent')
              ordersModal.open()
            }}
            className="h-9 rounded-control bg-info text-brand-white px-3.5 text-medium font-medium inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90"
          >
            <ArrowLeftRight className="size-3.5" />
            Transactions ({sales.length})
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          <h2 className="heading-6 text-grey-900">Categories</h2>
          <div className="flex gap-2.5 overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={cn(
                'shrink-0 min-w-28 rounded-card border p-3 text-center transition-colors cursor-pointer bg-brand-white',
                selectedCategory === 'all'
                  ? 'border-brand-primary bg-primary-100/40'
                  : 'border-secondary-soft hover:border-brand-primary/50',
              )}
            >
              <div className="size-9 mx-auto mb-1.5 rounded-control bg-primary-100 text-brand-primary flex items-center justify-center">
                <LayoutGrid className="size-4.5" />
              </div>
              <p className="text-small font-semibold text-grey-900 whitespace-nowrap">
                All Categories
              </p>
              <p className="text-xsmall text-grey-500">
                {activeProducts.length} Items
              </p>
            </button>

            {visibleCategories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                className={cn(
                  'shrink-0 min-w-28 rounded-card border p-3 text-center transition-colors cursor-pointer bg-brand-white',
                  selectedCategory === cat.name
                    ? 'border-brand-primary bg-primary-100/40'
                    : 'border-secondary-soft hover:border-brand-primary/50',
                )}
              >
                <div className="size-10 mx-auto mb-1.5 rounded-control bg-light-400 flex items-center justify-center overflow-hidden p-1">
                  {cat.image ? (
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      containerClassName="size-full bg-transparent"
                      className="size-full object-contain"
                    />
                  ) : (
                    <Package className="size-4.5 text-grey-500" />
                  )}
                </div>
                <p className="text-small font-semibold text-grey-900 whitespace-nowrap">
                  {cat.name}
                </p>
                <p className="text-xsmall text-grey-500">{cat.count} Items</p>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="heading-6 text-grey-900">Products</h2>
            <div className="relative w-full sm:w-64">
              <Search className="size-4 text-grey-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search Product or SKU"
                className="h-9 w-full rounded-control border border-secondary-soft bg-brand-white pl-9 pr-3 text-medium text-grey-900 placeholder:text-grey-400 focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredProducts.map((product) => {
              const outOfStock = product.qty <= 0
              const lowStock = product.qty > 0 && product.qty <= product.qtyAlert
              return (
                <button
                  key={product.id}
                  type="button"
                  disabled={outOfStock}
                  onClick={() => {
                    addToCart(product)
                    toast.success(`Added ${product.name}`)
                  }}
                  className={cn(
                    'rounded-card border border-secondary-soft bg-brand-white p-3 text-left flex flex-col gap-2 transition-all cursor-pointer',
                    outOfStock
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:border-brand-primary hover:shadow-sm',
                  )}
                >
                  <div className="aspect-square w-full rounded-control bg-light-400 flex items-center justify-center overflow-hidden">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name}
                        containerClassName="size-full"
                        className="size-full object-contain p-2"
                      />
                    ) : (
                      <Package className="size-8 text-grey-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xsmall text-grey-500 truncate">
                      {product.category}
                    </p>
                    <p className="text-medium font-semibold text-grey-900 truncate">
                      {product.name}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-1 mt-auto pt-1">
                    <span
                      className={cn(
                        'text-xsmall font-semibold',
                        outOfStock || lowStock ? 'text-danger' : 'text-grey-500',
                      )}
                    >
                      {product.qty} {product.unit}
                    </span>
                    <span className="text-medium font-bold text-teal">
                      {formatCurrency(product.price)}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 rounded-card border border-secondary-soft bg-brand-white p-4 flex flex-col gap-4 lg:sticky lg:top-20">
        <div className="flex items-start justify-between border-b border-secondary-soft pb-3">
          <div>
            <h2 className="heading-6 text-grey-900">Order List</h2>
            <p className="text-small text-grey-500">
              Id : #{String(sales.length + 1).padStart(4, '0')}
            </p>
          </div>
          <button
            type="button"
            onClick={handleVoid}
            title="Clear order"
            className="size-8 rounded-control text-danger hover:bg-danger-soft flex items-center justify-center cursor-pointer"
          >
            <Trash2 className="size-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-end gap-2">
            <div className="flex-1 min-w-0">
              <CreatableSelect
                label="Customer Information"
                allowCreate={false}
                placeholder="Select customer..."
                options={customerOptions}
                value={customerId}
                onChange={setCustomerId}
              />
            </div>
            <button
              type="button"
              onClick={customerModal.open}
              title="Add new customer"
              className="size-10 rounded-control bg-brand-primary text-brand-white hover:opacity-90 flex items-center justify-center cursor-pointer shrink-0"
            >
              <UserPlus className="size-4" />
            </button>
          </div>

          <CreatableSelect
            allowCreate={false}
            placeholder="Quick add product..."
            options={productQuickOptions}
            value=""
            onChange={(id) => {
              const prod = activeProducts.find((p) => p.id === id)
              if (prod && prod.qty > 0) addToCart(prod)
            }}
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-medium font-semibold text-grey-900 flex items-center gap-1.5">
              Product Added
              <span className="size-5 rounded-full bg-brand-primary text-brand-white text-xsmall flex items-center justify-center">
                {cart.length}
              </span>
            </span>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={handleVoid}
                className="text-small text-danger hover:underline inline-flex items-center gap-0.5 cursor-pointer"
              >
                <X className="size-3" />
                Clear all
              </button>
            )}
          </div>

          {cart.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-grey-400">
              <div className="size-16 mb-2.5 rounded-full bg-primary-100/60 flex items-center justify-center text-brand-primary">
                <ShoppingCart className="size-8" />
              </div>
              <p className="text-medium font-medium text-grey-600">
                No Products Selected
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={item.productId}
                  className="rounded-control border border-secondary-soft p-2.5 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-medium font-semibold text-grey-900 truncate">
                        {item.name}
                      </p>
                      <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                        <span className="text-xsmall text-grey-500">₦</span>
                        <input
                          type="number"
                          min="0"
                          placeholder="0"
                          aria-label={`Unit price for ${item.name}`}
                          value={item.unitPrice === 0 ? '' : item.unitPrice}
                          onChange={(e) =>
                            setItemUnitPrice(
                              item.productId,
                              Number(e.target.value) || 0,
                            )
                          }
                          className={cn(
                            'w-20 h-6 rounded-control border bg-brand-white px-1.5 text-xsmall focus:outline-none',
                            item.unitPrice < (item.minPrice ?? item.retailPrice)
                              ? 'border-danger ring-1 ring-danger/40 text-danger focus:border-danger'
                              : item.unitPrice > item.retailPrice
                                ? 'border-success text-success focus:border-success'
                                : 'border-secondary-soft text-grey-800 focus:border-brand-primary',
                          )}
                        />
                        <span className="text-xsmall text-grey-500">
                          / {item.unit}
                        </span>
                        {item.minPrice !== undefined &&
                          item.unitPrice < item.minPrice && (
                            <span className="w-full text-[10px] font-medium text-danger">
                              Below min {formatCurrency(item.minPrice)} (PIN required)
                            </span>
                          )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId)}
                      className="text-grey-400 hover:text-danger cursor-pointer"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateItemQty(item.productId, item.quantity - 1)
                        }
                        className="size-6 rounded-control border border-secondary-soft flex items-center justify-center text-grey-700 hover:bg-light-400 cursor-pointer"
                      >
                        <Minus className="size-3" />
                      </button>
                      <span className="text-medium font-semibold w-6 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateItemQty(item.productId, item.quantity + 1)
                        }
                        className="size-6 rounded-control border border-secondary-soft flex items-center justify-center text-grey-700 hover:bg-light-400 cursor-pointer"
                      >
                        <Plus className="size-3" />
                      </button>
                    </div>

                    {features.enableWholesale &&
                      item.wholesalePrice !== item.retailPrice && (
                        <select
                          aria-label="Price tier"
                          value={item.priceTier}
                          onChange={(e) =>
                            setItemPriceTier(
                              item.productId,
                              e.target.value as 'retail' | 'wholesale',
                            )
                          }
                          className="h-6 rounded-control border border-secondary-soft bg-brand-white px-1.5 text-xsmall text-grey-700"
                        >
                          <option value="retail">Retail</option>
                          <option value="wholesale">Wholesale</option>
                        </select>
                      )}

                    <span className="text-medium font-bold text-grey-900">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 border-t border-secondary-soft pt-3">
          <div className="flex flex-col gap-1">
            <label className="text-xsmall text-grey-600">Order Tax</label>
            <select
              value={taxEnabled ? 'vat' : 'none'}
              onChange={(e) => setTaxEnabled(e.target.value === 'vat')}
              className="h-8.5 rounded-control border border-secondary-soft bg-brand-white px-2 text-small text-grey-800"
            >
              <option value="none">No Tax</option>
              <option value="vat">VAT ({business.vatRate}%)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xsmall text-grey-600">Shipping</label>
            <input
              type="number"
              min="0"
              value={shippingAmount}
              onChange={(e) => setShippingAmount(Number(e.target.value) || 0)}
              className="h-8.5 rounded-control border border-secondary-soft bg-brand-white px-2 text-small text-grey-800 w-full"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xsmall text-grey-600">Discount</label>
            <div className="flex items-center h-8.5 rounded-control border border-secondary-soft bg-brand-white overflow-hidden">
              <select
                value={discountType}
                onChange={(e) =>
                  setDiscount(
                    e.target.value as 'percent' | 'fixed',
                    discountValue,
                  )
                }
                className="h-full bg-light-400 px-1 text-xsmall text-grey-700 outline-none"
              >
                <option value="percent">%</option>
                <option value="fixed">₦</option>
              </select>
              <input
                type="number"
                min="0"
                value={discountValue}
                onChange={(e) =>
                  setDiscount(discountType, Number(e.target.value) || 0)
                }
                className="h-full w-full px-1.5 text-small text-grey-800 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-small font-semibold text-grey-900">
            Payment Method
          </span>
          <div className="grid grid-cols-4 gap-2">
            {PAYMENT_METHODS.map((pm) => {
              const Icon = pm.icon
              const active = selectedPaymentMethod === pm.id
              return (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={cn(
                    'rounded-control border py-2 px-1 flex flex-col items-center gap-1 text-xsmall font-semibold cursor-pointer transition-colors',
                    active
                      ? 'border-brand-primary bg-primary-100/50 text-brand-primary'
                      : 'border-secondary-soft bg-brand-white text-grey-600 hover:bg-light-400',
                  )}
                >
                  <Icon className="size-4" />
                  {pm.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="rounded-control bg-brand-secondary text-brand-white py-3 px-4 text-center heading-6">
          Grand Total : {formatCurrency(totals.grandTotal)}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleHold}
            className="h-10 rounded-control bg-info text-brand-white text-medium font-semibold inline-flex items-center justify-center gap-1 cursor-pointer hover:opacity-90"
          >
            <PauseCircle className="size-3.5" />
            Hold
          </button>
          <button
            type="button"
            onClick={handleVoid}
            className="h-10 rounded-control bg-danger text-brand-white text-medium font-semibold inline-flex items-center justify-center gap-1 cursor-pointer hover:opacity-90"
          >
            <Trash2 className="size-3.5" />
            Void
          </button>
          <button
            type="button"
            onClick={handleOpenCheckout}
            className="h-10 rounded-control bg-success text-brand-white text-medium font-semibold inline-flex items-center justify-center gap-1 cursor-pointer hover:opacity-90"
          >
            <Banknote className="size-3.5" />
            Payment
          </button>
        </div>
      </div>

      {customerModal.isOpen && (
        <CustomerFormModal
          isOpen={customerModal.isOpen}
          customer={null}
          onClose={customerModal.close}
          onCreated={(created) => setCustomerId(created.id)}
        />
      )}

      {checkoutModal.isOpen && (
        <CheckoutModal
          isOpen={checkoutModal.isOpen}
          grandTotal={totals.grandTotal}
          customerId={customerId}
          defaultMethod={selectedPaymentMethod}
          onClose={checkoutModal.close}
          onConfirm={(payments, managerApprovedBy) => {
            const sale = completeSale(payments, managerApprovedBy)
            checkoutModal.close()
            if (sale) {
              toast.success(`Sale ${sale.reference} completed`)
              setActiveReceipt(sale)
            }
          }}
        />
      )}

      {ordersModal.isOpen && (
        <OrdersModal
          isOpen={ordersModal.isOpen}
          initialTab={ordersTab}
          onClose={ordersModal.close}
          onSelectReceipt={(sale) => setActiveReceipt(sale)}
        />
      )}

      <ReceiptModal
        sale={activeReceipt}
        onClose={() => setActiveReceipt(null)}
        onReprint={(saleId) => {
          incrementReprint(saleId)
          setActiveReceipt((prev) =>
            prev && prev.id === saleId
              ? { ...prev, reprintCount: prev.reprintCount + 1 }
              : prev,
          )
        }}
      />
    </div>
  )
}

export default PosDesign1
