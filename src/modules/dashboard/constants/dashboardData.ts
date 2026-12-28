import type {
  BestSellerItem,
  CategoryShareItem,
  CountrySalesItem,
  FinancialKpi,
  OrderHeatmapRow,
  RecentSaleItem,
  SalesAnalyticsPoint,
  SalesPeriod,
  SalesPurchasePoint,
  SalesRecentTransaction,
  SalesStatisticPoint,
  SummaryKpi,
  TopCustomerItem,
  TopSellingItem,
  TransactionRow,
} from '../types/dashboard'

const CURRENT_YEAR = new Date().getFullYear()

const BRANCH_MULTIPLIERS: Record<string, number> = {
  all: 1,
  'br-main': 0.48,
  'br-electro': 0.32,
  'br-downtown': 0.2,
}

export function getBranchFactor(branchId: string): number {
  return BRANCH_MULTIPLIERS[branchId] ?? 0.25
}

export function scaleCurrencyText(value: string, factor: number): string {
  if (factor === 1) return value
  const prefix = value.startsWith('₦') ? '₦' : ''
  const raw = Number(value.replace(/[^0-9.]/g, ''))
  if (Number.isNaN(raw)) return value
  const scaled = Math.round(raw * factor)
  return `${prefix}${scaled.toLocaleString('en-NG')}`
}

export function scaleNumber(value: number, factor: number): number {
  return Math.round(value * factor)
}

export const DATE_RANGE_OPTIONS: Array<string> = [
  `01 Jan ${CURRENT_YEAR} - 07 Jan ${CURRENT_YEAR}`,
  `08 Jan ${CURRENT_YEAR} - 14 Jan ${CURRENT_YEAR}`,
  `01 Jan ${CURRENT_YEAR} - 31 Jan ${CURRENT_YEAR}`,
  `This Year (${CURRENT_YEAR})`,
]

export const SUMMARY_KPIS: Array<SummaryKpi> = [
  {
    id: 'total-sales',
    label: 'Total Sales',
    amount: '₦48,988,078',
    change: '+22%',
    trend: 'up',
    bgClass: 'bg-brand-primary',
    iconColorClass: 'text-brand-primary',
    iconName: 'sales',
  },
  {
    id: 'total-sales-return',
    label: 'Total Sales Return',
    amount: '₦16,478,145',
    change: '-22%',
    trend: 'down',
    bgClass: 'bg-brand-secondary',
    iconColorClass: 'text-brand-secondary',
    iconName: 'salesReturn',
  },
  {
    id: 'total-purchase',
    label: 'Total Purchase',
    amount: '₦24,145,789',
    change: '+22%',
    trend: 'up',
    bgClass: 'bg-teal',
    iconColorClass: 'text-teal',
    iconName: 'purchase',
  },
  {
    id: 'total-purchase-return',
    label: 'Total Purchase Return',
    amount: '₦18,458,747',
    change: '+22%',
    trend: 'up',
    bgClass: 'bg-info',
    iconColorClass: 'text-info',
    iconName: 'purchaseReturn',
  },
]

export const FINANCIAL_KPIS: Array<FinancialKpi> = [
  {
    id: 'profit',
    label: 'Profit',
    amount: '₦8,458,798',
    change: '+35%',
    trend: 'up',
    to: '/reports/profit-loss',
    iconBgClass: 'bg-cyan/10',
    iconColorClass: 'text-cyan',
    iconName: 'profit',
  },
  {
    id: 'invoice-due',
    label: 'Invoice Due',
    amount: '₦48,988,78',
    change: '-19%',
    trend: 'down',
    to: '/sales/invoices',
    iconBgClass: 'bg-teal/10',
    iconColorClass: 'text-teal',
    iconName: 'invoice',
  },
  {
    id: 'total-expenses',
    label: 'Total Expenses',
    amount: '₦8,980,097',
    change: '+41%',
    trend: 'up',
    to: '/finance/expenses',
    iconBgClass: 'bg-orange/10',
    iconColorClass: 'text-orange',
    iconName: 'expenses',
  },
  {
    id: 'payment-returns',
    label: 'Total Payment Returns',
    amount: '₦78,458,798',
    change: '-20%',
    trend: 'down',
    to: '/sales/returns',
    iconBgClass: 'bg-purple/10',
    iconColorClass: 'text-purple',
    iconName: 'returns',
  },
]

