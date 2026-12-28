import { ArrowUpRight, Clock, Globe, Package } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import Badge from '@/components/ui/Badge'
import { formatCurrency } from '@/lib/formatters'
import { useBusinessStore } from '@/modules/settings'
import {
  BEST_SELLERS,
  COUNTRY_SALES_DATA,
  getBranchFactor,
  SALES_ANALYTICS_DATA,
  SALES_RECENT_TRANSACTIONS,
  scaleNumber,
} from '../constants/dashboardData'
import type { SalesRecentTransaction } from '../types/dashboard'

const CURRENT_YEAR = new Date().getFullYear()
const YEAR_OPTIONS = [String(CURRENT_YEAR), String(CURRENT_YEAR - 1)]

const STATUS_VARIANT: Record<
  SalesRecentTransaction['status'],
  'success' | 'danger' | 'info'
> = {
  Success: 'success',
  Cancelled: 'danger',
  Pending: 'info',
}

const SalesDashboardBody = () => {
  const activeBranchId = useBusinessStore((s) => s.activeBranchId)
  const [year, setYear] = useState(YEAR_OPTIONS[0])
  const [countryRange, setCountryRange] = useState('This Week')
  const factor = getBranchFactor(activeBranchId)
  const analyticsData = SALES_ANALYTICS_DATA.map((pt) => ({
    ...pt,
    amount: scaleNumber(pt.amount, factor),
  }))

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="rounded-card border border-secondary-soft bg-brand-white p-5">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-secondary-soft">
            <h2 className="heading-6 text-grey-900">Best Seller</h2>
            <Link
              to="/products"
              className="rounded-control border border-secondary-soft px-2.5 py-1 text-small font-medium text-grey-700 hover:border-brand-primary hover:text-brand-primary transition-colors"
            >
              View All
            </Link>
          </div>

          <div className="divide-y divide-secondary-soft mt-1">
            {BEST_SELLERS.map((item) => (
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
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xsmall text-grey-500">Sales</p>
                  <p className="text-large font-semibold text-grey-900">
                    {item.sales}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-2 rounded-card border border-secondary-soft bg-brand-white p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-secondary-soft">
            <h2 className="heading-6 text-grey-900">Recent Transactions</h2>
            <Link
              to="/sales"
              className="rounded-control border border-secondary-soft px-2.5 py-1 text-small font-medium text-grey-700 hover:border-brand-primary hover:text-brand-primary transition-colors"
            >
              View All
            </Link>
          </div>

          <div className="overflow-x-auto mt-2 flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-500 border-b border-secondary-soft">
                  <th className="px-3 py-2.5 text-small font-semibold text-grey-900">
                    #
                  </th>
                  <th className="px-3 py-2.5 text-small font-semibold text-grey-900">
                    Order Details
                  </th>
                  <th className="px-3 py-2.5 text-small font-semibold text-grey-900">
                    Payment
                  </th>
                  <th className="px-3 py-2.5 text-small font-semibold text-grey-900">
                    Status
                  </th>
                  <th className="px-3 py-2.5 text-small font-semibold text-grey-900 text-right">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-soft">
                {SALES_RECENT_TRANSACTIONS.map((tx) => (
                  <tr
                    key={tx.id}
                    className="hover:bg-light-300 transition-colors"
                  >
                    <td className="px-3 py-3 text-medium text-grey-600">
                      {tx.index}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="size-9 rounded-control bg-light-500 border border-secondary-soft flex items-center justify-center shrink-0">
                          <Package className="size-4 text-grey-500" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-medium font-semibold text-grey-900 truncate">
                            {tx.product}
                          </p>
                          <p className="flex items-center gap-1 text-xsmall text-grey-500">
                            <Clock className="size-3" />
                            {tx.timeAgo}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <p className="text-medium font-medium text-grey-900">
                        {tx.paymentMethod}
                      </p>
                      <p className="text-xsmall text-info">{tx.reference}</p>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <Badge variant={STATUS_VARIANT[tx.status]}>
                        {tx.status}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-medium font-semibold text-grey-900 text-right whitespace-nowrap">
                      {formatCurrency(tx.amount, { decimals: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 rounded-card border border-secondary-soft bg-brand-white p-5">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-secondary-soft mb-4">
            <h2 className="heading-6 text-grey-900">Sales Analytics</h2>

            <select
              aria-label="Sales analytics year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="h-8 rounded-control border border-secondary-soft bg-brand-white px-2.5 text-small text-grey-700 outline-none cursor-pointer"
            >
              {YEAR_OPTIONS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analyticsData}>
                <defs>
                  <linearGradient
                    id="salesAnalyticsGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#fe9f43" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#fe9f43" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e5e7eb"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#646b72', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#646b72', fontSize: 12 }}
                  tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  name="Sales"
                  stroke="#fe9f43"
                  strokeWidth={2.5}
                  fill="url(#salesAnalyticsGradient)"
                  dot={{ r: 3.5, fill: '#fe9f43', strokeWidth: 0 }}
                  activeDot={{ r: 5.5, fill: '#fe9f43' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-card border border-secondary-soft bg-brand-white p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-secondary-soft">
              <div className="flex items-center gap-2">
                <Globe className="size-4 text-brand-primary" />
                <h2 className="heading-6 text-grey-900">Sales by Countries</h2>
              </div>

              <select
                aria-label="Sales by countries period"
                value={countryRange}
                onChange={(e) => setCountryRange(e.target.value)}
                className="h-8 rounded-control border border-secondary-soft bg-brand-white px-2 text-small text-grey-700 outline-none cursor-pointer"
              >
                <option value="This Week">This Week</option>
                <option value="This Month">This Month</option>
                <option value="This Year">This Year</option>
              </select>
            </div>

            <div className="flex flex-col gap-3.5 my-4">
              {COUNTRY_SALES_DATA.map((item) => (
                <div key={item.country} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-medium">
                    <span className="font-medium text-grey-800">
                      {item.country}
                    </span>
                    <span className="font-semibold text-grey-900">
                      {item.sales.toLocaleString()} Sales
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-light-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-primary transition-all"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="flex items-center gap-1 text-small text-grey-600 pt-3 border-t border-secondary-soft">
            <span className="inline-flex items-center gap-0.5 font-semibold text-success">
              <ArrowUpRight className="size-3.5" />
              48%
            </span>
            increase compare to last week
          </p>
        </div>
      </div>
    </div>
  )
}

export default SalesDashboardBody
