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
  { id: 'split', label: 'Split Bill', icon: Split },
]

// Vertical category rail + inline stepper product cards + pinned bottom action bar.
const PosDesign3 = () => {
  const s = usePosScreen()

  const getQtyInCart = (productId: string) =>
    s.cart.find((i) => i.productId === productId)?.quantity ?? 0

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-1 flex lg:flex-col gap-2 overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden pb-0.5 lg:pb-0">
          <button
            type="button"
            onClick={() => s.setSelectedCategory('all')}
            className={cn(
              'shrink-0 rounded-card border p-2.5 flex flex-col items-center gap-1 cursor-pointer bg-brand-white min-w-20',
              s.selectedCategory === 'all'
                ? 'border-brand-primary bg-primary-100/40 text-brand-primary'
                : 'border-secondary-soft text-grey-600',
            )}
          >
            <LayoutGrid className="size-5" />
            <span className="text-xsmall font-semibold">All</span>
          </button>
          {s.visibleCategories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => s.setSelectedCategory(cat.name)}
              className={cn(
                'shrink-0 rounded-card border p-2.5 flex flex-col items-center gap-1 cursor-pointer bg-brand-white min-w-20',
                s.selectedCategory === cat.name
                  ? 'border-brand-primary bg-primary-100/40 text-brand-primary'
                  : 'border-secondary-soft text-grey-600',
              )}
            >
              {cat.image ? (
                <Image
                  src={cat.image}
                  alt={cat.name}
                  containerClassName="size-8 bg-transparent"
                  className="size-full object-contain"
                />
              ) : (
                <Package className="size-5" />
              )}
              <span className="text-xsmall font-semibold truncate max-w-18">
                {cat.name}
              </span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-7 flex flex-col gap-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="heading-6 text-grey-900">Quick Counter POS</h2>
              <p className="text-small text-grey-500">
                Tap + / - directly on any product card
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="size-4 text-grey-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={s.productSearch}
                onChange={(e) => s.setProductSearch(e.target.value)}
                placeholder="Search Product"
                className="h-9 w-full rounded-control border border-secondary-soft bg-brand-white pl-9 pr-3 text-medium focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
            {s.filteredProducts.map((product) => {
              const qty = getQtyInCart(product.id)
              return (
                <div
                  key={product.id}
                  className={cn(
                    'rounded-card border bg-brand-white p-3 flex flex-col gap-2',
                    qty > 0 ? 'border-brand-primary' : 'border-secondary-soft',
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
                  <p className="text-xsmall text-grey-500 truncate">
                    {product.category}
                  </p>
                  <p className="text-medium font-semibold text-grey-900 truncate">
                    {product.name}
                  </p>
                  <div className="flex items-center justify-between gap-1 mt-auto pt-1">
                    <span className="text-small font-bold text-grey-900">
                      {formatCurrency(product.price)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={qty === 0}
                        onClick={() => s.updateItemQty(product.id, qty - 1)}
                        className="size-6 rounded-full border border-secondary-soft flex items-center justify-center text-grey-700 disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="size-3" />
                      </button>
                      <span className="text-small font-semibold w-5 text-center">
                        {qty}
                      </span>
                      <button
                        type="button"
                        disabled={product.qty <= 0}
                        onClick={() => s.addToCart(product)}
                        className="size-6 rounded-full bg-light-500 border border-secondary-soft flex items-center justify-center text-grey-800 hover:bg-brand-primary hover:text-brand-white cursor-pointer disabled:opacity-40"
                      >
                        <Plus className="size-3" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-card border border-secondary-soft bg-brand-white p-4 flex flex-col gap-4 lg:sticky lg:top-20">
          <div className="flex items-center justify-between border-b border-secondary-soft pb-3">
            <h2 className="heading-6 text-grey-900">Order List</h2>
            <span className="rounded-control bg-brand-secondary text-brand-white px-2 py-0.5 text-xsmall font-semibold">
              #ORD{String(s.sales.length + 1).padStart(3, '0')}
            </span>
          </div>

          <div className="flex items-end gap-2">
            <div className="flex-1 min-w-0">
              <CreatableSelect
                label="Customer Information"
                allowCreate={false}
                options={s.customerOptions}
                value={s.customerId}
                onChange={s.setCustomerId}
              />
            </div>
            <button
              type="button"
              onClick={s.customerModal.open}
              className="size-10 rounded-control bg-teal text-brand-white flex items-center justify-center cursor-pointer shrink-0"
            >
              <UserPlus className="size-4" />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-medium font-semibold text-grey-900">
                Order Details
              </span>
              <span className="text-xsmall text-grey-500 bg-light-400 rounded-control px-2 py-0.5">
                Items : {s.cart.length}
              </span>
            </div>
            {s.cart.length === 0 ? (
              <div className="py-8 flex flex-col items-center justify-center text-center">
                <Image
                  src="/images/pos/empty-cart.png"
                  alt="No products selected"
                  containerClassName="w-36 h-28 mb-2 bg-transparent"
                  className="size-full object-contain mix-blend-multiply"
                />
                <p className="text-medium font-medium text-grey-600">
                  No Products Selected
                </p>
              </div>
            ) : (
              <div className="max-h-48 overflow-y-auto divide-y divide-secondary-soft">
                {s.cart.map((item) => (
                  <div
                    key={item.productId}
                    className="py-2 flex items-center justify-between gap-2 text-small"
                  >
                    <span className="truncate font-medium text-grey-900">
                      {item.quantity}x {item.name}
                    </span>
                    <span className="font-semibold text-grey-900 shrink-0">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-control bg-light-400 p-3 space-y-1.5 text-small">
            <div className="flex justify-between">
              <span className="text-grey-600">Sub Total</span>
              <span>{formatCurrency(s.totals.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-grey-600">Tax</span>
              <span>{formatCurrency(s.totals.taxAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-grey-600">Discount</span>
              <span className="text-danger">
                -{formatCurrency(s.totals.discountAmount)}
              </span>
            </div>
            <div className="flex justify-between font-bold text-medium text-grey-900 pt-1.5 border-t border-secondary-soft">
              <span>Total Payable</span>
              <span>{formatCurrency(s.totals.grandTotal)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {PAYMENT_OPTIONS.map((pm) => {
              const Icon = pm.icon
              const active = s.selectedPaymentMethod === pm.id
              return (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => s.setPaymentMethod(pm.id)}
                  className={cn(
                    'h-9 rounded-control border px-2.5 text-small font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer',
                    active
                      ? 'border-brand-primary bg-primary-100/50 text-brand-primary'
                      : 'border-secondary-soft text-grey-700 hover:bg-light-400',
                  )}
                >
                  <Icon className="size-3.5" />
                  {pm.label}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={s.handleOpenCheckout}
            className="h-10 w-full rounded-control bg-brand-secondary text-brand-white text-medium font-semibold cursor-pointer hover:opacity-90"
          >
            Place Order · {formatCurrency(s.totals.grandTotal)}
          </button>
        </div>
      </div>

      <div className="rounded-card border border-secondary-soft bg-brand-white p-3 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={s.handleHold}
          className="h-9 px-4 rounded-control bg-brand-primary text-brand-white text-small font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <PauseCircle className="size-3.5" />
          Hold
        </button>
        <button
          type="button"
          onClick={s.handleVoid}
          className="h-9 px-4 rounded-control bg-info text-brand-white text-small font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Trash2 className="size-3.5" />
          Void
        </button>
        <button
          type="button"
          onClick={s.handleOpenCheckout}
          className="h-9 px-4 rounded-control bg-teal text-brand-white text-small font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Banknote className="size-3.5" />
          Payment
        </button>
        <button
          type="button"
          onClick={() => s.handleOpenOrders('held')}
          className="h-9 px-4 rounded-control bg-brand-secondary text-brand-white text-small font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ShoppingCart className="size-3.5" />
          View Orders
        </button>
        <button
          type="button"
          onClick={() => {
            s.resetRegister()
            toast.success('Register reset')
          }}
          className="h-9 px-4 rounded-control bg-grey-700 text-brand-white text-small font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="size-3.5" />
          Reset
        </button>
        <button
          type="button"
          onClick={() => s.handleOpenOrders('recent')}
          className="h-9 px-4 rounded-control bg-danger text-brand-white text-small font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeftRight className="size-3.5" />
          Transaction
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

export default PosDesign3
