import { Banknote, CheckCircle2, PlusCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import DataTable, { type TableColumn } from '@/components/shared/DataTable'
import PageHeader from '@/components/shared/PageHeader'
import TableUtilityActions from '@/components/shared/TableUtilityActions'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { useDebounce } from '@/hooks/useDebounce'
import { useDisclosure } from '@/hooks/useDisclosure'
import { exportToExcel, exportToPdf, type ExportColumn } from '@/lib/export'
import { formatCurrency } from '@/lib/formatters'
import { PermissionGate } from '@/modules/auth'
import { useBusinessStore } from '@/modules/settings'
import CreatePurchaseModal from '../components/CreatePurchaseModal'
import SupplierPaymentModal from '../components/SupplierPaymentModal'
import { usePurchasesStore } from '../stores/purchasesStore'
import type { Purchase } from '../types/purchases'

const EXPORT_COLUMNS: Array<ExportColumn<Purchase>> = [
  { header: 'Reference', value: (p) => p.reference },
  { header: 'Supplier', value: (p) => p.supplierName },
  { header: 'Branch', value: (p) => p.branchName },
  { header: 'Date', value: (p) => p.date },
  { header: 'Total (₦)', value: (p) => formatCurrency(p.totalAmount) },
  { header: 'Paid (₦)', value: (p) => formatCurrency(p.paidAmount) },
  {
    header: 'Balance (₦)',
    value: (p) => formatCurrency(Math.max(0, p.totalAmount - p.paidAmount)),
  },
  { header: 'Status', value: (p) => p.status },
]

const PurchasesPage = () => {
  const purchases = usePurchasesStore((s) => s.purchases)
  const suppliers = usePurchasesStore((s) => s.suppliers)
  const receivePurchase = usePurchasesStore((s) => s.receivePurchase)
  const activeBranchId = useBusinessStore((s) => s.activeBranchId)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [statusFilter, setStatusFilter] = useState('all')
  const [payingPurchase, setPayingPurchase] = useState<Purchase | null>(null)
  const [isExporting, setIsExporting] = useState(false)

  const createModal = useDisclosure()
  const paymentModal = useDisclosure()

  const filteredPurchases = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return purchases.filter((p) => {
      if (activeBranchId !== 'all' && p.branchId !== activeBranchId) {
        return false
      }
      if (statusFilter !== 'all' && p.status !== statusFilter) return false
      if (!query) return true
      return (
        p.reference.toLowerCase().includes(query) ||
        p.supplierName.toLowerCase().includes(query) ||
        p.branchName.toLowerCase().includes(query)
      )
    })
  }, [purchases, activeBranchId, statusFilter, debouncedSearch])

  const columns: Array<TableColumn<Purchase>> = useMemo(
    () => [
      {
        key: 'reference',
        header: 'Reference',
        render: (p) => (
          <span className="font-medium text-grey-900 whitespace-nowrap">
            {p.reference}
          </span>
        ),
      },
      {
        key: 'supplierName',
        header: 'Supplier',
        render: (p) => (
          <span className="text-grey-700 whitespace-nowrap">
            {p.supplierName}
          </span>
        ),
      },
      {
        key: 'branchName',
        header: 'Branch',
        render: (p) => (
          <span className="text-grey-600 whitespace-nowrap">
            {p.branchName}
          </span>
        ),
      },
      {
        key: 'date',
        header: 'Date',
        render: (p) => (
          <span className="text-grey-600 whitespace-nowrap">{p.date}</span>
        ),
      },
      {
        key: 'total',
        header: 'Total',
        render: (p) => (
          <span className="font-medium text-grey-900 whitespace-nowrap">
            {formatCurrency(p.totalAmount)}
          </span>
        ),
      },
      {
        key: 'balance',
        header: 'Balance',
        render: (p) => {
          const bal = Math.max(0, p.totalAmount - p.paidAmount)
          return (
            <span
              className={`font-medium whitespace-nowrap ${
                bal > 0 ? 'text-danger' : 'text-success'
              }`}
            >
              {formatCurrency(bal)}
            </span>
          )
        },
      },
      {
        key: 'status',
        header: 'Status',
        render: (p) => (
          <Badge variant={p.status === 'received' ? 'success' : 'warning'}>
            {p.status === 'received' ? 'Received' : 'Pending'}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        stickyRight: true,
        className: 'text-right',
        render: (p) => {
          const bal = Math.max(0, p.totalAmount - p.paidAmount)
          return (
            <div className="flex items-center justify-end gap-1.5">
              <PermissionGate permission="purchases:manage">
                {p.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => {
                      const ok = receivePurchase(p.id)
                      if (ok) {
                        toast.success(
                          `Received ${p.reference} into stock ledger`,
                        )
                      }
                    }}
                    title="Receive stock into ledger"
                    className="h-8 rounded-control border border-success bg-success-soft text-success hover:bg-success hover:text-brand-white px-2.5 text-small font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    Receive
                  </button>
                )}
                {bal > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPayingPurchase(p)
                      paymentModal.open()
                    }}
                    title="Record payment"
                    className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-teal hover:text-teal flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Banknote className="size-3.5" />
                  </button>
                )}
              </PermissionGate>
            </div>
          )
        },
      },
    ],
    [paymentModal, receivePurchase],
  )

  const payingSupplier = payingPurchase
    ? (suppliers.find((s) => s.id === payingPurchase.supplierId) ?? null)
    : null

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Purchases"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Purchases' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            isExporting={isExporting}
            onRefresh={() => {
              setSearch('')
              setStatusFilter('all')
              toast.success('Purchases refreshed')
            }}
            onExportPdf={async () => {
              setIsExporting(true)
              try {
                await exportToPdf({
                  filename: 'purchases',
                  title: 'Purchase Orders',
                  columns: EXPORT_COLUMNS,
                  rows: filteredPurchases,
                })
                toast.success('Exported purchases.pdf')
              } finally {
                setIsExporting(false)
              }
            }}
            onExportExcel={async () => {
              setIsExporting(true)
              try {
                await exportToExcel({
                  filename: 'purchases',
                  sheetName: 'Purchases',
                  columns: EXPORT_COLUMNS,
                  rows: filteredPurchases,
                })
                toast.success('Exported purchases.xlsx')
              } finally {
                setIsExporting(false)
              }
            }}
          />
        }
        actions={
          <PermissionGate permission="purchases:manage">
            <Button
              onClick={createModal.open}
              leftIcon={<PlusCircle className="size-3.5" />}
            >
              Add Purchase
            </Button>
          </PermissionGate>
        }
      />

      <DataTable
        data={filteredPurchases}
        columns={columns}
        keyExtractor={(p) => p.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by reference or supplier"
        toolbarActions={
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="received">Received</option>
          </select>
        }
      />

      {createModal.isOpen && (
        <CreatePurchaseModal
          isOpen={createModal.isOpen}
          onClose={createModal.close}
        />
      )}

      {paymentModal.isOpen && payingPurchase && (
        <SupplierPaymentModal
          key={payingPurchase.id}
          isOpen={paymentModal.isOpen}
          supplier={payingSupplier}
          purchaseId={payingPurchase.id}
          defaultAmount={Math.max(
            0,
            payingPurchase.totalAmount - payingPurchase.paidAmount,
          )}
          onClose={() => {
            setPayingPurchase(null)
            paymentModal.close()
          }}
        />
      )}
    </div>
  )
}

export default PurchasesPage
