import {
  ArrowLeftRight,
  Banknote,
  CreditCard,
  LayoutGrid,
  Minus,
  Package,
  PauseCircle,
  Percent,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  ShoppingCart,
  Split,
  Trash2,
  Truck,
} from 'lucide-react'
import toast from 'react-hot-toast'
import CreatableSelect from '@/components/ui/CreatableSelect'
import Image from '@/components/ui/Image'
import { formatCurrency } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import CheckoutModal from '../components/CheckoutModal'
import CustomerFormModal from '../components/CustomerFormModal'
import OrdersModal from '../components/OrdersModal'
import ReceiptModal from '../components/ReceiptModal'
import { usePosScreen } from '../hooks/usePosScreen'
import type { PosPaymentMethod } from '../types/pos'

const PAYMENT_OPTIONS: Array<{
  id: PosPaymentMethod
  label: string
  icon: typeof Banknote
}> = [
  { id: 'cash', label: 'Cash', icon: Banknote },
  { id: 'card', label: 'Card', icon: CreditCard },
  { id: 'transfer', label: 'Transfer', icon: ArrowLeftRight },
  { id: 'split', label: 'Split', icon: Split },
]

// High-density 5-column counter view with quick corner badges + 3x3 colored action grid.
const PosDesign5 = () => {
  const s = usePosScreen()

  const isInCart = (productId: string) =>
    s.cart.some((i) => i.productId === productId)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div className="lg:col-span-8 flex flex-col gap-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="heading-5 text-grey-900">
              Welcome, {s.business.name}
            </h1>
            <p className="text-small text-grey-500">
              {new Date().toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
            <div className="relative flex-1 sm:w-64">
              <Search className="size-4 text-grey-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={s.productSearch}
                onChange={(e) => s.setProductSearch(e.target.value)}
                placeholder="Search Product"
                className="h-9.5 w-full rounded-control border border-secondary-soft bg-brand-white pl-9 pr-3 text-medium focus:outline-none focus:border-brand-primary"
              />
            </div>
            <button
              type="button"
              onClick={() => s.setSelectedCategory('all')}
              className="h-9.5 rounded-control bg-brand-primary text-brand-white px-4 text-small font-semibold cursor-pointer shrink-0 hover:opacity-90"
            >
              View All Categories
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden pb-0.5">
          <button
            type="button"
            onClick={() => s.setSelectedCategory('all')}
            className={cn(
              'shrink-0 h-8 rounded-control border px-3 text-small font-semibold inline-flex items-center gap-1.5 cursor-pointer bg-brand-white',
              s.selectedCategory === 'all'
                ? 'border-brand-primary bg-primary-100/40 text-brand-primary'
                : 'border-secondary-soft text-grey-700',
            )}
          >
            <LayoutGrid className="size-3.5" />
            All
          </button>
          {s.visibleCategories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => s.setSelectedCategory(cat.name)}
              className={cn(
                'shrink-0 h-8 rounded-control border px-3 text-small font-semibold inline-flex items-center gap-1.5 cursor-pointer bg-brand-white',
                s.selectedCategory === cat.name
                  ? 'border-brand-primary bg-primary-100/40 text-brand-primary'
                  : 'border-secondary-soft text-grey-700',
              )}
            >
              {cat.image ? (
                <Image
                  src={cat.image}
                  alt={cat.name}
                  containerClassName="size-5 bg-transparent shrink-0"
                  className="size-full object-contain"
                />
              ) : (
                <Package className="size-3.5 text-grey-500 shrink-0" />
              )}
              {cat.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2.5">
          {s.filteredProducts.map((product) => {
            const added = isInCart(product.id)
            return (
              <button
                key={product.id}
                type="button"
                disabled={product.qty <= 0}
                onClick={() => {
                  if (added) {
                    s.removeFromCart(product.id)
                  } else {
                    s.addToCart(product)
                    toast.success(`Added ${product.name}`)
                  }
                }}
                className={cn(
                  'relative rounded-card border bg-brand-white overflow-hidden text-left cursor-pointer disabled:opacity-50 transition-all',
                  added
                    ? 'border-brand-primary ring-2 ring-brand-primary/20'
                    : 'border-secondary-soft hover:border-brand-primary/60',
                )}
              >
                <span
                  className={cn(
                    'absolute top-2 right-2 z-10 size-5 rounded-full text-brand-white flex items-center justify-center shadow-sm',
                    added ? 'bg-danger' : 'bg-success',
                  )}
                >
                  {added ? (
                    <Minus className="size-3" />
                  ) : (
                    <Plus className="size-3" />
                  )}
                </span>
                <div className="aspect-4/3 w-full bg-light-400 flex items-center justify-center overflow-hidden p-2">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={product.name}
                      containerClassName="size-full"
                      className="size-full object-contain"
                    />
                  ) : (
                    <Package className="size-7 text-grey-400" />
                  )}
                </div>
                <div className="p-2">
                  <p className="text-small font-semibold text-grey-900 truncate">
                    {product.name}
                  </p>
                  <div className="flex items-center justify-between gap-1 mt-0.5">
                    <span className="text-xsmall font-bold text-teal">
                      {formatCurrency(product.price)}
                    </span>
                    <span className="text-xsmall text-danger font-medium">
                      {product.qty} {product.unit}
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="lg:col-span-4 rounded-card border border-secondary-soft bg-brand-white p-4 flex flex-col gap-3.5 lg:sticky lg:top-20">
        <div className="flex items-center justify-between border-b border-secondary-soft pb-2.5">
          <div className="flex items-center gap-2">
            <h2 className="heading-6 text-grey-900">New Order</h2>
            <span className="rounded-control bg-info text-brand-white px-2 py-0.5 text-xsmall font-semibold">
              #{String(s.sales.length + 1).padStart(5, '0')}
            </span>
          </div>
          <button
            type="button"
            onClick={s.customerModal.open}
            className="h-7 px-2.5 rounded-control border border-brand-primary text-brand-primary text-xsmall font-semibold cursor-pointer hover:bg-primary-100"
          >
            Add Customer
          </button>
        </div>

        <CreatableSelect
          allowCreate={false}
          options={s.customerOptions}
          value={s.customerId}
          onChange={s.setCustomerId}
          placeholder="Walk In Customer"
        />

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-medium font-semibold text-grey-900">
              Order Details
            </span>
            <span className="text-xsmall text-grey-600 bg-light-400 px-2 py-0.5 rounded-control">
              Items : {s.cart.length}
            </span>
          </div>
          {s.cart.length === 0 ? (
            <div className="py-10 flex flex-col items-center justify-center text-center">
              <Image
                src="/images/pos/empty-cart.png"
                alt="No products selected"
                containerClassName="w-40 h-32 mb-2 bg-transparent"
                className="size-full object-contain mix-blend-multiply"
              />
              <p className="text-medium font-medium text-grey-600">
                No Products Selected
              </p>
            </div>
          ) : (
            <div className="max-h-52 overflow-y-auto divide-y divide-secondary-soft">
              {s.cart.map((item) => (
                <div
                  key={item.productId}
                  className="py-2 flex items-center justify-between gap-2 text-small"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-grey-900 truncate">
                      {item.name}
                    </p>
                    <p className="text-xsmall text-grey-500">
                      {item.quantity} × {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        s.updateItemQty(item.productId, item.quantity - 1)
                      }
                      className="size-5 rounded-full border border-secondary-soft flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="size-2.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        s.updateItemQty(item.productId, item.quantity + 1)
                      }
                      className="size-5 rounded-full border border-secondary-soft flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="size-2.5" />
                    </button>
                    <span className="font-semibold text-grey-900 min-w-14 text-right">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-control bg-light-400 p-3 space-y-1 text-small">
          <div className="flex justify-between">
            <span className="text-grey-600">Sub Total</span>
            <span>{formatCurrency(s.totals.subtotal)}</span>
          </div>
          <div className="flex justify-between font-bold text-medium text-grey-900 pt-1 border-t border-secondary-soft">
            <span>Total</span>
            <span>{formatCurrency(s.totals.grandTotal)}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() =>
              s.setDiscount('percent', s.discountValue > 0 ? 0 : 5)
            }
            className="h-8 rounded-control bg-teal text-brand-white text-xsmall font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Percent className="size-3" />
            {s.discountValue > 0 ? `Disc ${s.discountValue}%` : 'Discount'}
          </button>
          <button
            type="button"
            onClick={() => s.setTaxEnabled(!s.taxEnabled)}
            className="h-8 rounded-control bg-info text-brand-white text-xsmall font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Receipt className="size-3" />
            {s.taxEnabled ? 'Tax ON' : 'Tax'}
          </button>
          <button
            type="button"
            onClick={() =>
              s.setShippingAmount(s.shippingAmount > 0 ? 0 : 2000)
            }
            className="h-8 rounded-control bg-brand-primary text-brand-white text-xsmall font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Truck className="size-3" />
            {s.shippingAmount > 0 ? 'Ship ON' : 'Shipping'}
          </button>
          <button
            type="button"
            onClick={s.handleHold}
            className="h-8 rounded-control bg-orange text-brand-white text-xsmall font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <PauseCircle className="size-3" />
            Hold
          </button>
          <button
            type="button"
            onClick={s.handleVoid}
            className="h-8 rounded-control bg-danger text-brand-white text-xsmall font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Trash2 className="size-3" />
            Void
          </button>
          <button
            type="button"
            onClick={s.handleOpenCheckout}
            className="h-8 rounded-control bg-success text-brand-white text-xsmall font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Banknote className="size-3" />
            Payment
          </button>
          <button
            type="button"
            onClick={() => s.handleOpenOrders('held')}
            className="h-8 rounded-control bg-brand-secondary text-brand-white text-xsmall font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <ShoppingCart className="size-3" />
            Orders
          </button>
          <button
            type="button"
            onClick={() => {
              s.resetRegister()
              toast.success('Register reset')
            }}
            className="h-8 rounded-control bg-grey-700 text-brand-white text-xsmall font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <RotateCcw className="size-3" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => s.handleOpenOrders('recent')}
            className="h-8 rounded-control bg-danger text-brand-white text-xsmall font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <ArrowLeftRight className="size-3" />
            Txn
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {PAYMENT_OPTIONS.map((pm) => {
            const Icon = pm.icon
            const active = s.selectedPaymentMethod === pm.id
            return (
              <button
                key={pm.id}
                type="button"
                onClick={() => s.setPaymentMethod(pm.id)}
                className={cn(
                  'rounded-control border py-2 px-1 flex flex-col items-center gap-1 text-xsmall font-semibold cursor-pointer',
                  active
                    ? 'border-brand-primary bg-primary-100/50 text-brand-primary'
                    : 'border-secondary-soft text-grey-600 hover:bg-light-400',
                )}
              >
                <Icon className="size-4" />
                {pm.label}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={s.handleOpenCheckout}
          className="h-11 w-full rounded-control bg-teal text-brand-white text-medium font-bold cursor-pointer hover:opacity-90"
        >
          Grand Total : {formatCurrency(s.totals.grandTotal)}
        </button>
      </div>

      {s.customerModal.isOpen && (
        <CustomerFormModal
          isOpen={s.customerModal.isOpen}
          customer={null}
          onClose={s.customerModal.close}
          onCreated={(c) => s.setCustomerId(c.id)}
        />
      )}
      {s.checkoutModal.isOpen && (
        <CheckoutModal
          isOpen={s.checkoutModal.isOpen}
          grandTotal={s.totals.grandTotal}
          customerId={s.customerId}
          defaultMethod={s.selectedPaymentMethod}
          onClose={s.checkoutModal.close}
          onConfirm={s.handleConfirmSale}
        />
      )}
      {s.ordersModal.isOpen && (
        <OrdersModal
          isOpen={s.ordersModal.isOpen}
          initialTab={s.ordersTab}
          onClose={s.ordersModal.close}
          onSelectReceipt={s.setActiveReceipt}
        />
      )}
      <ReceiptModal
        sale={s.activeReceipt}
        onClose={() => s.setActiveReceipt(null)}
        onReprint={s.handleReprint}
      />
    </div>
  )
}

export default PosDesign5
