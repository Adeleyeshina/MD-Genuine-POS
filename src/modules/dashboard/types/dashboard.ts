export type TrendDirection = 'up' | 'down'

export type SalesPeriod = '1D' | '1W' | '1M' | '3M' | '6M' | '1Y'

export type TransactionTab =
  | 'Sale'
  | 'Purchase'
  | 'Quotation'
  | 'Expenses'
  | 'Invoices'

export type TransactionStatus =
  | 'Completed'
  | 'Processing'
  | 'Cancelled'
  | 'Onhold'
  | 'Draft'

export interface SummaryKpi {
  id: string
  label: string
  amount: string
  change: string
  trend: TrendDirection
  bgClass: string
  iconColorClass: string
  iconName: 'sales' | 'salesReturn' | 'purchase' | 'purchaseReturn'
}

export interface FinancialKpi {
  id: string
  label: string
  amount: string
  change: string
  trend: TrendDirection
  to: string
  iconBgClass: string
  iconColorClass: string
  iconName: 'profit' | 'invoice' | 'expenses' | 'returns'
}

export interface SalesPurchasePoint {
  label: string
  sales: number
  purchase: number
}

export interface TopSellingItem {
  id: string
  name: string
  price: number
  salesCount: number
  change: string
  trend: TrendDirection
}

export interface RecentSaleItem {
  id: string
  name: string
  category: string
  price: number
  date: string
  status: TransactionStatus
}

export interface SalesStatisticPoint {
  month: string
  revenue: number
  expense: number
}

export interface TransactionRow {
  id: string
  date: string
  customer: string
  reference: string
  status: TransactionStatus
  total: number
  tab: TransactionTab
}

export interface TopCustomerItem {
  id: string
  name: string
  country: string
  orders: number
  total: number
}

export interface CategoryShareItem {
  name: string
  sales: number
  percentage: number
  color: string
  dotClass: string
}

export interface OrderHeatmapRow {
  hour: string
  values: Array<number>
}

export interface BestSellerItem {
  id: string
  name: string
  price: number
  sales: number
}

export interface SalesRecentTransaction {
  id: string
  index: number
  product: string
  timeAgo: string
  paymentMethod: string
  reference: string
  status: 'Success' | 'Cancelled' | 'Pending'
  amount: number
}

export interface SalesAnalyticsPoint {
  month: string
  amount: number
}

export interface CountrySalesItem {
  country: string
  sales: number
  percentage: number
}
