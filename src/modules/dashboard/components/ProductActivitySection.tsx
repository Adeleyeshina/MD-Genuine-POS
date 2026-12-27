import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Box,
  Package,
  ShoppingCart,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from '@/components/ui/Badge'
import Image from '@/components/ui/Image'
import { formatCurrency } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { useProductStore } from '@/modules/products'
import { RECENT_SALES, TOP_SELLING_PRODUCTS } from '../constants/dashboardData'
import type { TransactionStatus } from '../types/dashboard'

const STATUS_BADGE_VARIANT: Record<
  TransactionStatus,
  'success' | 'danger' | 'warning' | 'primary' | 'info'
> = {
  Completed: 'success',
  Cancelled: 'danger',
  Onhold: 'info',
  Processing: 'primary',
  Draft: 'warning',
}

const ProductActivitySection = () => {
  const products = useProductStore((s) => s.products)
  const [topPeriod, setTopPeriod] = useState('Today')
  const [salesPeriod, setSalesPeriod] = useState('Today')

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.qty <= p.qtyAlert).slice(0, 5),
    [products],
  )

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div className="rounded-card border border-secondary-soft bg-brand-white p-5">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-secondary-soft">
          <div className="flex items-center gap-2">
            <span className="size-8 rounded-control bg-pink/10 flex items-center justify-center">
              <Box className="size-4 text-pink" />
            </span>
            <h2 className="heading-6 text-grey-900">Top Selling Products</h2>
          </div>

          <select
            aria-label="Top selling period"
            value={topPeriod}
            onChange={(e) => setTopPeriod(e.target.value)}
            className="h-8 rounded-control border border-secondary-soft bg-brand-white px-2 text-small text-grey-700 outline-none cursor-pointer"
          >
            <option value="Today">Today</option>
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
          </select>
        </div>

        <div className="divide-y divide-secondary-soft mt-1">
          {TOP_SELLING_PRODUCTS.map((item) => (
            <div
              key={item.id}
              className="py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="size-10 rounded-control bg-light-500 border border-secondary-soft flex items-center justify-center shrink-0">
                  <Package className="size-4 text-grey-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-large font-semibold text-grey-900 truncate">
                    {item.name}
                  </p>
                  <p className="text-small text-grey-600">
                    {formatCurrency(item.price)} &bull; {item.salesCount}+ Sales
                  </p>
                </div>
              </div>

              <span
                className={cn(
                  'inline-flex items-center gap-0.5 rounded-control border px-1.5 py-0.5 text-xsmall font-semibold shrink-0',
                  item.trend === 'up'
                    ? 'border-success/30 text-success bg-success/5'
                    : 'border-danger/30 text-danger bg-danger/5',
                )}
              >
                {item.trend === 'up' ? (
                  <ArrowUpRight className="size-3" />
                ) : (
                  <ArrowDownRight className="size-3" />
                )}
                {item.change}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-card border border-secondary-soft bg-brand-white p-5">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-secondary-soft">
          <div className="flex items-center gap-2">
            <span className="size-8 rounded-control bg-orange/10 flex items-center justify-center">
              <AlertTriangle className="size-4 text-orange" />
            </span>
            <h2 className="heading-6 text-grey-900">Low Stock Products</h2>
          </div>

          <Link
            to="/inventory/low-stock"
            className="text-small font-medium text-grey-700 underline hover:text-brand-primary transition-colors"
          >
            View All
          </Link>
        </div>

        <div className="divide-y divide-secondary-soft mt-1">
          {lowStockProducts.map((item) => (
            <div
              key={item.id}
              className="py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="size-10 rounded-control bg-light-500 border border-secondary-soft flex items-center justify-center shrink-0 overflow-hidden">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      containerClassName="size-full"
                      className="size-full object-cover"
                    />
                  ) : (
                    <Package className="size-4 text-grey-500" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-large font-semibold text-grey-900 truncate">
                    {item.name}
                  </p>
                  <p className="text-small text-grey-600">ID : #{item.sku}</p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="text-xsmall text-grey-600">Instock</p>
                <p className="text-large font-bold text-orange">
                  {String(item.qty).padStart(2, '0')}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-card border border-secondary-soft bg-brand-white p-5">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-secondary-soft">
          <div className="flex items-center gap-2">
            <span className="size-8 rounded-control bg-info/10 flex items-center justify-center">
              <ShoppingCart className="size-4 text-info" />
            </span>
            <h2 className="heading-6 text-grey-900">Recent Sales</h2>
          </div>

          <select
            aria-label="Recent sales period"
            value={salesPeriod}
            onChange={(e) => setSalesPeriod(e.target.value)}
            className="h-8 rounded-control border border-secondary-soft bg-brand-white px-2 text-small text-grey-700 outline-none cursor-pointer"
          >
            <option value="Today">Today</option>
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
          </select>
        </div>

        <div className="divide-y divide-secondary-soft mt-1">
          {RECENT_SALES.map((sale) => (
            <div
              key={sale.id}
              className="py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="size-10 rounded-control bg-light-500 border border-secondary-soft flex items-center justify-center shrink-0">
                  <Package className="size-4 text-grey-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-large font-semibold text-grey-900 truncate">
                    {sale.name}
                  </p>
                  <p className="text-small text-grey-600">
                    {sale.category} &bull; {formatCurrency(sale.price)}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="text-xsmall text-grey-500 mb-1">{sale.date}</p>
                <Badge variant={STATUS_BADGE_VARIANT[sale.status]}>
                  {sale.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ProductActivitySection
