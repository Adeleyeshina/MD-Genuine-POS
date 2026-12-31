import { Ban, Printer } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import DataTable, { type TableColumn } from '@/components/shared/DataTable'
import PageHeader from '@/components/shared/PageHeader'
import TableUtilityActions from '@/components/shared/TableUtilityActions'
import Badge from '@/components/ui/Badge'
import { useDebounce } from '@/hooks/useDebounce'
import { exportToExcel, exportToPdf, type ExportColumn } from '@/lib/export'
import { formatCurrency } from '@/lib/formatters'
import { PermissionGate } from '@/modules/auth'
import { ReceiptModal, type SaleRecord, usePosStore } from '@/modules/pos'
import { useBusinessStore } from '@/modules/settings'

const EXPORT_COLUMNS: Array<ExportColumn<SaleRecord>> = [
  { header: 'Reference', value: (s) => s.reference },
  { header: 'Customer', value: (s) => s.customerName },
  { header: 'Branch', value: (s) => s.branchName },
  {
    header: 'Date',
    value: (s) => new Date(s.createdAt).toLocaleDateString('en-NG'),
  },
  { header: 'Payment', value: (s) => s.paymentMethod.toUpperCase() },
  { header: 'Total (₦)', value: (s) => formatCurrency(s.grandTotal) },
  { header: 'Status', value: (s) => (s.isVoided ? 'Voided' : 'Completed') },
]

const SalesOrdersPage = () => {
  const sales = usePosStore((s) => s.sales)
  const voidSale = usePosStore((s) => s.voidSale)
  const incrementReprint = usePosStore((s) => s.incrementReprint)
  const activeBranchId = useBusinessStore((s) => s.activeBranchId)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [statusFilter, setStatusFilter] = useState('all')
  const [activeReceipt, setActiveReceipt] = useState<SaleRecord | null>(null)
  const [voidingSale, setVoidingSale] = useState<SaleRecord | null>(null)
  const [isExporting, setIsExporting] = useState(false)

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase()
    return sales.filter((s) => {
      if (activeBranchId !== 'all' && s.branchId !== activeBranchId) {
        return false
      }
      if (statusFilter === 'completed' && s.isVoided) return false
      if (statusFilter === 'voided' && !s.isVoided) return false
      if (!q) return true
      return (
        s.reference.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q) ||
        s.branchName.toLowerCase().includes(q) ||
        s.cashierName.toLowerCase().includes(q)
      )
    })
  }, [sales, activeBranchId, statusFilter, debouncedSearch])

  const columns: Array<TableColumn<SaleRecord>> = useMemo(
    () => [
      {
        key: 'reference',
        header: 'Reference',
        render: (s) => (
          <span className="font-semibold text-grey-900 whitespace-nowrap">
            {s.reference}
          </span>
        ),
      },
      {
        key: 'customerName',
        header: 'Customer',
        render: (s) => (
          <span className="text-grey-700 whitespace-nowrap">
            {s.customerName}
          </span>
        ),
      },
      {
        key: 'branchName',
        header: 'Branch',
        render: (s) => (
          <span className="text-grey-600 whitespace-nowrap">
            {s.branchName}
          </span>
        ),
      },
      {
        key: 'date',
        header: 'Date',
        render: (s) => (
          <span className="text-grey-600 whitespace-nowrap">
            {new Date(s.createdAt).toLocaleDateString('en-NG', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        ),
      },
      {
        key: 'paymentMethod',
        header: 'Payment',
        render: (s) => (
          <Badge variant="neutral">{s.paymentMethod.toUpperCase()}</Badge>
        ),
      },
      {
        key: 'grandTotal',
        header: 'Total',
        render: (s) => (
          <span className="font-semibold text-grey-900 whitespace-nowrap">
            {formatCurrency(s.grandTotal)}
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (s) => (
          <Badge variant={s.isVoided ? 'danger' : 'success'}>
            {s.isVoided ? 'Voided' : 'Completed'}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        stickyRight: true,
        className: 'text-right',
        render: (s) => (
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setActiveReceipt(s)}
              title="View / reprint receipt"
              className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer"
            >
              <Printer className="size-3.5" />
            </button>
            <PermissionGate permission="sales:refund">
              {!s.isVoided && (
                <button
                  type="button"
                  onClick={() => setVoidingSale(s)}
                  title="Void sale"
                  className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-danger hover:text-danger flex items-center justify-center cursor-pointer"
                >
                  <Ban className="size-3.5" />
                </button>
              )}
            </PermissionGate>
          </div>
        ),
      },
    ],
    [],
  )

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Sales Orders"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Sales Orders' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            isExporting={isExporting}
            onRefresh={() => {
              setSearch('')
              setStatusFilter('all')
              toast.success('Sales orders refreshed')
            }}
            onExportPdf={async () => {
              setIsExporting(true)
              try {
                await exportToPdf({
                  filename: 'sales-orders',
                  title: 'Sales Orders',
                  columns: EXPORT_COLUMNS,
                  rows: filtered,
                })
                toast.success('Exported sales-orders.pdf')
              } finally {
                setIsExporting(false)
              }
            }}
            onExportExcel={async () => {
              setIsExporting(true)
              try {
                await exportToExcel({
                  filename: 'sales-orders',
                  sheetName: 'Sales Orders',
                  columns: EXPORT_COLUMNS,
                  rows: filtered,
                })
                toast.success('Exported sales-orders.xlsx')
              } finally {
                setIsExporting(false)
              }
            }}
          />
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(s) => s.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by reference or customer"
        emptyTitle="No sales orders yet"
        emptyDescription="Completed POS sales will appear here automatically."
        toolbarActions={
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="voided">Voided</option>
          </select>
        }
      />

      <ReceiptModal
        sale={activeReceipt}
        onClose={() => setActiveReceipt(null)}
        onReprint={(saleId) => {
          incrementReprint(saleId)
          setActiveReceipt((prev) =>
            prev && prev.id === saleId
              ? { ...prev, reprintCount: prev.reprintCount + 1 }
              : prev,
          )
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(voidingSale)}
        onClose={() => setVoidingSale(null)}
        onConfirm={() => {
          if (!voidingSale) return
          voidSale(voidingSale.id, 'Voided from Sales Orders')
          toast.success(
            `Voided ${voidingSale.reference} — stock and debt reversed`,
          )
          setVoidingSale(null)
        }}
        title="Void Sale"
        description={`Void "${voidingSale?.reference ?? ''}"? Stock quantities will be returned to the ledger and any credit debt reversed.`}
        confirmLabel="Yes, Void Sale"
      />
    </div>
  )
}

export default SalesOrdersPage
