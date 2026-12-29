import { Archive, Banknote, Building2, Edit, PlusCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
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
import SupplierFormModal from '../components/SupplierFormModal'
import SupplierPaymentModal from '../components/SupplierPaymentModal'
import { usePurchasesStore } from '../stores/purchasesStore'
import type { Supplier } from '../types/purchases'

const EXPORT_COLUMNS: Array<ExportColumn<Supplier>> = [
  { header: 'Code', value: (s) => s.code },
  { header: 'Supplier', value: (s) => s.name },
  { header: 'Email', value: (s) => s.email },
  { header: 'Phone', value: (s) => s.phone },
  { header: 'Country', value: (s) => s.country },
  { header: 'Balance Owed (₦)', value: (s) => formatCurrency(s.balanceOwed) },
  { header: 'Status', value: (s) => (s.isActive ? 'Active' : 'Inactive') },
]

const SuppliersPage = () => {
  const suppliers = usePurchasesStore((s) => s.suppliers)
  const archiveSupplier = usePurchasesStore((s) => s.archiveSupplier)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [statusFilter, setStatusFilter] = useState('all')
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)
  const [payingSupplier, setPayingSupplier] = useState<Supplier | null>(null)
  const [archivingSupplier, setArchivingSupplier] = useState<Supplier | null>(
    null,
  )
  const [isExporting, setIsExporting] = useState(false)

  const formModal = useDisclosure()
  const paymentModal = useDisclosure()

  const filteredSuppliers = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return suppliers.filter((s) => {
      if (s.isArchived) return false
      if (statusFilter === 'active' && !s.isActive) return false
      if (statusFilter === 'inactive' && s.isActive) return false
      if (!query) return true
      return (
        s.code.toLowerCase().includes(query) ||
        s.name.toLowerCase().includes(query) ||
        s.email.toLowerCase().includes(query) ||
        s.phone.toLowerCase().includes(query) ||
        s.country.toLowerCase().includes(query)
      )
    })
  }, [suppliers, debouncedSearch, statusFilter])

  const columns: Array<TableColumn<Supplier>> = useMemo(
    () => [
      {
        key: 'code',
        header: 'Code',
        render: (s) => (
          <span className="text-grey-700 font-medium whitespace-nowrap">
            {s.code}
          </span>
        ),
      },
      {
        key: 'name',
        header: 'Supplier',
        render: (s) => (
          <div className="flex items-center gap-2.5 min-w-40">
            <div className="size-9 rounded-control bg-primary-100 text-brand-primary flex items-center justify-center shrink-0">
              <Building2 className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="text-large font-medium text-grey-900 truncate">
                {s.name}
              </p>
              {s.balanceOwed > 0 && (
                <p className="text-small text-danger truncate">
                  Owed: {formatCurrency(s.balanceOwed)}
                </p>
              )}
            </div>
          </div>
        ),
      },
      {
        key: 'email',
        header: 'Email',
        render: (s) => (
          <span className="text-grey-600 whitespace-nowrap">{s.email}</span>
        ),
      },
      {
        key: 'phone',
        header: 'Phone',
        render: (s) => (
          <span className="text-grey-600 whitespace-nowrap">{s.phone}</span>
        ),
      },
      {
        key: 'country',
        header: 'Country',
        render: (s) => (
          <span className="text-grey-600 whitespace-nowrap">{s.country}</span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (s) => (
          <Badge variant={s.isActive ? 'success' : 'neutral'}>
            {s.isActive ? 'Active' : 'Inactive'}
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
            <PermissionGate permission="purchases:manage">
              <button
                type="button"
                onClick={() => {
                  setPayingSupplier(s)
                  paymentModal.open()
                }}
                title="Record supplier payment"
                className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-teal hover:text-teal flex items-center justify-center cursor-pointer transition-colors"
              >
                <Banknote className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingSupplier(s)
                  formModal.open()
                }}
                title="Edit supplier"
                className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer transition-colors"
              >
                <Edit className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setArchivingSupplier(s)}
                title="Archive supplier"
                className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-danger hover:text-danger flex items-center justify-center cursor-pointer transition-colors"
              >
                <Archive className="size-3.5" />
              </button>
            </PermissionGate>
          </div>
        ),
      },
    ],
    [formModal, paymentModal],
  )

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Suppliers"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Suppliers' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            isExporting={isExporting}
            onRefresh={() => {
              setSearch('')
              setStatusFilter('all')
              toast.success('Suppliers refreshed')
            }}
            onExportPdf={async () => {
              setIsExporting(true)
              try {
                await exportToPdf({
                  filename: 'suppliers',
                  title: 'Suppliers List',
                  columns: EXPORT_COLUMNS,
                  rows: filteredSuppliers,
                })
                toast.success('Exported suppliers.pdf')
              } finally {
                setIsExporting(false)
              }
            }}
            onExportExcel={async () => {
              setIsExporting(true)
              try {
                await exportToExcel({
                  filename: 'suppliers',
                  sheetName: 'Suppliers',
                  columns: EXPORT_COLUMNS,
                  rows: filteredSuppliers,
                })
                toast.success('Exported suppliers.xlsx')
              } finally {
                setIsExporting(false)
              }
            }}
          />
        }
        actions={
          <PermissionGate permission="purchases:manage">
            <Button
              onClick={() => {
                setEditingSupplier(null)
                formModal.open()
              }}
              leftIcon={<PlusCircle className="size-3.5" />}
            >
              Add Supplier
            </Button>
          </PermissionGate>
        }
      />

      <DataTable
        data={filteredSuppliers}
        columns={columns}
        keyExtractor={(s) => s.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search suppliers"
        toolbarActions={
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
          >
            <option value="all">Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        }
      />

      {formModal.isOpen && (
        <SupplierFormModal
          key={editingSupplier?.id ?? 'new'}
          isOpen={formModal.isOpen}
          supplier={editingSupplier}
          onClose={formModal.close}
        />
      )}

      {paymentModal.isOpen && (
        <SupplierPaymentModal
          key={payingSupplier?.id ?? 'pay'}
          isOpen={paymentModal.isOpen}
          supplier={payingSupplier}
          onClose={paymentModal.close}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(archivingSupplier)}
        onClose={() => setArchivingSupplier(null)}
        onConfirm={() => {
          if (!archivingSupplier) return
          archiveSupplier(archivingSupplier.id)
          toast.success(`Archived "${archivingSupplier.name}"`)
          setArchivingSupplier(null)
        }}
        title="Archive Supplier"
        description={`Are you sure you want to archive "${archivingSupplier?.name ?? ''}"?`}
        confirmLabel="Yes, Archive"
      />
    </div>
  )
}

export default SuppliersPage
