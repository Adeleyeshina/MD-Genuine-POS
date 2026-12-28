import {
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  DollarSign,
  FileText,
  Gift,
  Hash,
  Info,
  PieChart as PieChartIcon,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/modules/auth'
import { useBusinessStore } from '@/modules/settings'
import {
  DATE_RANGE_OPTIONS,
  FINANCIAL_KPIS,
  getBranchFactor,
  scaleCurrencyText,
  scaleNumber,
  SUMMARY_KPIS,
} from '../constants/dashboardData'
import type { FinancialKpi, SummaryKpi } from '../types/dashboard'

const SUMMARY_ICONS: Record<SummaryKpi['iconName'], typeof FileText> = {
  sales: FileText,
  salesReturn: RotateCcw,
  purchase: Gift,
  purchaseReturn: ShieldCheck,
}

const FINANCIAL_ICONS: Record<FinancialKpi['iconName'], typeof TrendingUp> = {
  profit: TrendingUp,
  invoice: PieChartIcon,
  expenses: DollarSign,
  returns: Hash,
}

const DashboardKpiSection = () => {
  const user = useAuthStore((s) => s.user)
  const activeBranchId = useBusinessStore((s) => s.activeBranchId)
  const branches = useBusinessStore((s) => s.branches)
  const [selectedRange, setSelectedRange] = useState(DATE_RANGE_OPTIONS[0])
  const [showAlert, setShowAlert] = useState(true)

  const factor = getBranchFactor(activeBranchId)
  const activeBranchName =
    activeBranchId === 'all'
      ? 'All Branches'
      : (branches.find((b) => b.id === activeBranchId)?.name ?? 'Branch')

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="heading-4 text-grey-900">
            Welcome, {user?.name?.split(' ')[0] ?? 'Admin'}
          </h1>
          <p className="text-large text-grey-600">
            You have{' '}
            <span className="font-semibold text-brand-primary">
              {scaleNumber(200, factor)}+
            </span>{' '}
            Orders, Today ({activeBranchName})
          </p>
        </div>

        <div className="flex items-center gap-2 h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3">
          <Calendar className="size-4 text-grey-500 shrink-0" />
          <select
            aria-label="Dashboard date range"
            value={selectedRange}
            onChange={(e) => setSelectedRange(e.target.value)}
            className="bg-transparent text-medium text-grey-700 outline-none cursor-pointer"
          >
            {DATE_RANGE_OPTIONS.map((range) => (
              <option key={range} value={range}>
                {range}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showAlert && (
        <div className="flex items-center justify-between gap-3 rounded-control border border-brand-primary/30 bg-primary-100 px-3.5 py-2.5">
          <div className="flex items-center gap-2 text-medium text-grey-700 min-w-0">
            <Info className="size-4 text-brand-primary shrink-0" />
            <p className="truncate">
              Your Product{' '}
              <span className="font-semibold text-brand-primary">
                Apple Iphone 15 is running Low
              </span>
              , already below 5 Pcs..{' '}
              <Link
                to="/inventory/low-stock"
                className="font-semibold text-brand-primary underline hover:opacity-80"
              >
                Add Stock
              </Link>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAlert(false)}
            aria-label="Dismiss low stock alert"
            className="text-grey-500 hover:text-grey-900 cursor-pointer shrink-0"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {SUMMARY_KPIS.map((kpi) => {
          const Icon = SUMMARY_ICONS[kpi.iconName]
          return (
            <div
              key={kpi.id}
              className={cn(
                'rounded-card p-4 text-brand-white flex items-center gap-3.5',
                kpi.bgClass,
              )}
            >
              <div className="size-11 rounded-control bg-brand-white flex items-center justify-center shrink-0">
                <Icon className={cn('size-5', kpi.iconColorClass)} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-medium text-brand-white/90 truncate">
                  {kpi.label}
                </p>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <span className="heading-5 text-brand-white">
                    {scaleCurrencyText(kpi.amount, factor)}
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-0.5 rounded-control px-1.5 py-0.5 text-xsmall font-semibold bg-brand-white',
                      kpi.trend === 'up' ? 'text-success' : 'text-danger',
                    )}
                  >
                    {kpi.trend === 'up' ? (
                      <ArrowUpRight className="size-3" />
                    ) : (
                      <ArrowDownRight className="size-3" />
                    )}
                    {kpi.change}
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {FINANCIAL_KPIS.map((kpi) => {
          const Icon = FINANCIAL_ICONS[kpi.iconName]
          return (
            <div
              key={kpi.id}
              className="rounded-card border border-secondary-soft bg-brand-white p-4 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="heading-5 text-grey-900">
                    {scaleCurrencyText(kpi.amount, factor)}
                  </p>
                  <p className="text-medium text-grey-600 mt-1">{kpi.label}</p>
                </div>
                <div
                  className={cn(
                    'size-10 rounded-control flex items-center justify-center shrink-0',
                    kpi.iconBgClass,
                  )}
                >
                  <Icon className={cn('size-4.5', kpi.iconColorClass)} />
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-secondary-soft flex items-center justify-between text-small">
                <span className="text-grey-600">
                  <span
                    className={cn(
                      'font-semibold',
                      kpi.trend === 'up' ? 'text-success' : 'text-danger',
                    )}
                  >
                    {kpi.change}
                  </span>{' '}
                  vs Last Month
                </span>
                <Link
                  to={kpi.to}
                  className="text-grey-700 font-medium underline hover:text-brand-primary transition-colors"
                >
                  View All
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default DashboardKpiSection