export const SALES_PURCHASE_BY_PERIOD: Record<
  SalesPeriod,
  Array<SalesPurchasePoint>
> = {
  '1D': [
    { label: '8am', sales: 12000, purchase: 18000 },
    { label: '10am', sales: 18000, purchase: 24000 },
    { label: '12pm', sales: 26000, purchase: 20000 },
    { label: '2pm', sales: 22000, purchase: 28000 },
    { label: '4pm', sales: 32000, purchase: 22000 },
    { label: '6pm', sales: 28000, purchase: 19000 },
  ],
  '1W': [
    { label: 'Mon', sales: 18000, purchase: 28000 },
    { label: 'Tue', sales: 26000, purchase: 22000 },
    { label: 'Wed', sales: 14000, purchase: 24000 },
    { label: 'Thu', sales: 30000, purchase: 20000 },
    { label: 'Fri', sales: 38000, purchase: 24000 },
    { label: 'Sat', sales: 28000, purchase: 21000 },
    { label: 'Sun', sales: 19000, purchase: 16000 },
  ],
  '1M': [
    { label: 'Wk 1', sales: 22000, purchase: 28000 },
    { label: 'Wk 2', sales: 31000, purchase: 24000 },
    { label: 'Wk 3', sales: 27000, purchase: 32000 },
    { label: 'Wk 4', sales: 39000, purchase: 21000 },
  ],
  '3M': [
    { label: 'Oct', sales: 24000, purchase: 30000 },
    { label: 'Nov', sales: 32000, purchase: 25000 },
    { label: 'Dec', sales: 41000, purchase: 29000 },
  ],
  '6M': [
    { label: 'Jul', sales: 19000, purchase: 24000 },
    { label: 'Aug', sales: 25000, purchase: 29000 },
    { label: 'Sep', sales: 42000, purchase: 16000 },
    { label: 'Oct', sales: 18000, purchase: 28000 },
    { label: 'Nov', sales: 31000, purchase: 22000 },
    { label: 'Dec', sales: 21000, purchase: 25000 },
  ],
  '1Y': [
    { label: 'Jan', sales: 14000, purchase: 38000 },
    { label: 'Feb', sales: 23000, purchase: 27000 },
    { label: 'Mar', sales: 10000, purchase: 19000 },
    { label: 'Apr', sales: 14000, purchase: 38000 },
    { label: 'May', sales: 26000, purchase: 24000 },
    { label: 'Jun', sales: 14000, purchase: 35000 },
    { label: 'Jul', sales: 10000, purchase: 15000 },
    { label: 'Aug', sales: 17000, purchase: 19000 },
    { label: 'Sep', sales: 41000, purchase: 15000 },
    { label: 'Oct', sales: 6000, purchase: 25000 },
    { label: 'Nov', sales: 27000, purchase: 16000 },
    { label: 'Dec', sales: 13000, purchase: 22000 },
  ],
}

export const TOP_SELLING_PRODUCTS: Array<TopSellingItem> = [
  {
    id: 'ts-1',
    name: 'Charger Cable - Lighting',
    price: 187,
    salesCount: 247,
    change: '+25%',
    trend: 'up',
  },
  {
    id: 'ts-2',
    name: 'Yves Saint Eau De Parfum',
    price: 145,
    salesCount: 289,
    change: '+25%',
    trend: 'up',
  },
  {
    id: 'ts-3',
    name: 'Apple Airpods 2',
    price: 458,
    salesCount: 300,
    change: '+25%',
    trend: 'up',
  },
  {
    id: 'ts-4',
    name: 'Vacuum Cleaner',
    price: 139,
    salesCount: 225,
    change: '-21%',
    trend: 'down',
  },
  {
    id: 'ts-5',
    name: 'Samsung Galaxy S21 Fe 5g',
    price: 898,
    salesCount: 365,
    change: '+25%',
    trend: 'up',
  },
]

export const RECENT_SALES: Array<RecentSaleItem> = [
  {
    id: 'rs-1',
    name: 'Apple Watch Series 9',
    category: 'Electronics',
    price: 640,
    date: 'Today',
    status: 'Processing',
  },
  {
    id: 'rs-2',
    name: 'Gold Bracelet',
    category: 'Fashion',
    price: 126,
    date: 'Today',
    status: 'Cancelled',
  },
  {
    id: 'rs-3',
    name: 'Parachute Down Duvet',
    category: 'Health',
    price: 69,
    date: `15 Jan ${CURRENT_YEAR}`,
    status: 'Onhold',
  },
  {
    id: 'rs-4',
    name: 'YETI Rambler Tumbler',
    category: 'Sports',
    price: 65,
    date: `12 Jan ${CURRENT_YEAR}`,
    status: 'Processing',
  },
  {
    id: 'rs-5',
    name: 'Osmo Genius Starter Kit',
    category: 'Lifestyles',
    price: 87.56,
    date: `11 Jan ${CURRENT_YEAR}`,
    status: 'Completed',
  },
]

