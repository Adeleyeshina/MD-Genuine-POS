import { ArrowUpRight, Calendar, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import RefreshButton from '@/components/shared/RefreshButton'
import Button from '@/components/ui/Button'
import Image from '@/components/ui/Image'
import { useAuthStore } from '@/modules/auth'
import { useBusinessStore } from '@/modules/settings'
import { useUiStore } from '@/stores/uiStore'
import {
  DATE_RANGE_OPTIONS,
  getBranchFactor,
  scaleCurrencyText,
  scaleNumber,
} from '../constants/dashboardData'

const SalesDashboardHeader = () => {
  const user = useAuthStore((s) => s.user)
  const activeBranchId = useBusinessStore((s) => s.activeBranchId)
  const isHeaderCollapsed = useUiStore((s) => s.isHeaderCollapsed)
  const toggleHeaderCollapse = useUiStore((s) => s.toggleHeaderCollapse)
  const [selectedRange, setSelectedRange] = useState(DATE_RANGE_OPTIONS[0])
  const factor = getBranchFactor(activeBranchId)

  const displayName = user?.name?.replace(/\s*\(.*\)$/, '') ?? 'Admin'

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-card border border-secondary-soft bg-brand-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xlarge font-medium text-grey-700">
          <span className="font-bold text-grey-900">Hi {displayName},</span>{' '}
          here&apos;s what&apos;s happening with your store today.
        </p>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-2 h-9 flex-1 sm:flex-initial min-w-0 rounded-control border border-secondary-soft bg-brand-white px-3">
            <Calendar className="size-4 text-grey-500 shrink-0" />
            <select
              aria-label="Sales dashboard date range"
              value={selectedRange}
              onChange={(e) => setSelectedRange(e.target.value)}
              className="w-full min-w-0 bg-transparent text-medium text-grey-700 outline-none cursor-pointer truncate"
            >
              {DATE_RANGE_OPTIONS.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </select>
          </div>

          <RefreshButton
            onClick={() => toast.success('Sales dashboard refreshed')}
            ariaLabel="Refresh sales dashboard"
            className="size-9 shrink-0"
          />

          <Button
            variant="outline"
            onClick={toggleHeaderCollapse}
            aria-label={isHeaderCollapsed ? 'Expand header' : 'Collapse header'}
            title={isHeaderCollapsed ? 'Expand header' : 'Collapse header'}
            className="size-9 p-0 shrink-0"
          >
            {isHeaderCollapsed ? (
              <ChevronDown className="size-4" />
            ) : (
              <ChevronUp className="size-4" />
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        <div className="lg:col-span-2 rounded-card border border-secondary-soft bg-brand-white p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-large font-medium text-brand-primary">
              Weekly Earning
            </p>
            <p className="heading-3 text-grey-900 mt-1">
              {scaleCurrencyText('₦95,000.45', factor)}
            </p>
            <p className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-small sm:text-medium text-grey-600 mt-2">
              <span className="inline-flex items-center gap-0.5 font-semibold text-success whitespace-nowrap shrink-0">
                <ArrowUpRight className="size-3.5" />
                48%
              </span>
              <span>increase compare to last week</span>
            </p>
          </div>

          <Image
            src="/images/dashboard/weekly-earning.png"
            alt="Weekly Earning"
            containerClassName="size-16 sm:size-20 shrink-0"
            className="size-full object-contain"
          />
        </div>

        <div className="rounded-card bg-sales-accent p-5 text-brand-white relative flex flex-col justify-between">
          <RefreshButton
            variant="ghost"
            onClick={() => toast.success('Total sales refreshed')}
            ariaLabel="Refresh total sales"
            className="absolute top-4 right-4 text-brand-white/80 hover:text-brand-white"
          />

          <Image
            src="/images/dashboard/total-sales-icon.svg"
            alt="Total Sales"
            containerClassName="size-11.25 mb-3"
            className="size-full object-contain"
          />
          <div>
            <p className="heading-3 text-brand-white">
              {scaleNumber(10000, factor).toLocaleString()}+
            </p>
            <p className="text-large text-brand-white/90 mt-1">
              No of Total Sales
            </p>
          </div>
        </div>

        <div className="rounded-card bg-brand-secondary p-5 text-brand-white relative flex flex-col justify-between">
          <RefreshButton
            variant="ghost"
            onClick={() => toast.success('Purchased goods refreshed')}
            ariaLabel="Refresh purchased goods"
            className="absolute top-4 right-4 text-brand-white/80 hover:text-brand-white"
          />

          <Image
            src="/images/dashboard/purchased-goods-icon.svg"
            alt="Purchased Goods"
            containerClassName="size-11.25 mb-3"
            className="size-full object-contain"
          />
          <div>
            <p className="heading-3 text-brand-white">
              {scaleNumber(800, factor).toLocaleString()}+
            </p>
            <p className="text-large text-brand-white/90 mt-1">
              No of Purchased Goods
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SalesDashboardHeader
