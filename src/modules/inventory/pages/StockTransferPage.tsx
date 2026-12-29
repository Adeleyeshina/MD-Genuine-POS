import { Eye, Plus, PlusCircle, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import DataTable, { type TableColumn } from '@/components/shared/DataTable'
import PageHeader from '@/components/shared/PageHeader'
import TableUtilityActions from '@/components/shared/TableUtilityActions'
import Button from '@/components/ui/Button'
import CreatableSelect from '@/components/ui/CreatableSelect'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { useDebounce } from '@/hooks/useDebounce'
import { useDisclosure } from '@/hooks/useDisclosure'
import { exportToExcel, exportToPdf, type ExportColumn } from '@/lib/export'
import { PermissionGate } from '@/modules/auth'
import { useProductStore } from '@/modules/products'
import { useBusinessStore } from '@/modules/settings'
import {
  type StockTransfer,
  type TransferItem,
  useStockOpsStore,
} from '../stores/stockOpsStore'

const EXPORT_COLUMNS: Array<ExportColumn<StockTransfer>> = [
  { header: 'From Warehouse', value: (t) => t.fromWarehouse },
  { header: 'To Warehouse', value: (t) => t.toWarehouse },
  { header: 'No of Products', value: (t) => t.totalProducts },
  { header: 'Quantity Transferred', value: (t) => t.totalQuantity },
  { header: 'Reference Number', value: (t) => t.reference },
  { header: 'Date', value: (t) => t.date },
]

const StockTransferPage = () => {
  const transfers = useStockOpsStore((s) => s.transfers)
  const createTransfer = useStockOpsStore((s) => s.createTransfer)
  const products = useProductStore((s) => s.products)
  const branches = useBusinessStore((s) => s.branches)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [isExporting, setIsExporting] = useState(false)
  const [viewing, setViewing] = useState<StockTransfer | null>(null)

  const addModal = useDisclosure()
  const activeProducts = useMemo(
    () => products.filter((p) => !p.isArchived),
    [products],
  )
  const activeBranches = useMemo(
    () => branches.filter((b) => b.isActive),
    [branches],
  )

  const [fromBranchId, setFromBranchId] = useState('')
  const [toBranchId, setToBranchId] = useState('')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState<Array<TransferItem>>([])

  const filtered = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return transfers.filter((t) => {
      if (!query) return true
      return (
        t.fromWarehouse.toLowerCase().includes(query) ||
        t.toWarehouse.toLowerCase().includes(query) ||
        t.reference.toLowerCase().includes(query)
      )
    })
  }, [transfers, debouncedSearch])

  const productOptions = useMemo(
    () =>
      activeProducts.map((p) => ({
        value: p.id,
        label: `${p.name} (${p.sku})`,
      })),
    [activeProducts],
  )

  const handleOpenAdd = () => {
    setFromBranchId(activeBranches[0]?.id ?? '')
    setToBranchId(activeBranches[1]?.id ?? activeBranches[0]?.id ?? '')
    setNotes('')
    setItems(
      activeProducts[0]
        ? [
            {
              productId: activeProducts[0].id,
              productName: activeProducts[0].name,
              sku: activeProducts[0].sku,
              quantity: 1,
            },
          ]
        : [],
    )
    addModal.open()
  }

  const handleSave = () => {
    if (!fromBranchId || !toBranchId) {
      toast.error('Select both source and destination branches')
      return
    }
    if (fromBranchId === toBranchId) {
      toast.error('Source and destination branches must be different')
      return
    }
    const valid = items.filter((i) => i.quantity > 0)
    if (valid.length === 0) {
      toast.error('Add at least one item with quantity > 0')
      return
    }
    const created = createTransfer({
      fromBranchId,
      toBranchId,
      items: valid,
      notes,
    })
    if (created) {
      toast.success(`Completed stock transfer ${created.reference}`)
      addModal.close()
    }
  }

  const columns: Array<TableColumn<StockTransfer>> = useMemo(
    () => [
      {
        key: 'fromWarehouse',
        header: 'From Warehouse',
        render: (t) => (
          <span className="text-grey-700 whitespace-nowrap">
            {t.fromWarehouse}
          </span>
        ),
      },
      {
        key: 'toWarehouse',
        header: 'To Warehouse',
        render: (t) => (
          <span className="text-grey-700 whitespace-nowrap">
            {t.toWarehouse}
          </span>
        ),
      },
      {
        key: 'totalProducts',
        header: 'No of Products',
        render: (t) => (
          <span className="text-grey-700 whitespace-nowrap">
            {String(t.totalProducts).padStart(2, '0')}
          </span>
        ),
      },
      {
        key: 'totalQuantity',
        header: 'Quantity Transferred',
        render: (t) => (
          <span className="font-semibold text-grey-900 whitespace-nowrap">
            {String(t.totalQuantity).padStart(2, '0')}
          </span>
        ),
      },
      {
        key: 'reference',
        header: 'Reference Number',
        render: (t) => (
          <span className="text-grey-600 whitespace-nowrap">{t.reference}</span>
        ),
      },
      {
        key: 'date',
        header: 'Date',
        render: (t) => (
          <span className="text-grey-600 whitespace-nowrap">{t.date}</span>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        stickyRight: true,
        className: 'text-right',
        render: (t) => (
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setViewing(t)}
              title="View transfer"
              className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:bg-light-500 flex items-center justify-center cursor-pointer transition-colors"
            >
              <Eye className="size-3.5" />
            </button>
          </div>
        ),
      },
    ],
    [],
  )

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Stock Transfer"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Stock Transfer' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            isExporting={isExporting}
            onRefresh={() => {
              setSearch('')
              toast.success('Stock transfers refreshed')
            }}
            onExportPdf={async () => {
              setIsExporting(true)
              try {
                await exportToPdf({
                  filename: 'stock-transfers',
                  title: 'Stock Transfers',
                  columns: EXPORT_COLUMNS,
                  rows: filtered,
                })
                toast.success('Exported stock-transfers.pdf')
              } finally {
                setIsExporting(false)
              }
            }}
            onExportExcel={async () => {
              setIsExporting(true)
              try {
                await exportToExcel({
                  filename: 'stock-transfers',
                  sheetName: 'Stock Transfers',
                  columns: EXPORT_COLUMNS,
                  rows: filtered,
                })
                toast.success('Exported stock-transfers.xlsx')
              } finally {
                setIsExporting(false)
              }
            }}
          />
        }
        actions={
          <PermissionGate permission="inventory:transfer">
            <Button
              onClick={handleOpenAdd}
              leftIcon={<PlusCircle className="size-3.5" />}
            >
              Add Transfer
            </Button>
          </PermissionGate>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(t) => t.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search transfers"
      />

      <Modal
        isOpen={addModal.isOpen}
        onClose={addModal.close}
        title="Add Stock Transfer"
        subtitle="Creates paired Transfer Out and Transfer In entries in the stock ledger."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={addModal.close}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Complete Transfer</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CreatableSelect
              label="From Warehouse / Branch"
              required
              allowCreate={false}
              options={activeBranches.map((b) => ({
                value: b.id,
                label: b.name,
              }))}
              value={fromBranchId}
              onChange={setFromBranchId}
            />
            <CreatableSelect
              label="To Warehouse / Branch"
              required
              allowCreate={false}
              options={activeBranches.map((b) => ({
                value: b.id,
                label: b.name,
              }))}
              value={toBranchId}
              onChange={setToBranchId}
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-medium font-semibold text-grey-900">
                Items to Transfer
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Plus className="size-3.5" />}
                onClick={() => {
                  const first = activeProducts[0]
                  if (!first) return
                  setItems((prev) => [
                    ...prev,
                    {
                      productId: first.id,
                      productName: first.name,
                      sku: first.sku,
                      quantity: 1,
                    },
                  ])
                }}
              >
                Add Item
              </Button>
            </div>
            {items.map((row, idx) => (
              <div
                key={`${row.productId}-${idx}`}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end rounded-control border border-secondary-soft p-2.5"
              >
                <div className="sm:col-span-8">
                  <CreatableSelect
                    label="Product"
                    allowCreate={false}
                    options={productOptions}
                    value={row.productId}
                    onChange={(val) => {
                      const prod = activeProducts.find((p) => p.id === val)
                      if (!prod) return
                      setItems((prev) =>
                        prev.map((r, i) =>
                          i === idx
                            ? {
                                ...r,
                                productId: prod.id,
                                productName: prod.name,
                                sku: prod.sku,
                              }
                            : r,
                        ),
                      )
                    }}
                  />
                </div>
                <div className="sm:col-span-3">
                  <Input
                    label="Qty"
                    type="number"
                    min="1"
                    value={String(row.quantity)}
                    onChange={(e) => {
                      const q = Number(e.target.value) || 0
                      setItems((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, quantity: q } : r,
                        ),
                      )
                    }}
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    disabled={items.length === 1}
                    onClick={() =>
                      setItems((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="size-9 rounded-control border border-secondary-soft text-grey-600 hover:border-danger hover:text-danger disabled:opacity-40 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Input
            label="Notes"
            placeholder="Optional transfer note"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={`Transfer ${viewing?.reference ?? ''}`}
        size="md"
        footer={
          <Button variant="secondary" onClick={() => setViewing(null)}>
            Close
          </Button>
        }
      >
        {viewing && (
          <div className="flex flex-col gap-3 text-medium text-grey-700">
            <p>
              <strong className="text-grey-900">Route:</strong>{' '}
              {viewing.fromWarehouse} → {viewing.toWarehouse}
            </p>
            <p>
              <strong className="text-grey-900">Date:</strong> {viewing.date} ·{' '}
              <strong className="text-grey-900">By:</strong> {viewing.createdBy}
            </p>
            <div className="border-t border-secondary-soft pt-2">
              <p className="font-semibold text-grey-900 mb-1.5">Items</p>
              {viewing.items.map((item, idx) => (
                <div
                  key={`${item.productId}-${idx}`}
                  className="flex justify-between py-1 border-b border-secondary-soft/60 last:border-0"
                >
                  <span>
                    {item.productName}{' '}
                    <span className="text-grey-500">({item.sku})</span>
                  </span>
                  <span className="font-semibold text-grey-900">
                    {item.quantity}
                  </span>
                </div>
              ))}
            </div>
            {viewing.notes && (
              <p>
                <strong className="text-grey-900">Notes:</strong>{' '}
                {viewing.notes}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

export default StockTransferPage
