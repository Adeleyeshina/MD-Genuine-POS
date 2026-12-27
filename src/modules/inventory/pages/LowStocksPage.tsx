import { Mail } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import DataTable from '@/components/shared/DataTable'
import PageHeader from '@/components/shared/PageHeader'
import TableUtilityActions from '@/components/shared/TableUtilityActions'
import Button from '@/components/ui/Button'
import { useDebounce } from '@/hooks/useDebounce'
import { exportToExcel, exportToPdf } from '@/lib/export'
import { cn } from '@/lib/utils'
import { PermissionGate } from '@/modules/auth'
import { type Product, useProductStore } from '@/modules/products'
import {
  getLowStockColumns,
  LOW_STOCK_EXPORT_COLUMNS,
} from '../components/lowStockColumns'

type StockTab = 'low' | 'out'

const LowStocksPage = () => {
  const navigate = useNavigate()
  const products = useProductStore((s) => s.products)
  const archiveProduct = useProductStore((s) => s.archiveProduct)

  const [activeTab, setActiveTab] = useState<StockTab>('low')
  const [notifyEnabled, setNotifyEnabled] = useState(true)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [warehouseFilter, setWarehouseFilter] = useState('all')
  const [storeFilter, setStoreFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [isExporting, setIsExporting] = useState(false)
  const [archivingProduct, setArchivingProduct] = useState<Product | null>(null)

  const stockItems = useMemo(
    () =>
      products.filter((item) => {
        if (item.isArchived) return false
        return activeTab === 'low'
          ? item.qty > 0 && item.qty <= item.qtyAlert
          : item.qty === 0
      }),
    [products, activeTab],
  )

  const warehouses = useMemo(
    () => Array.from(new Set(stockItems.map((p) => p.warehouse))).sort(),
    [stockItems],
  )

  const stores = useMemo(
    () => Array.from(new Set(stockItems.map((p) => p.store))).sort(),
    [stockItems],
  )

  const categories = useMemo(
    () => Array.from(new Set(stockItems.map((p) => p.category))).sort(),
    [stockItems],
  )

  const filteredItems = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return stockItems.filter((item) => {
      if (warehouseFilter !== 'all' && item.warehouse !== warehouseFilter) {
        return false
      }
      if (storeFilter !== 'all' && item.store !== storeFilter) return false
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false
      }
      if (!query) return true
      return (
        item.name.toLowerCase().includes(query) ||
        item.sku.toLowerCase().includes(query) ||
        item.warehouse.toLowerCase().includes(query) ||
        item.store.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      )
    })
  }, [
    stockItems,
    debouncedSearch,
    warehouseFilter,
    storeFilter,
    categoryFilter,
  ])

  const handleResetFilters = () => {
    setSearch('')
    setWarehouseFilter('all')
    setStoreFilter('all')
    setCategoryFilter('all')
    toast.success('Low stock list refreshed')
  }

  const handleExportPdf = async () => {
    setIsExporting(true)
    try {
      await exportToPdf({
        filename: activeTab === 'low' ? 'low-stocks' : 'out-of-stocks',
        title: activeTab === 'low' ? 'Low Stocks' : 'Out of Stocks',
        columns: LOW_STOCK_EXPORT_COLUMNS,
        rows: filteredItems,
      })
      toast.success('Exported PDF')
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportExcel = async () => {
    setIsExporting(true)
    try {
      await exportToExcel({
        filename: activeTab === 'low' ? 'low-stocks' : 'out-of-stocks',
        sheetName: activeTab === 'low' ? 'Low Stocks' : 'Out of Stocks',
        columns: LOW_STOCK_EXPORT_COLUMNS,
        rows: filteredItems,
      })
      toast.success('Exported Excel')
    } finally {
      setIsExporting(false)
    }
  }

  const handleConfirmArchive = () => {
    if (!archivingProduct) return
    archiveProduct(archivingProduct.id)
    toast.success(`Archived "${archivingProduct.name}"`)
    setArchivingProduct(null)
  }

  const columns = useMemo(
    () =>
      getLowStockColumns({
        onEdit: (product) => navigate(`/products/${product.id}/edit`),
        onArchive: setArchivingProduct,
      }),
    [navigate],
  )

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Low Stocks"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Low Stocks' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            onExportPdf={handleExportPdf}
            onExportExcel={handleExportExcel}
            onRefresh={handleResetFilters}
            isExporting={isExporting}
          />
        }
        actions={
          <PermissionGate permission="inventory:adjust">
            <Button
              variant="secondary"
              onClick={() =>
                toast.success(
                  `Low stock alert email queued for ${filteredItems.length} item(s)`,
                )
              }
              leftIcon={<Mail className="size-3.5" />}
            >
              Send Email
            </Button>
          </PermissionGate>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('low')}
            className={cn(
              'h-9 rounded-control px-4 text-medium font-medium transition-colors cursor-pointer',
              activeTab === 'low'
                ? 'bg-brand-primary text-brand-white'
                : 'border border-secondary-soft bg-brand-white text-grey-700 hover:bg-light-300',
            )}
          >
            Low Stocks
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('out')}
            className={cn(
              'h-9 rounded-control px-4 text-medium font-medium transition-colors cursor-pointer',
              activeTab === 'out'
                ? 'bg-brand-primary text-brand-white'
                : 'border border-secondary-soft bg-brand-white text-grey-700 hover:bg-light-300',
            )}
          >
            Out of Stocks
          </button>
        </div>

        <label className="flex items-center gap-2 h-9 rounded-control border border-secondary-soft bg-brand-white px-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={notifyEnabled}
            onChange={(e) => {
              setNotifyEnabled(e.target.checked)
              toast.success(
                e.target.checked
                  ? 'Low stock notifications enabled'
                  : 'Low stock notifications paused',
              )
            }}
            className="sr-only"
          />
          <span
            className={cn(
              'relative inline-flex h-4.5 w-8 items-center rounded-full transition-colors',
              notifyEnabled ? 'bg-success' : 'bg-grey-300',
            )}
          >
            <span
              className={cn(
                'size-3.5 rounded-full bg-brand-white transition-transform',
                notifyEnabled ? 'translate-x-4' : 'translate-x-0.5',
              )}
            />
          </span>
          <span className="text-medium font-medium text-grey-700">Notify</span>
        </label>
      </div>

      <DataTable
        data={filteredItems}
        columns={columns}
        keyExtractor={(p) => p.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search"
        emptyTitle={
          activeTab === 'low'
            ? 'No low stock products'
            : 'No out of stock products'
        }
        emptyDescription="All matching products are currently above their alert threshold."
        toolbarActions={
          <>
            <select
              aria-label="Filter by warehouse"
              value={warehouseFilter}
              onChange={(e) => setWarehouseFilter(e.target.value)}
              className="h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
            >
              <option value="all">Warehouse</option>
              {warehouses.map((wh) => (
                <option key={wh} value={wh}>
                  {wh}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by store"
              value={storeFilter}
              onChange={(e) => setStoreFilter(e.target.value)}
              className="h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
            >
              <option value="all">Store</option>
              {stores.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
            >
              <option value="all">Category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </>
        }
      />

      <ConfirmDialog
        isOpen={Boolean(archivingProduct)}
        onClose={() => setArchivingProduct(null)}
        onConfirm={handleConfirmArchive}
        title="Archive Product"
        description={`Are you sure you want to archive "${archivingProduct?.name ?? ''}"? Archived products are hidden from active sales and stock lists.`}
        confirmLabel="Yes, Archive"
      />
    </div>
  )
}

export default LowStocksPage
