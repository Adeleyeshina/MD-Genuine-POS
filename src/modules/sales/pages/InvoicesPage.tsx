import { Eye } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import DataTable, { type TableColumn } from '@/components/shared/DataTable'
import PageHeader from '@/components/shared/PageHeader'
import TableUtilityActions from '@/components/shared/TableUtilityActions'
import Badge from '@/components/ui/Badge'
import { useDebounce } from '@/hooks/useDebounce'
import { exportToExcel, exportToPdf, type ExportColumn } from '@/lib/export'
import { formatCurrency } from '@/lib/formatters'
import { ReceiptModal, type SaleRecord, usePosStore } from '@/modules/pos'

const EXPORT_COLUMNS: Array<ExportColumn<SaleRecord>> = [
  { header: 'Invoice No', value: (s) => s.reference },
  { header: 'Customer', value: (s) => s.customerName },
  { header: 'Paid (₦)', value: (s) => formatCurrency(s.amountPaid) },
  { header: 'Due (₦)', value: (s) => formatCurrency(s.debtAdded) },
  { header: 'Total (₦)', value: (s) => formatCurrency(s.grandTotal) },
  {
    header: 'Payment Status',
    value: (s) => (s.debtAdded > 0 ? 'Partial / Due' : 'Paid'),
  },
]

const InvoicesPage = () => {
  const sales = usePosStore((s) => s.sales)
  const incrementReprint = usePosStore((s) => s.incrementReprint)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [activeReceipt, setActiveReceipt] = useState<SaleRecord | null>(null)
  const [isExporting, setIsExporting] = useState(false)

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase()
    return sales.filter((s) => {
      if (s.isVoided) return false
      if (!q) return true
      return (
        s.reference.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q)
      )
    })
  }, [sales, debouncedSearch])

  const columns: Array<TableColumn<SaleRecord>> = useMemo(
    () => [
      {
        key: 'reference',
        header: 'Invoice No',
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
        key: 'date',
        header: 'Issued Date',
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
        key: 'grandTotal',
        header: 'Amount',
        render: (s) => (
          <span className="font-semibold text-grey-900 whitespace-nowrap">
            {formatCurrency(s.grandTotal)}
          </span>
        ),
      },
      {
        key: 'debtAdded',
        header: 'Due',
        render: (s) => (
          <span
            className={`font-medium whitespace-nowrap ${
              s.debtAdded > 0 ? 'text-danger' : 'text-grey-500'
            }`}
          >
            {formatCurrency(s.debtAdded)}
          </span>
        ),
      },
      {
        key: 'paymentStatus',
        header: 'Status',
        render: (s) => (
          <Badge variant={s.debtAdded > 0 ? 'warning' : 'success'}>
            {s.debtAdded > 0 ? 'Unpaid / Credit' : 'Paid'}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        stickyRight: true,
        className: 'text-right',
        render: (s) => (
          <button
            type="button"
            onClick={() => setActiveReceipt(s)}
            title="View invoice"
            className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-brand-primary hover:text-brand-primary inline-flex items-center justify-center cursor-pointer"
          >
            <Eye className="size-3.5" />
          </button>
        ),
      },
    ],
    [],
  )

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Invoices"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Invoices' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            isExporting={isExporting}
            onRefresh={() => {
              setSearch('')
              toast.success('Invoices refreshed')
            }}
            onExportPdf={async () => {
              setIsExporting(true)
              try {
                await exportToPdf({
                  filename: 'invoices',
                  title: 'Invoices',
                  columns: EXPORT_COLUMNS,
                  rows: filtered,
                })
                toast.success('Exported invoices.pdf')
              } finally {
                setIsExporting(false)
              }
            }}
            onExportExcel={async () => {
              setIsExporting(true)
              try {
                await exportToExcel({
                  filename: 'invoices',
                  sheetName: 'Invoices',
                  columns: EXPORT_COLUMNS,
                  rows: filtered,
                })
                toast.success('Exported invoices.xlsx')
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
        searchPlaceholder="Search invoices"
        emptyTitle="No invoices yet"
        emptyDescription="Invoices generated from completed sales will appear here."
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
    </div>
  )
}

export default InvoicesPage
