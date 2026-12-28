import {
  ArrowUpRight,
  Info,
  ShoppingBag,
  ShoppingCart,
  UserCheck,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { useBusinessStore } from '@/modules/settings'
import {
  getBranchFactor,
  SALES_PURCHASE_BY_PERIOD,
  scaleNumber,
} from '../constants/dashboardData'
import type { SalesPeriod } from '../types/dashboard'

const PERIODS: Array<SalesPeriod> = ['1D', '1W', '1M', '3M', '6M', '1Y']

const CUSTOMER_OVERVIEW_DATA = [
  { name: 'First Time', value: 5500, color: '#fe9f43' },
  { name: 'Return', value: 3500, color: '#0e9384' },
]

const SalesPurchaseSection = () => {
  const activeBranchId = useBusinessStore((s) => s.activeBranchId)
  const [period, setPeriod] = useState<SalesPeriod>('1Y')
  const [customerRange, setCustomerRange] = useState('Today')
  const factor = getBranchFactor(activeBranchId)
  const chartData = SALES_PURCHASE_BY_PERIOD[period].map((pt) => ({
    ...pt,
    sales: scaleNumber(pt.sales, factor),
    purchase: scaleNumber(pt.purchase, factor),
  }))

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
      <div className="xl:col-span-2 rounded-card border border-secondary-soft bg-brand-white p-5 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-secondary-soft">
          <div className="flex items-center gap-2">
            <span className="size-8 rounded-control bg-primary-100 flex items-center justify-center">
              <ShoppingCart className="size-4 text-brand-primary" />
            </span>
            <h2 className="heading-6 text-grey-900">Sales &amp; Purchase</h2>
          </div>

          <div className="flex items-center rounded-control border border-secondary-soft overflow-hidden">
            {PERIODS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setPeriod(item)}
                className={cn(
                  'px-2.5 py-1 text-small font-semibold transition-colors cursor-pointer',
                  period === item
                    ? 'bg-brand-primary text-brand-white'
                    : 'bg-brand-white text-grey-600 hover:bg-light-300',
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 my-4">
          <div className="rounded-control border border-secondary-soft px-3 py-2">
            <p className="flex items-center gap-1.5 text-small text-grey-600">
              <span className="size-2 rounded-full bg-primary-400" />
              Total Purchase
            </p>
            <p className="heading-5 text-grey-900 mt-0.5">
              {scaleNumber(49, factor)}K
            </p>
          </div>
          <div className="rounded-control border border-secondary-soft px-3 py-2">
            <p className="flex items-center gap-1.5 text-small text-grey-600">
              <span className="size-2 rounded-full bg-brand-primary" />
              Total Sales
            </p>
            <p className="heading-5 text-grey-900 mt-0.5">
              {scaleNumber(38, factor)}K
            </p>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barSize={22}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e5e7eb"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#646b72', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#646b72', fontSize: 12 }}
                tickFormatter={(v: number) => `${Math.round(v / 1000)}K`}
              />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value))}
              />
              <Bar
                dataKey="sales"
                name="Total Sales"
                stackId="a"
                fill="#fe9f43"
                radius={[0, 0, 4, 4]}
              />
              <Bar
                dataKey="purchase"
                name="Total Purchase"
                stackId="a"
                fill="#ffe3cb"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-card border border-secondary-soft bg-brand-white p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 pb-4 border-b border-secondary-soft">
            <span className="size-8 rounded-control bg-info/10 flex items-center justify-center">
              <Info className="size-4 text-info" />
            </span>
            <h2 className="heading-6 text-grey-900">Overall Information</h2>
          </div>

          <div className="grid grid-cols-3 gap-2.5 my-4">
            <div className="rounded-control border border-secondary-soft bg-light-400 p-3 text-center">
              <UserCheck className="size-4 text-info mx-auto mb-1" />
              <p className="text-small text-grey-600">Suppliers</p>
              <p className="text-large font-bold text-grey-900 mt-0.5">
                {scaleNumber(6987, factor)}
              </p>
            </div>
            <div className="rounded-control border border-secondary-soft bg-light-400 p-3 text-center">
              <Users className="size-4 text-brand-primary mx-auto mb-1" />
              <p className="text-small text-grey-600">Customer</p>
              <p className="text-large font-bold text-grey-900 mt-0.5">
                {scaleNumber(4896, factor)}
              </p>
            </div>
            <div className="rounded-control border border-secondary-soft bg-light-400 p-3 text-center">
              <ShoppingBag className="size-4 text-teal mx-auto mb-1" />
              <p className="text-small text-grey-600">Orders</p>
              <p className="text-large font-bold text-grey-900 mt-0.5">
                {scaleNumber(487, factor)}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-secondary-soft">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-large font-semibold text-grey-900">
              Customers Overview
            </h3>
            <select
              aria-label="Customer overview period"
              value={customerRange}
              onChange={(e) => setCustomerRange(e.target.value)}
              className="h-8 rounded-control border border-secondary-soft bg-brand-white px-2 text-small text-grey-700 outline-none cursor-pointer"
            >
              <option value="Today">Today</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="size-32 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={CUSTOMER_OVERVIEW_DATA}
                    dataKey="value"
                    innerRadius={36}
                    outerRadius={54}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {CUSTOMER_OVERVIEW_DATA.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => Number(value).toLocaleString()}
                    contentStyle={{
                      borderRadius: '5px',
                      border: '1px solid #e6eaed',
                      fontSize: '12px',
                      padding: '4px 10px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-3 flex-1">
              <div>
                <p className="heading-5 text-grey-900">5.5K</p>
                <p className="text-small text-brand-primary font-medium">
                  First Time
                </p>
                <span className="inline-flex items-center gap-0.5 mt-1 rounded-control bg-success px-1.5 py-0.5 text-xsmall font-semibold text-brand-white">
                  <ArrowUpRight className="size-3" />
                  25%
                </span>
              </div>
              <div>
                <p className="heading-5 text-grey-900">3.5K</p>
                <p className="text-small text-teal font-medium">Return</p>
                <span className="inline-flex items-center gap-0.5 mt-1 rounded-control bg-success px-1.5 py-0.5 text-xsmall font-semibold text-brand-white">
                  <ArrowUpRight className="size-3" />
                  21%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SalesPurchaseSection
