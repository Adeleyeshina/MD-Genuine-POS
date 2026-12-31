import {
  ArrowLeftRight,
  Banknote,
  CreditCard,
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
  { id: 'split', label: 'Split', icon: Split },
]

// Horizontal pill categories + photo cards + tabular Order Details + 2x3 action grid.
const PosDesign4 = () => {
  const s = usePosScreen()

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div className="lg:col-span-7 flex flex-col gap-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="relative flex-1 min-w-52">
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
            className="h-9.5 rounded-control bg-brand-primary text-brand-white px-4 text-small font-semibold cursor-pointer shrink-0"
          >
            View All Categories
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden pb-0.5">
          <button
            type="button"
            onClick={() => s.setSelectedCategory('all')}
            className={cn(
              'shrink-0 h-8 rounded-full px-3.5 text-small font-semibold cursor-pointer transition-colors',
              s.selectedCategory === 'all'
                ? 'bg-brand-secondary text-brand-white'
                : 'bg-brand-white border border-secondary-soft text-grey-700 hover:bg-light-400',
            )}
          >
            All Categories
          </button>
          {s.visibleCategories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => s.setSelectedCategory(cat.name)}
              className={cn(
                'shrink-0 h-8 rounded-full px-3.5 text-small font-semibold cursor-pointer transition-colors',
                s.selectedCategory === cat.name
                  ? 'bg-brand-secondary text-brand-white'
                  : 'bg-brand-white border border-secondary-soft text-grey-700 hover:bg-light-400',
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
          {s.filteredProducts.map((product) => (
            <button
              key={product.id}
              type="button"
              disabled={product.qty <= 0}
              onClick={() => {
                s.addToCart(product)
                toast.success(`Added ${product.name}`)
              }}
              className="rounded-card border border-secondary-soft bg-brand-white overflow-hidden text-center hover:border-brand-primary cursor-pointer disabled:opacity-50"
            >
              <div className="aspect-4/3 w-full bg-light-400 flex items-center justify-center overflow-hidden p-2">
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    containerClassName="size-full"
                    className="size-full object-contain"
                  />
                ) : (
                  <Package className="size-8 text-grey-400" />
                )}
              </div>
              <div className="p-2.5">
                <p className="text-medium font-semibold text-grey-900 truncate">
                  {product.name}
                </p>
                <p className="text-small text-grey-600 mt-0.5">
                  {formatCurrency(product.price)}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 rounded-card border border-secondary-soft bg-brand-white p-4 flex flex-col gap-3.5 lg:sticky lg:top-20">
        <div className="flex items-start justify-between border-b border-secondary-soft pb-2.5">
          <div>
            <h2 className="heading-6 text-grey-900">Order List</h2>
            <p className="text-small text-grey-500">
              Transaction id : #{String(s.sales.length + 1).padStart(5, '0')}
            </p>
          </div>
          <button
            type="button"
            onClick={s.handleVoid}
            className="text-danger hover:bg-danger-soft size-8 rounded-control flex items-center justify-center cursor-pointer"
          >
            <Trash2 className="size-4" />
          </button>
        </div>

        <div className="flex items-end gap-2">
          <div className="flex-1 min-w-0">
            <CreatableSelect
              allowCreate={false}
              options={s.customerOptions}
              value={s.customerId}
              onChange={s.setCustomerId}
              placeholder="Walk In Customer"
            />
          </div>
          <button
            type="button"
            onClick={s.customerModal.open}
            className="size-10 rounded-control bg-brand-primary text-brand-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <UserPlus className="size-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-medium font-semibold text-grey-900">
              Order Details
            </span>
            <span className="text-xsmall text-grey-600 bg-light-400 px-2 py-0.5 rounded-control">
              Items : {s.cart.length}
            </span>
          </div>

          <div className="border border-secondary-soft rounded-control overflow-hidden">
            <div className="grid grid-cols-12 bg-light-400 px-2.5 py-1.5 text-xsmall font-semibold text-grey-700">
              <span className="col-span-5">Product</span>
              <span className="col-span-2 text-right">Price</span>
              <span className="col-span-3 text-center">QTY</span>
              <span className="col-span-2 text-right">Total</span>
            </div>
            {s.cart.length === 0 ? (
              <div className="py-8 flex flex-col items-center justify-center text-center">
                <Image
                  src="/images/pos/empty-cart.png"
                  alt="No products selected"
                  containerClassName="w-32 h-24 mb-1.5 bg-transparent"
                  className="size-full object-contain mix-blend-multiply"
                />
                <p className="text-small font-medium text-grey-600">
                  No products added
                </p>
              </div>
            ) : (
              <div className="max-h-56 overflow-y-auto divide-y divide-secondary-soft">
                {s.cart.map((item) => (
                  <div
                    key={item.productId}
                    className="grid grid-cols-12 items-center px-2.5 py-2 text-small gap-1"
                  >
                    <div className="col-span-5 min-w-0">
                      <p className="font-medium text-grey-900 truncate">
                        {item.name}
                      </p>
                      <p className="text-xsmall text-grey-500">
                        In Stock: {item.maxQty}
                      </p>
                    </div>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      aria-label={`Unit price for ${item.name}`}
                      value={item.unitPrice === 0 ? '' : item.unitPrice}
                      onChange={(e) =>
                        s.setItemUnitPrice(
                          item.productId,
                          Number(e.target.value) || 0,
                        )
                      }
                      title={
                        item.minPrice !== undefined &&
                        item.unitPrice < item.minPrice
                          ? `Below min ${formatCurrency(item.minPrice)} (PIN required)`
                          : undefined
                      }
                      className={cn(
                        'col-span-2 h-6 w-full rounded-control border bg-brand-white px-1 text-right text-xsmall focus:outline-none',
                        item.unitPrice < (item.minPrice ?? item.retailPrice)
                          ? 'border-danger ring-1 ring-danger/40 text-danger focus:border-danger'
                          : item.unitPrice > item.retailPrice
                            ? 'border-success text-success focus:border-success'
                            : 'border-secondary-soft text-grey-800 focus:border-brand-primary',
                      )}
                    />
                    <div className="col-span-3 flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          s.updateItemQty(item.productId, item.quantity - 1)
                        }
                        className="size-5 rounded-full border border-secondary-soft flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="size-2.5" />
                      </button>
                      <span className="w-4 text-center font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          s.updateItemQty(item.productId, item.quantity + 1)
                        }
                        className="size-5 rounded-full border border-secondary-soft flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="size-2.5" />
                      </button>
                    </div>
                    <span className="col-span-2 text-right font-semibold text-grey-900">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-control bg-light-400 p-3 space-y-1 text-small">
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
            <span>Grand Total</span>
            <span>{formatCurrency(s.totals.grandTotal)}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={s.handleHold}
            className="h-9 rounded-control bg-brand-primary text-brand-white text-small font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <PauseCircle className="size-3.5" />
            Hold
          </button>
          <button
            type="button"
            onClick={s.handleVoid}
            className="h-9 rounded-control bg-info text-brand-white text-small font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Trash2 className="size-3.5" />
            Void
          </button>
          <button
            type="button"
            onClick={s.handleOpenCheckout}
            className="h-9 rounded-control bg-teal text-brand-white text-small font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Banknote className="size-3.5" />
            Payment
          </button>
          <button
            type="button"
            onClick={() => s.handleOpenOrders('held')}
            className="h-9 rounded-control bg-brand-secondary text-brand-white text-small font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <ShoppingCart className="size-3.5" />
            Orders
          </button>
          <button
            type="button"
            onClick={() => {
              s.resetRegister()
              toast.success('Register reset')
            }}
            className="h-9 rounded-control bg-grey-700 text-brand-white text-small font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => s.handleOpenOrders('recent')}
            className="h-9 rounded-control bg-danger text-brand-white text-small font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <ArrowLeftRight className="size-3.5" />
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
          Pay : {formatCurrency(s.totals.grandTotal)}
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

export default PosDesign4