export const SALES_STATISTICS_DATA: Array<SalesStatisticPoint> = [
  { month: 'Jan', revenue: 9000, expense: -14000 },
  { month: 'Feb', revenue: 26000, expense: -18000 },
  { month: 'Mar', revenue: 25000, expense: -12000 },
  { month: 'Apr', revenue: 22000, expense: -21000 },
  { month: 'May', revenue: 18000, expense: -17000 },
  { month: 'Jun', revenue: 17000, expense: -26000 },
  { month: 'Jul', revenue: 18000, expense: -14000 },
  { month: 'Aug', revenue: 17000, expense: -18000 },
  { month: 'Sep', revenue: 22000, expense: -12000 },
  { month: 'Oct', revenue: 17000, expense: -15000 },
  { month: 'Nov', revenue: 9000, expense: -18000 },
  { month: 'Dec', revenue: 22000, expense: -22000 },
]

export const RECENT_TRANSACTIONS: Array<TransactionRow> = [
  {
    id: 'tr-1',
    date: `24 May ${CURRENT_YEAR}`,
    customer: 'Andrea Willer',
    reference: '#114589',
    status: 'Completed',
    total: 4560,
    tab: 'Sale',
  },
  {
    id: 'tr-2',
    date: `23 May ${CURRENT_YEAR}`,
    customer: 'Timothy Sands',
    reference: '#114589',
    status: 'Completed',
    total: 3569,
    tab: 'Sale',
  },
  {
    id: 'tr-3',
    date: `22 May ${CURRENT_YEAR}`,
    customer: 'Bonnie Rodrigues',
    reference: '#114589',
    status: 'Draft',
    total: 2659,
    tab: 'Sale',
  },
  {
    id: 'tr-4',
    date: `21 May ${CURRENT_YEAR}`,
    customer: 'Randy McCree',
    reference: '#114589',
    status: 'Completed',
    total: 2155,
    tab: 'Sale',
  },
  {
    id: 'tr-5',
    date: `20 May ${CURRENT_YEAR}`,
    customer: 'Electro Mart Supply',
    reference: '#PO-8821',
    status: 'Completed',
    total: 7420,
    tab: 'Purchase',
  },
  {
    id: 'tr-6',
    date: `19 May ${CURRENT_YEAR}`,
    customer: 'Prime Bazaar',
    reference: '#PO-8820',
    status: 'Processing',
    total: 3190,
    tab: 'Purchase',
  },
  {
    id: 'tr-7',
    date: `18 May ${CURRENT_YEAR}`,
    customer: 'Carlos Curran',
    reference: '#QT-3012',
    status: 'Onhold',
    total: 1840,
    tab: 'Quotation',
  },
  {
    id: 'tr-8',
    date: `17 May ${CURRENT_YEAR}`,
    customer: 'Warehouse Utilities',
    reference: '#EX-904',
    status: 'Completed',
    total: 640,
    tab: 'Expenses',
  },
  {
    id: 'tr-9',
    date: `16 May ${CURRENT_YEAR}`,
    customer: 'Stan Gaunter',
    reference: '#INV-4421',
    status: 'Completed',
    total: 5290,
    tab: 'Invoices',
  },
]

export const TOP_CUSTOMERS: Array<TopCustomerItem> = [
  { id: 'tc-1', name: 'Carlos Curran', country: 'USA', orders: 24, total: 8965 },
  { id: 'tc-2', name: 'Stan Gaunter', country: 'UAE', orders: 22, total: 6985 },
  {
    id: 'tc-3',
    name: 'Richard Wilson',
    country: 'Germany',
    orders: 14,
    total: 5366,
  },
  {
    id: 'tc-4',
    name: 'Mary Bronson',
    country: 'Belgium',
    orders: 8,
    total: 4569,
  },
  {
    id: 'tc-5',
    name: 'Annie Tremblay',
    country: 'Greenland',
    orders: 14,
    total: 35698,
  },
]

