import { Grid3X3, Shapes, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { formatCurrency } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import {
  HEATMAP_DAYS,
  ORDER_HEATMAP_ROWS,
  TOP_CATEGORIES,
  TOP_CUSTOMERS,
} from '../constants/dashboardData'

const getHeatmapCellClass = (value: number): string => {
  if (value >= 250) return 'bg-brand-primary'
  if (value >= 160) return 'bg-primary-600'
  if (value >= 95) return 'bg-primary-300'
  return 'bg-primary-100'
}

const BottomAnalyticsSection = () => {
  const [categoryRange, setCategoryRange] = useState('Weekly')
  const [orderRange, setOrderRange] = useState('Weekly')

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div className="rounded-card border border-secondary-soft bg-brand-white p-5">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-secondary-soft">
          <div className="flex items-center gap-2">
            <span className="size-8 rounded-control bg-orange/10 flex items-center justify-center">
              <Users className="size-4 text-orange" />
            </span>
            <h2 className="heading-6 text-grey-900">Top Customers</h2>
          </div>

          <Link
            to="/customers"
            className="text-small font-medium text-grey-700 underline hover:text-brand-primary transition-colors"
          >
            View All
          </Link>
        </div>

        <div className="divide-y divide-secondary-soft mt-1">
          {TOP_CUSTOMERS.map((customer) => (
            <div
              key={customer.id}
              className="py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="size-10 rounded-control bg-primary-100 text-brand-primary text-large font-bold flex items-center justify-center shrink-0">
                  {customer.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="text-large font-semibold text-grey-900 truncate">
                    {customer.name}
                  </p>
                  <p className="text-small text-grey-600">
                    {customer.country} &bull; {customer.orders} Orders
                  </p>
                </div>
              </div>

              <span className="text-large font-semibold text-grey-900 shrink-0">
                {formatCurrency(customer.total)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-card border border-secondary-soft bg-brand-white p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-secondary-soft">
            <div className="flex items-center gap-2">
              <span className="size-8 rounded-control bg-pink/10 flex items-center justify-center">
                <Shapes className="size-4 text-pink" />
              </span>
              <h2 className="heading-6 text-grey-900">Top Categories</h2>
            </div>

            <select
              aria-label="Top categories period"
              value={categoryRange}
              onChange={(e) => setCategoryRange(e.target.value)}
              className="h-8 rounded-control border border-secondary-soft bg-brand-white px-2 text-small text-grey-700 outline-none cursor-pointer"
            >
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Yearly">Yearly</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 my-5">
            <div className="size-40 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={TOP_CATEGORIES}
                    dataKey="sales"
                    nameKey="name"
                    innerRadius={42}
                    outerRadius={68}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {TOP_CATEGORIES.map((cat) => (
                      <Cell key={cat.name} fill={cat.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => `${Number(value).toLocaleString()} Sales`}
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

            <div className="flex flex-col gap-3 flex-1">
              {TOP_CATEGORIES.map((cat) => (
                <div key={cat.name} className="flex items-start gap-2">
                  <span
                    className={cn(
                      'size-2.5 rounded-full mt-1.5 shrink-0',
                      cat.dotClass,
                    )}
                  />
                  <div>
                    <p className="text-small text-grey-600">{cat.name}</p>
                    <p className="text-large font-bold text-grey-900">
                      {cat.sales}{' '}
                      <span className="text-xsmall font-normal text-grey-500">
                        Sales
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-secondary-soft">
          <h3 className="text-medium font-semibold text-grey-900 mb-2">
            Category Statistics
          </h3>
          <div className="rounded-control border border-secondary-soft divide-y divide-secondary-soft">
            <div className="px-3 py-2 flex items-center justify-between text-small">
              <span className="flex items-center gap-2 text-grey-600">
                <span className="size-2 rounded-full bg-info" />
                Total Number Of Categories
              </span>
              <span className="font-bold text-grey-900">698</span>
            </div>
            <div className="px-3 py-2 flex items-center justify-between text-small">
              <span className="flex items-center gap-2 text-grey-600">
                <span className="size-2 rounded-full bg-orange" />
                Total Number Of Products
              </span>
              <span className="font-bold text-grey-900">7899</span>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-card border border-secondary-soft bg-brand-white p-5">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-secondary-soft">
          <div className="flex items-center gap-2">
            <span className="size-8 rounded-control bg-purple/10 flex items-center justify-center">
              <Grid3X3 className="size-4 text-purple" />
            </span>
            <h2 className="heading-6 text-grey-900">Order Statistics</h2>
          </div>

          <select
            aria-label="Order statistics period"
            value={orderRange}
            onChange={(e) => setOrderRange(e.target.value)}
            className="h-8 rounded-control border border-secondary-soft bg-brand-white px-2 text-small text-grey-700 outline-none cursor-pointer"
          >
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
          </select>
        </div>

        <div className="mt-4 flex flex-col gap-1.5">
          {ORDER_HEATMAP_ROWS.map((row, rowIdx) => (
            <div
              key={`${row.hour}-${rowIdx}`}
              className="grid grid-cols-8 items-center gap-1.5"
            >
              <span className="text-xsmall text-grey-500 whitespace-nowrap">
                {row.hour}
              </span>
              {row.values.map((val, colIdx) => (
                <div
                  key={`${rowIdx}-${HEATMAP_DAYS[colIdx]}`}
                  title={`${HEATMAP_DAYS[colIdx]} ${row.hour}: ${val} Orders`}
                  className={cn(
                    'h-5.5 rounded-sm transition-opacity hover:opacity-80 cursor-default',
                    getHeatmapCellClass(val),
                  )}
                />
              ))}
            </div>
          ))}

          <div className="grid grid-cols-8 items-center gap-1.5 pt-1">
            <span />
            {HEATMAP_DAYS.map((day) => (
              <span
                key={day}
                className="text-center text-xsmall text-grey-500 font-medium"
              >
                {day}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default BottomAnalyticsSection
