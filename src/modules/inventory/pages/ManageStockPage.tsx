import {
  AlertTriangle,
  Banknote,
  Boxes,
  PackageX,
  Plus,
  Search,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import DataTable from '@/components/shared/DataTable'
import PageHeader from '@/components/shared/PageHeader'
import TableUtilityActions from '@/components/shared/TableUtilityActions'
import Button from '@/components/ui/Button'
import { useDebounce } from '@/hooks/useDebounce'
import { useDisclosure } from '@/hooks/useDisclosure'
import { exportToExcel, exportToPdf } from '@/lib/export'
import { formatCurrency } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { PermissionGate } from '@/modules/auth'
import { type Product, useProductStore } from '@/modules/products'
import { useBusinessStore } from '@/modules/settings'
import OpeningStockModal from '../components/OpeningStockModal'
import {
  getStockBalanceColumns,
  getStockMovementColumns,
  STOCK_BALANCE_EXPORT_COLUMNS,
  STOCK_MOVEMENT_EXPORT_COLUMNS,
} from '../components/stockColumns'
import { useStockStore } from '../stores/stockStore'
import { STOCK_MOVEMENT_META, type StockMovementType } from '../types/stock'

type ManageStockTab = 'balances' | 'movements'
type BalanceStatusFilter = 'all' | 'in' | 'low' | 'out'

const ManageStockPage = () => {
  const products = useProductStore((s) => s.products)
  const movements = useStockStore((s) => s.movements)
  const activeBranchId = useBusinessStore((s) => s.activeBranchId)
  const openingModal = useDisclosure()

  const [activeTab, setActiveTab] = useState<ManageStockTab>('balances')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<BalanceStatusFilter>('all')
  const [movementTypeFilter, setMovementTypeFilter] = useState<
    'all' | StockMovementType
  >('all')
  const [selectedProductId, setSelectedProductId] = useState('')
  const [isExporting, setIsExporting] = useState(false)

  const branchProducts = useMemo(() => {
    return products.filter((p) => {
      if (p.isArchived) return false
      if (activeBranchId === 'all') return true
      if (p.availableInAllBranches !== false) return true
      return p.branchIds?.includes(activeBranchId) ?? false
    })
  }, [products, activeBranchId])

  const categories = useMemo(
    () => Array.from(new Set(branchProducts.map((p) => p.category))).sort(),
    [branchProducts],
  )

  const filteredBalances = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return branchProducts.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false
      }
      if (statusFilter === 'out' && item.qty !== 0) return false
      if (statusFilter === 'low' && !(item.qty > 0 && item.qty <= item.qtyAlert)) {
        return false
      }
      if (statusFilter === 'in' && item.qty <= item.qtyAlert) return false
      if (!query) return true
      return (
        item.name.toLowerCase().includes(query) ||
        item.sku.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.store.toLowerCase().includes(query)
      )
    })
  }, [branchProducts, categoryFilter, statusFilter, debouncedSearch])

  const filteredMovements = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return movements.filter((m) => {
      if (activeBranchId !== 'all' && m.branchId !== activeBranchId) {
        return false
      }
      if (movementTypeFilter !== 'all' && m.type !== movementTypeFilter) {
        return false
      }
      if (!query) return true
      return (
        m.productName.toLowerCase().includes(query) ||
        m.sku.toLowerCase().includes(query) ||
        m.reference.toLowerCase().includes(query) ||
        m.branchName.toLowerCase().includes(query) ||
        m.performedBy.toLowerCase().includes(query)
      )
    })
  }, [movements, activeBranchId, movementTypeFilter, debouncedSearch])

  const summary = useMemo(() => {
    const totalUnits = branchProducts.reduce((sum, p) => sum + p.qty, 0)
    const totalValue = branchProducts.reduce(
      (sum, p) => sum + p.qty * (p.costPrice ?? p.price),
      0,
    )
    const lowCount = branchProducts.filter(
      (p) => p.qty > 0 && p.qty <= p.qtyAlert,
    ).length
    const outCount = branchProducts.filter((p) => p.qty === 0).length
    return { totalUnits, totalValue, lowCount, outCount }
  }, [branchProducts])

  const handleOpenOpeningStock = (product?: Product) => {
    setSelectedProductId(product?.id ?? '')
    openingModal.open()
  }

  const handleViewMovements = (product: Product) => {
    setActiveTab('movements')
    setSearch(product.sku)
  }

  const handleRefresh = () => {
    setSearch('')
    setCategoryFilter('all')
    setStatusFilter('all')
    setMovementTypeFilter('all')
    toast.success('Stock ledger refreshed')
  }

  const handleExportPdf = async () => {
    setIsExporting(true)
    try {
      if (activeTab === 'balances') {
        await exportToPdf({
          filename: 'stock-balances',
          title: 'Stock Balances',
          columns: STOCK_BALANCE_EXPORT_COLUMNS,
          rows: filteredBalances,
        })
      } else {
        await exportToPdf({
          filename: 'stock-movements',
          title: 'Stock Movements Ledger',
          columns: STOCK_MOVEMENT_EXPORT_COLUMNS,
          rows: filteredMovements,
        })
      }
      toast.success('Exported PDF')
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportExcel = async () => {
    setIsExporting(true)
    try {
      if (activeTab === 'balances') {
        await exportToExcel({
          filename: 'stock-balances',
          sheetName: 'Stock Balances',
          columns: STOCK_BALANCE_EXPORT_COLUMNS,
          rows: filteredBalances,
        })
      } else {
        await exportToExcel({
          filename: 'stock-movements',
          sheetName: 'Stock Movements',
          columns: STOCK_MOVEMENT_EXPORT_COLUMNS,
          rows: filteredMovements,
        })
      }
      toast.success('Exported Excel')
    } finally {
      setIsExporting(false)
    }
  }

  const balanceColumns = useMemo(
    () =>
      getStockBalanceColumns({
        onAddOpeningStock: handleOpenOpeningStock,
        onViewMovements: handleViewMovements,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const movementColumns = useMemo(() => getStockMovementColumns(), [])

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Manage Stock"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Manage Stock' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            onExportPdf={handleExportPdf}
            onExportExcel={handleExportExcel}
            onRefresh={handleRefresh}
            isExporting={isExporting}
          />
        }
        actions={
          <PermissionGate permission="inventory:adjust">
            <Button
              onClick={() => handleOpenOpeningStock()}
              leftIcon={<Plus className="size-3.5" />}
            >
              Add Opening Stock
            </Button>
          </PermissionGate>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
        <div className="rounded-card p-4 bg-brand-primary text-brand-white flex items-center gap-3.5">
          <div className="size-11 rounded-control bg-brand-white flex items-center justify-center shrink-0">
            <Boxes className="size-5 text-brand-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-medium text-brand-white/90 truncate">
              Total Units On Hand
            </p>
            <p className="heading-5 text-brand-white mt-0.5">
              {summary.totalUnits.toLocaleString('en-NG')}
            </p>
          </div>
        </div>

        <div className="rounded-card p-4 bg-teal text-brand-white flex items-center gap-3.5">
          <div className="size-11 rounded-control bg-brand-white flex items-center justify-center shrink-0">
            <Banknote className="size-5 text-teal" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-medium text-brand-white/90 truncate">
              Estimated Stock Value
            </p>
            <p className="heading-5 text-brand-white mt-0.5 truncate">
              {formatCurrency(summary.totalValue)}
            </p>
          </div>
        </div>

        <div className="rounded-card p-4 bg-brand-secondary text-brand-white flex items-center gap-3.5">
          <div className="size-11 rounded-control bg-brand-white flex items-center justify-center shrink-0">
            <AlertTriangle className="size-5 text-brand-secondary" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-medium text-brand-white/90 truncate">
              Low Stock Items
            </p>
            <p className="heading-5 text-brand-white mt-0.5">
              {summary.lowCount}
            </p>
          </div>
        </div>

        <div className="rounded-card p-4 bg-danger text-brand-white flex items-center gap-3.5">
          <div className="size-11 rounded-control bg-brand-white flex items-center justify-center shrink-0">
            <PackageX className="size-5 text-danger" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-medium text-brand-white/90 truncate">
              Out of Stock
            </p>
            <p className="heading-5 text-brand-white mt-0.5">
              {summary.outCount}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('balances')}
            className={cn(
              'h-9 rounded-control px-4 text-medium font-medium transition-colors cursor-pointer',
              activeTab === 'balances'
                ? 'bg-brand-primary text-brand-white'
                : 'border border-secondary-soft bg-brand-white text-grey-700 hover:bg-light-300',
            )}
          >
            Stock Balances
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('movements')}
            className={cn(
              'h-9 rounded-control px-4 text-medium font-medium transition-colors cursor-pointer',
              activeTab === 'movements'
                ? 'bg-brand-primary text-brand-white'
                : 'border border-secondary-soft bg-brand-white text-grey-700 hover:bg-light-300',
            )}
          >
            Stock Movements
          </button>
        </div>
      </div>

      <div className="rounded-card border border-secondary-soft bg-brand-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-secondary-soft">
          <div className="relative w-full sm:w-64">
            <Search className="size-4 text-grey-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                activeTab === 'balances'
                  ? 'Search product or SKU...'
                  : 'Search product, SKU, ref...'
              }
              className="h-9 w-full rounded-control border border-secondary-soft bg-brand-white pl-9 pr-3 text-medium text-grey-900 placeholder:text-grey-400 focus:outline-none focus:border-brand-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeTab === 'balances' ? (
              <>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="h-9 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-700 focus:outline-none focus:border-brand-primary"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as BalanceStatusFilter)
                  }
                  className="h-9 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-700 focus:outline-none focus:border-brand-primary"
                >
                  <option value="all">All Status</option>
                  <option value="in">In Stock</option>
                  <option value="low">Low Stock</option>
                  <option value="out">Out of Stock</option>
                </select>
              </>
            ) : (
              <select
                value={movementTypeFilter}
                onChange={(e) =>
                  setMovementTypeFilter(
                    e.target.value as 'all' | StockMovementType,
                  )
                }
                className="h-9 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-700 focus:outline-none focus:border-brand-primary"
              >
                <option value="all">All Movement Types</option>
                {Object.entries(STOCK_MOVEMENT_META).map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {activeTab === 'balances' ? (
          <DataTable
            columns={balanceColumns}
            data={filteredBalances}
            keyExtractor={(item) => item.id}
            emptyTitle="No matching stock items"
            emptyDescription="No products match the current filters."
          />
        ) : (
          <DataTable
            columns={movementColumns}
            data={filteredMovements}
            keyExtractor={(item) => item.id}
            emptyTitle="No stock movements"
            emptyDescription="No stock movements recorded yet."
          />
        )}
      </div>

      <OpeningStockModal
        isOpen={openingModal.isOpen}
        onClose={openingModal.close}
        initialProductId={selectedProductId}
      />
    </div>
  )
}

export default ManageStockPage