export const TOP_CATEGORIES: Array<CategoryShareItem> = [
  {
    name: 'Electronics',
    sales: 698,
    percentage: 50,
    color: '#fe9f43',
    dotClass: 'bg-brand-primary',
  },
  {
    name: 'Sports',
    sales: 545,
    percentage: 24,
    color: '#e04f16',
    dotClass: 'bg-orange',
  },
  {
    name: 'Lifestyles',
    sales: 456,
    percentage: 16,
    color: '#092c4c',
    dotClass: 'bg-brand-secondary',
  },
]

export const HEATMAP_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export const ORDER_HEATMAP_ROWS: Array<OrderHeatmapRow> = [
  { hour: '12 pm', values: [42, 65, 110, 88, 297, 140, 72] },
  { hour: '12 pm', values: [85, 130, 297, 175, 120, 65, 50] },
  { hour: '02 pm', values: [45, 70, 95, 110, 80, 60, 40] },
  { hour: '12 am', values: [50, 95, 72, 60, 55, 85, 48] },
  { hour: '10 am', values: [210, 245, 198, 92, 76, 68, 52] },
  { hour: '8 am', values: [40, 60, 82, 95, 115, 220, 240] },
  { hour: '6 am', values: [35, 55, 65, 180, 88, 70, 45] },
  { hour: '4 am', values: [42, 58, 74, 62, 50, 48, 38] },
  { hour: '2 am', values: [205, 230, 145, 190, 210, 130, 85] },
]

export const BEST_SELLERS: Array<BestSellerItem> = [
  { id: 'bs-1', name: 'Lobar Handy', price: 260, sales: 6547 },
  { id: 'bs-2', name: 'Bold V3.2', price: 1474, sales: 3474 },
  { id: 'bs-3', name: 'Lenovo 3rd Generation', price: 8784, sales: 1478 },
  { id: 'bs-4', name: 'Apple Series 5 Watch', price: 3240, sales: 987 },
  { id: 'bs-5', name: 'Amazon Echo Dot', price: 597, sales: 784 },
]

export const SALES_RECENT_TRANSACTIONS: Array<SalesRecentTransaction> = [
  {
    id: 'srt-1',
    index: 1,
    product: 'Lobar Handy',
    timeAgo: '15 Mins',
    paymentMethod: 'Paypal',
    reference: '#416645453773',
    status: 'Success',
    amount: 1099,
  },
  {
    id: 'srt-2',
    index: 2,
    product: 'Red Premium Handy',
    timeAgo: '15 Mins',
    paymentMethod: 'Apple Pay',
    reference: '#147784454554',
    status: 'Cancelled',
    amount: 600.55,
  },
  {
    id: 'srt-3',
    index: 3,
    product: 'Iphone 14 Pro',
    timeAgo: '15 Mins',
    paymentMethod: 'Stripe',
    reference: '#147784454554',
    status: 'Pending',
    amount: 200.1,
  },
  {
    id: 'srt-4',
    index: 4,
    product: 'Black Slim 200',
    timeAgo: '15 Mins',
    paymentMethod: 'PayU',
    reference: '#147784454554',
    status: 'Success',
    amount: 1569,
  },
  {
    id: 'srt-5',
    index: 5,
    product: 'Woodcraft Sandal',
    timeAgo: '15 Mins',
    paymentMethod: 'Paytm',
    reference: '#147784454554',
    status: 'Success',
    amount: 1478,
  },
]

export const SALES_ANALYTICS_DATA: Array<SalesAnalyticsPoint> = [
  { month: 'Jan', amount: 25000 },
  { month: 'Feb', amount: 30000 },
  { month: 'Mar', amount: 18000 },
  { month: 'Apr', amount: 21500 },
  { month: 'May', amount: 20000 },
  { month: 'Jun', amount: 30500 },
  { month: 'Jul', amount: 20500 },
  { month: 'Aug', amount: 19000 },
  { month: 'Sep', amount: 17500 },
]

export const COUNTRY_SALES_DATA: Array<CountrySalesItem> = [
  { country: 'Africa', sales: 3455, percentage: 78 },
  { country: 'United States', sales: 2890, percentage: 64 },
  { country: 'United Kingdom', sales: 2140, percentage: 48 },
  { country: 'Germany', sales: 1680, percentage: 38 },
  { country: 'Canada', sales: 1240, percentage: 28 },
]
