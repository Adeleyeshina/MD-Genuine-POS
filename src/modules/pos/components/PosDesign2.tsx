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

// Mirrored split layout: Order List on the left, Categories + Products on the right.
const PosDesign2 = () => {
  const s = usePosScreen()

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div className="lg:col-span-4 rounded-card border border-secondary-soft bg-brand-white p-4 flex flex-col gap-4 lg:sticky lg:top-20 order-2 lg:order-1">
        <div className="flex items-start justify-between border-b border-secondary-soft pb-3">
          <div>
            <h2 className="heading-6 text-grey-900">Order List</h2>
            <p className="text-small text-grey-500">
              Transaction id : #{String(s.sales.length + 1).padStart(5, '0')}
            </p>
          </div>
          <button
            type="button"
            onClick={s.handleVoid}
            title="Clear order"
            className="size-8 rounded-control text-danger hover:bg-danger-soft flex items-center justify-center cursor-pointer"
          >
            <Trash2 className="size-4" />
          </button>
        </div>

        <div className="flex items-end gap-2">
          <div className="flex-1 min-w-0">
            <CreatableSelect
              label="Customer Information"
              allowCreate={false}
              placeholder="Select customer..."
              options={s.customerOptions}
              value={s.customerId}
              onChange={s.setCustomerId}
            />
          </div>
          <button
            type="button"
            onClick={s.customerModal.open}
            title="Add new customer"
            className="size-10 rounded-control bg-brand-primary text-brand-white hover:opacity-90 flex items-center justify-center cursor-pointer shrink-0"
          >
            <UserPlus className="size-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-medium font-semibold text-grey-900 flex items-center gap-1.5">
              Product Added
              <span className="size-5 rounded-full bg-brand-primary text-brand-white text-xsmall flex items-center justify-center">
                {s.cart.length}
              </span>
            </span>
            {s.cart.length > 0 && (
              <button
                type="button"
                onClick={s.handleVoid}
                className="text-small text-danger hover:underline inline-flex items-center gap-0.5 cursor-pointer"
              >
                <X className="size-3" />
                Clear all
              </button>
            )}
          </div>

          {s.cart.length === 0 ? (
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
              {s.cart.map((item) => (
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
                            s.setItemUnitPrice(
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
                      onClick={() => s.removeFromCart(item.productId)}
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
                          s.updateItemQty(item.productId, item.quantity - 1)
                        }
                        className="size-6 rounded-control border border-secondary-soft flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="size-3" />
                      </button>
                      <span className="text-medium font-semibold w-6 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          s.updateItemQty(item.productId, item.quantity + 1)
                        }
                        className="size-6 rounded-control border border-secondary-soft flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="size-3" />
                      </button>
                    </div>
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
          <select
            aria-label="Order tax"
            value={s.taxEnabled ? 'vat' : 'none'}
            onChange={(e) => s.setTaxEnabled(e.target.value === 'vat')}
            className="h-8.5 rounded-control border border-secondary-soft bg-brand-white px-2 text-small text-grey-800"
          >
            <option value="none">No Tax</option>
            <option value="vat">VAT ({s.business.vatRate}%)</option>
          </select>
          <input
            aria-label="Shipping"
            type="number"
            min="0"
            value={s.shippingAmount}
            onChange={(e) => s.setShippingAmount(Number(e.target.value) || 0)}
            placeholder="Ship"
            className="h-8.5 rounded-control border border-secondary-soft bg-brand-white px-2 text-small text-grey-800 w-full"
          />
          <input
            aria-label="Discount percent"
            type="number"
            min="0"
            value={s.discountValue}
            onChange={(e) =>
              s.setDiscount(s.discountType, Number(e.target.value) || 0)
            }
            placeholder="Disc %"
            className="h-8.5 rounded-control border border-secondary-soft bg-brand-white px-2 text-small text-grey-800 w-full"
          />
        </div>

        <div className="grid grid-cols-4 gap-2">
          {PAYMENT_METHODS.map((pm) => {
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
                    : 'border-secondary-soft bg-brand-white text-grey-600 hover:bg-light-400',
                )}
              >
                <Icon className="size-4" />
                {pm.label}
              </button>
            )
          })}
        </div>

        <div className="rounded-control bg-brand-secondary text-brand-white py-3 px-4 text-center heading-6">
          Grand Total : {formatCurrency(s.totals.grandTotal)}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={s.handleHold}
            className="h-10 rounded-control bg-info text-brand-white text-medium font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <PauseCircle className="size-3.5" />
            Hold
          </button>
          <button
            type="button"
            onClick={s.handleVoid}
            className="h-10 rounded-control bg-danger text-brand-white text-medium font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Trash2 className="size-3.5" />
            Void
          </button>
          <button
            type="button"
            onClick={s.handleOpenCheckout}
            className="h-10 rounded-control bg-success text-brand-white text-medium font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Banknote className="size-3.5" />
            Payment
          </button>
        </div>
      </div>

      <div className="lg:col-span-8 flex flex-col gap-4 min-w-0 order-1 lg:order-2">
        <div className="flex flex-wrap items-center gap-2 rounded-card border border-secondary-soft bg-brand-white p-3">
          <button
            type="button"
            onClick={() => s.handleOpenOrders('held')}
            className="h-9 rounded-control bg-teal text-brand-white px-3.5 text-medium font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ShoppingCart className="size-3.5" />
            View Orders ({s.heldOrders.length})
          </button>
          <button
            type="button"
            onClick={() => {
              s.resetRegister()
              toast.success('Register reset')
            }}
            className="h-9 rounded-control bg-brand-secondary text-brand-white px-3.5 text-medium font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => s.handleOpenOrders('recent')}
            className="h-9 rounded-control bg-info text-brand-white px-3.5 text-medium font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeftRight className="size-3.5" />
            Transaction ({s.sales.length})
          </button>
        </div>

        <div className="flex gap-2.5 overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden pb-0.5">
          <button
            type="button"
            onClick={() => s.setSelectedCategory('all')}
            className={cn(
              'shrink-0 min-w-28 rounded-card border p-3 text-center cursor-pointer bg-brand-white',
              s.selectedCategory === 'all'
                ? 'border-brand-primary bg-primary-100/40'
                : 'border-secondary-soft hover:border-brand-primary/50',
            )}
          >
            <div className="size-9 mx-auto mb-1 rounded-control bg-primary-100 text-brand-primary flex items-center justify-center">
              <LayoutGrid className="size-4.5" />
            </div>
            <p className="text-small font-semibold text-grey-900 whitespace-nowrap">
              All Categories
            </p>
            <p className="text-xsmall text-grey-500">
              {s.activeProducts.length} Items
            </p>
          </button>
          {s.visibleCategories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => s.setSelectedCategory(cat.name)}
              className={cn(
                'shrink-0 min-w-28 rounded-card border p-3 text-center cursor-pointer bg-brand-white',
                s.selectedCategory === cat.name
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

        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="heading-6 text-grey-900">Products</h2>
          <div className="relative w-full sm:w-64">
            <Search className="size-4 text-grey-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={s.productSearch}
              onChange={(e) => s.setProductSearch(e.target.value)}
              placeholder="Search Product"
              className="h-9 w-full rounded-control border border-secondary-soft bg-brand-white pl-9 pr-3 text-medium text-grey-900 focus:outline-none focus:border-brand-primary"
            />
          </div>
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
              className="rounded-card border border-secondary-soft bg-brand-white p-3 text-left flex flex-col gap-2 hover:border-brand-primary cursor-pointer disabled:opacity-50"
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
              <div className="flex items-center justify-between mt-auto pt-1">
                <span className="text-xsmall font-semibold text-danger">
                  {product.qty} {product.unit}
                </span>
                <span className="text-medium font-bold text-teal">
                  {formatCurrency(product.price)}
                </span>
              </div>
            </button>
          ))}
        </div>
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

export default PosDesign2
