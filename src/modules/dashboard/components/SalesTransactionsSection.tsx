import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Receipt,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import Badge from '@/components/ui/Badge'
import { formatCurrency } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { useBusinessStore } from '@/modules/settings'
import {
  getBranchFactor,
  RECENT_TRANSACTIONS,
  SALES_STATISTICS_DATA,
  scaleCurrencyText,
  scaleNumber,
} from '../constants/dashboardData'
import type { TransactionStatus, TransactionTab } from '../types/dashboard'

const TABS: Array<TransactionTab> = [
  'Sale',
  'Purchase',
  'Quotation',
  'Expenses',
  'Invoices',
]

const STATUS_BADGE_VARIANT: Record<
  TransactionStatus,
  'success' | 'danger' | 'warning' | 'primary' | 'info'
> = {
  Completed: 'success',
  Cancelled: 'danger',
  Onhold: 'info',
  Processing: 'primary',
  Draft: 'danger',
}

const CURRENT_YEAR = new Date().getFullYear()
const YEAR_OPTIONS = [String(CURRENT_YEAR), String(CURRENT_YEAR - 1)]

const SalesTransactionsSection = () => {
  const activeBranchId = useBusinessStore((s) => s.activeBranchId)
  const [year, setYear] = useState(YEAR_OPTIONS[0])
  const [activeTab, setActiveTab] = useState<TransactionTab>('Sale')
  const factor = getBranchFactor(activeBranchId)

  const chartData = useMemo(
    () =>
      SALES_STATISTICS_DATA.map((pt) => ({
        ...pt,
        revenue: scaleNumber(pt.revenue, factor),
        expense: scaleNumber(pt.expense, factor),
      })),
    [factor],
  )

  const visibleTransactions = useMemo(
    () => RECENT_TRANSACTIONS.filter((t) => t.tab === activeTab),
    [activeTab],
  )

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
      <div className="rounded-card border border-secondary-soft bg-brand-white p-5">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-secondary-soft">
          <div className="flex items-center gap-2">
            <span className="size-8 rounded-control bg-orange/10 flex items-center justify-center">
              <AlertTriangle className="size-4 text-orange" />
            </span>
            <h2 className="heading-6 text-grey-900">Sales Statistics</h2>
          </div>

          <select
            aria-label="Sales statistics year"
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

        <div className="flex flex-wrap items-center gap-3 my-4">
          <div className="rounded-control border border-secondary-soft px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="heading-5 text-teal">
                {scaleCurrencyText('₦48,988,078', factor)}
              </span>
              <span className="inline-flex items-center gap-0.5 rounded-control bg-success px-1.5 py-0.5 text-xsmall font-semibold text-brand-white">
                <ArrowUpRight className="size-3" />
                25%
              </span>
            </div>
            <p className="text-small text-grey-600 mt-0.5">Revenue</p>
          </div>

          <div className="rounded-control border border-secondary-soft px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="heading-5 text-orange">
                {scaleCurrencyText('₦12,189', factor)}
              </span>
              <span className="inline-flex items-center gap-0.5 rounded-control bg-danger px-1.5 py-0.5 text-xsmall font-semibold text-brand-white">
                <ArrowDownRight className="size-3" />
                30%
              </span>
            </div>
            <p className="text-small text-grey-600 mt-0.5">Expense</p>
          </div>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} stackOffset="sign" barSize={10}>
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
                tickFormatter={(v: number) => `${Math.round(v / 1000)}K`}
              />
              <ReferenceLine y={0} stroke="#e5e7eb" />
              <Tooltip
                formatter={(value) => formatCurrency(Math.abs(Number(value)))}
              />
              <Bar
                dataKey="revenue"
                name="Revenue"
                stackId="stat"
                fill="#0e9384"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="expense"
                name="Expense"
                stackId="stat"
                fill="#e04f16"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-card border border-secondary-soft bg-brand-white p-5 flex flex-col">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-secondary-soft">
          <div className="flex items-center gap-2">
            <span className="size-8 rounded-control bg-brand-primary/10 flex items-center justify-center">
              <Receipt className="size-4 text-brand-primary" />
            </span>
            <h2 className="heading-6 text-grey-900">Recent Transactions</h2>
          </div>

          <Link
            to="/sales"
            className="text-small font-medium text-grey-700 underline hover:text-brand-primary transition-colors"
          >
            View All
          </Link>
        </div>

        <div className="flex items-center gap-4 border-b border-secondary-soft overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={cn(
                'py-2.5 text-medium font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer',
                activeTab === tab
                  ? 'border-brand-primary text-brand-primary'
                  : 'border-transparent text-grey-600 hover:text-grey-900',
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto mt-2 flex-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-500 border-b border-secondary-soft">
                <th className="px-3 py-2.5 text-small font-semibold text-grey-900">
                  Date
                </th>
                <th className="px-3 py-2.5 text-small font-semibold text-grey-900">
                  Customer
                </th>
                <th className="px-3 py-2.5 text-small font-semibold text-grey-900">
                  Status
                </th>
                <th className="px-3 py-2.5 text-small font-semibold text-grey-900 text-right">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-soft">
              {visibleTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-light-300 transition-colors">
                  <td className="px-3 py-3 text-medium text-grey-600 whitespace-nowrap">
                    {tx.date}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="size-8 rounded-control bg-primary-100 text-brand-primary text-small font-bold flex items-center justify-center shrink-0">
                        {tx.customer.charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="text-medium font-semibold text-grey-900 truncate">
                          {tx.customer}
                        </p>
                        <p className="text-xsmall text-brand-primary">
                          {tx.reference}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <Badge variant={STATUS_BADGE_VARIANT[tx.status]}>
                      {tx.status}
                    </Badge>
                  </td>
                  <td className="px-3 py-3 text-medium font-semibold text-grey-900 text-right whitespace-nowrap">
                    {formatCurrency(tx.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default SalesTransactionsSection
