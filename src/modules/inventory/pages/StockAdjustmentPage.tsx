import { CheckCircle2, FileText, Package, PlusCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import DataTable, { type TableColumn } from '@/components/shared/DataTable'
import PageHeader from '@/components/shared/PageHeader'
import TableUtilityActions from '@/components/shared/TableUtilityActions'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import CreatableSelect from '@/components/ui/CreatableSelect'
import Image from '@/components/ui/Image'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { useDebounce } from '@/hooks/useDebounce'
import { useDisclosure } from '@/hooks/useDisclosure'
import { exportToExcel, exportToPdf, type ExportColumn } from '@/lib/export'
import { PermissionGate } from '@/modules/auth'
import { useProductStore } from '@/modules/products'
import { useBusinessStore } from '@/modules/settings'
import {
  type AdjustmentReason,
  type StockAdjustment,
  useStockOpsStore,
} from '../stores/stockOpsStore'

const REASON_OPTIONS = [
  { label: 'Damaged', value: 'damaged' },
  { label: 'Lost', value: 'lost' },
  { label: 'Correction', value: 'correction' },
]

function formatReasonLabel(reason: AdjustmentReason): string {
  const match = REASON_OPTIONS.find((opt) => opt.value === reason)
  if (match) return match.label
  return reason
    .trim()
    .replace(/^\w/, (c) => c.toUpperCase())
}

const EXPORT_COLUMNS: Array<ExportColumn<StockAdjustment>> = [
  { header: 'Warehouse', value: (a) => a.warehouse },
  { header: 'Store', value: (a) => a.store },
  { header: 'Product Name', value: (a) => a.productName },
  { header: 'Date', value: (a) => a.date },
  { header: 'Person', value: (a) => a.person },
  { header: 'Reason', value: (a) => formatReasonLabel(a.reason) },
  {
    header: 'Change',
    value: (a) =>
      a.quantityDelta > 0 ? `+${a.quantityDelta}` : String(a.quantityDelta),
  },
  { header: 'Status', value: (a) => a.status },
]

const StockAdjustmentPage = () => {
  const adjustments = useStockOpsStore((s) => s.adjustments)
  const createAdjustment = useStockOpsStore((s) => s.createAdjustment)
  const approveAdjustment = useStockOpsStore((s) => s.approveAdjustment)
  const products = useProductStore((s) => s.products)
  const branches = useBusinessStore((s) => s.branches)
  const activeBranchId = useBusinessStore((s) => s.activeBranchId)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [warehouseFilter, setWarehouseFilter] = useState('all')
  const [isExporting, setIsExporting] = useState(false)
  const [noteItem, setNoteItem] = useState<StockAdjustment | null>(null)

  const addModal = useDisclosure()
  const activeProducts = useMemo(
    () => products.filter((p) => !p.isArchived),
    [products],
  )
  const activeBranches = useMemo(
    () => branches.filter((b) => b.isActive),
    [branches],
  )

  const [productId, setProductId] = useState('')
  const [branchId, setBranchId] = useState('')
  const [reason, setReason] = useState<AdjustmentReason>('damaged')
  const [direction, setDirection] = useState<'in' | 'out'>('out')
  const [quantity, setQuantity] = useState('')
  const [notes, setNotes] = useState('')

  const warehouses = useMemo(
    () => Array.from(new Set(adjustments.map((a) => a.warehouse))).sort(),
    [adjustments],
  )

  const filtered = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return adjustments.filter((a) => {
      if (activeBranchId !== 'all' && a.branchId !== activeBranchId) {
        return false
      }
      if (warehouseFilter !== 'all' && a.warehouse !== warehouseFilter) {
        return false
      }
      if (!query) return true
      return (
        a.productName.toLowerCase().includes(query) ||
        a.warehouse.toLowerCase().includes(query) ||
        a.store.toLowerCase().includes(query) ||
        a.person.toLowerCase().includes(query) ||
        a.reason.toLowerCase().includes(query)
      )
    })
  }, [adjustments, activeBranchId, warehouseFilter, debouncedSearch])

  const handleOpenAdd = () => {
    setProductId(activeProducts[0]?.id ?? '')
    setBranchId(
      activeBranchId !== 'all'
        ? activeBranchId
        : (activeBranches.find((b) => b.isDefault)?.id ??
            activeBranches[0]?.id ??
            ''),
    )
    setReason('damaged')
    setDirection('out')
    setQuantity('')
    setNotes('')
    addModal.open()
  }

  const handleSave = () => {
    const qty = Number(quantity) || 0
    if (!productId || !branchId || qty <= 0) {
      toast.error('Select a product, branch, and enter a quantity > 0')
      return
    }
    const delta = direction === 'out' ? -qty : qty
    const created = createAdjustment({
      productId,
      branchId,
      reason,
      quantityDelta: delta,
      notes,
    })
    if (created) {
      toast.success(
        created.status === 'pending'
          ? 'Loss adjustment submitted for manager approval'
          : `Adjustment recorded (${delta > 0 ? `+${delta}` : delta})`,
      )
      addModal.close()
    }
  }

  const columns: Array<TableColumn<StockAdjustment>> = useMemo(
    () => [
      {
        key: 'warehouse',
        header: 'Warehouse',
        render: (a) => (
          <span className="text-grey-600 whitespace-nowrap">{a.warehouse}</span>
        ),
      },
      {
        key: 'store',
        header: 'Store',
        render: (a) => (
          <span className="text-grey-600 whitespace-nowrap">{a.store}</span>
        ),
      },
      {
        key: 'productName',
        header: 'Product Name',
        render: (a) => (
          <div className="flex items-center gap-2.5 min-w-44">
            <div className="size-9 rounded-control bg-light-500 border border-secondary-soft flex items-center justify-center shrink-0 overflow-hidden">
              {a.productImage ? (
                <Image
                  src={a.productImage}
                  alt={a.productName}
                  containerClassName="size-full"
                  className="size-full object-cover"
                />
              ) : (
                <Package className="size-4 text-grey-400" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-large font-medium text-grey-900 truncate">
                {a.productName}
              </p>
              <p className="text-small text-grey-500">
                {formatReasonLabel(a.reason)} ·{' '}
                <span
                  className={
                    a.quantityDelta > 0 ? 'text-success' : 'text-danger'
                  }
                >
                  {a.quantityDelta > 0 ? `+${a.quantityDelta}` : a.quantityDelta}
                </span>
              </p>
            </div>
          </div>
        ),
      },
      {
        key: 'date',
        header: 'Date',
        render: (a) => (
          <span className="text-grey-600 whitespace-nowrap">{a.date}</span>
        ),
      },
      {
        key: 'person',
        header: 'Person',
        render: (a) => (
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="size-7 rounded-full bg-primary-100 text-brand-primary text-small font-semibold flex items-center justify-center">
              {a.person.charAt(0).toUpperCase()}
            </span>
            <span className="text-grey-700">{a.person}</span>
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (a) => (
          <Badge variant={a.status === 'approved' ? 'success' : 'warning'}>
            {a.status === 'approved' ? 'Approved' : 'Pending'}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        stickyRight: true,
        className: 'text-right',
        render: (a) => (
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setNoteItem(a)}
              title="View note"
              className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:bg-light-500 flex items-center justify-center cursor-pointer transition-colors"
            >
              <FileText className="size-3.5" />
            </button>
            <PermissionGate permission="inventory:adjust">
              {a.status === 'pending' && (
                <button
                  type="button"
                  onClick={() => {
                    approveAdjustment(a.id)
                    toast.success(`Approved adjustment for ${a.productName}`)
                  }}
                  title="Approve loss adjustment"
                  className="size-8 rounded-control border border-success bg-success-soft text-success hover:bg-success hover:text-brand-white flex items-center justify-center cursor-pointer transition-colors"
                >
                  <CheckCircle2 className="size-3.5" />
                </button>
              )}
            </PermissionGate>
          </div>
        ),
      },
    ],
    [approveAdjustment],
  )

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Stock Adjustment"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Stock Adjustment' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            isExporting={isExporting}
            onRefresh={() => {
              setSearch('')
              setWarehouseFilter('all')
              toast.success('Stock adjustments refreshed')
            }}
            onExportPdf={async () => {
              setIsExporting(true)
              try {
                await exportToPdf({
                  filename: 'stock-adjustments',
                  title: 'Stock Adjustments',
                  columns: EXPORT_COLUMNS,
                  rows: filtered,
                })
                toast.success('Exported stock-adjustments.pdf')
              } finally {
                setIsExporting(false)
              }
            }}
            onExportExcel={async () => {
              setIsExporting(true)
              try {
                await exportToExcel({
                  filename: 'stock-adjustments',
                  sheetName: 'Stock Adjustments',
                  columns: EXPORT_COLUMNS,
                  rows: filtered,
                })
                toast.success('Exported stock-adjustments.xlsx')
              } finally {
                setIsExporting(false)
              }
            }}
          />
        }
        actions={
          <PermissionGate permission="inventory:adjust">
            <Button
              onClick={handleOpenAdd}
              leftIcon={<PlusCircle className="size-3.5" />}
            >
              Add Adjustment
            </Button>
          </PermissionGate>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(a) => a.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search adjustments"
        toolbarActions={
          <select
            aria-label="Filter by warehouse"
            value={warehouseFilter}
            onChange={(e) => setWarehouseFilter(e.target.value)}
            className="h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
          >
            <option value="all">Warehouse</option>
            {warehouses.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        }
      />

      <Modal
        isOpen={addModal.isOpen}
        onClose={addModal.close}
        title="Add Stock Adjustment"
        subtitle="Adjust stock for damaged, lost, or count correction reasons."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={addModal.close}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Adjustment</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <CreatableSelect
            label="Product"
            required
            allowCreate={false}
            options={activeProducts.map((p) => ({
              value: p.id,
              label: `${p.name} (${p.sku})`,
            }))}
            value={productId}
            onChange={setProductId}
          />
          <CreatableSelect
            label="Branch / Warehouse"
            required
            allowCreate={false}
            options={activeBranches.map((b) => ({
              value: b.id,
              label: b.name,
            }))}
            value={branchId}
            onChange={setBranchId}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <CreatableSelect
              label="Reason"
              required
              placeholder="Select or type reason..."
              options={REASON_OPTIONS}
              value={reason}
              onChange={(val) => setReason(val as AdjustmentReason)}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-medium font-medium text-grey-900">
                Type
              </label>
              <select
                value={direction}
                onChange={(e) => setDirection(e.target.value as 'in' | 'out')}
                className="h-10 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary"
              >
                <option value="out">Subtract (-)</option>
                <option value="in">Add (+)</option>
              </select>
            </div>
            <Input
              label="Quantity"
              required
              type="number"
              min="1"
              placeholder="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
          <Input
            label="Notes / Reason Details"
            placeholder="Explain why stock is being adjusted"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(noteItem)}
        onClose={() => setNoteItem(null)}
        title="Adjustment Details"
        size="md"
        footer={
          <Button variant="secondary" onClick={() => setNoteItem(null)}>
            Close
          </Button>
        }
      >
        {noteItem && (
          <div className="flex flex-col gap-2 text-medium text-grey-700">
            <p>
              <strong className="text-grey-900">Product:</strong>{' '}
              {noteItem.productName} ({noteItem.sku})
            </p>
            <p>
              <strong className="text-grey-900">Reason:</strong>{' '}
              {formatReasonLabel(noteItem.reason)} (
              {noteItem.quantityDelta > 0
                ? `+${noteItem.quantityDelta}`
                : noteItem.quantityDelta}
              )
            </p>
            <p>
              <strong className="text-grey-900">Warehouse:</strong>{' '}
              {noteItem.warehouse}
            </p>
            <p>
              <strong className="text-grey-900">Recorded by:</strong>{' '}
              {noteItem.person} on {noteItem.date}
            </p>
            <p>
              <strong className="text-grey-900">Notes:</strong>{' '}
              {noteItem.notes || 'No notes provided.'}
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default StockAdjustmentPage
