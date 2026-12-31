import { Archive, Banknote, Edit, History, PlusCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import DataTable, { type TableColumn } from '@/components/shared/DataTable'
import PageHeader from '@/components/shared/PageHeader'
import TableUtilityActions from '@/components/shared/TableUtilityActions'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { useDebounce } from '@/hooks/useDebounce'
import { useDisclosure } from '@/hooks/useDisclosure'
import { exportToExcel, exportToPdf, type ExportColumn } from '@/lib/export'
import { formatCurrency } from '@/lib/formatters'
import { PermissionGate } from '@/modules/auth'
import CustomerFormModal from '../components/CustomerFormModal'
import CustomerLedgerModal from '../components/CustomerLedgerModal'
import { useCustomerStore } from '../stores/customerStore'
import type { Customer } from '../types/pos'

const EXPORT_COLUMNS: Array<ExportColumn<Customer>> = [
  { header: 'Code', value: (c) => c.code },
  { header: 'Customer', value: (c) => c.name },
  { header: 'Email', value: (c) => c.email },
  { header: 'Phone', value: (c) => c.phone },
  { header: 'Country', value: (c) => c.country },
  { header: 'Debt Balance (₦)', value: (c) => formatCurrency(c.debtBalance) },
  { header: 'Status', value: (c) => (c.isActive ? 'Active' : 'Inactive') },
]

const CustomersPage = () => {
  const customers = useCustomerStore((s) => s.customers)
  const archiveCustomer = useCustomerStore((s) => s.archiveCustomer)
  const adjustDebt = useCustomerStore((s) => s.adjustDebt)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [statusFilter, setStatusFilter] = useState('all')
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [archivingCustomer, setArchivingCustomer] = useState<Customer | null>(
    null,
  )
  const [repayingCustomer, setRepayingCustomer] = useState<Customer | null>(
    null,
  )
  const [ledgerCustomer, setLedgerCustomer] = useState<Customer | null>(null)
  const [repayAmount, setRepayAmount] = useState('')
  const [isExporting, setIsExporting] = useState(false)

  const formModal = useDisclosure()

  const filteredCustomers = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return customers.filter((c) => {
      if (c.isArchived) return false
      if (statusFilter === 'active' && !c.isActive) return false
      if (statusFilter === 'inactive' && c.isActive) return false
      if (!query) return true
      return (
        c.code.toLowerCase().includes(query) ||
        c.name.toLowerCase().includes(query) ||
        c.phone.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query) ||
        c.country.toLowerCase().includes(query)
      )
    })
  }, [customers, debouncedSearch, statusFilter])

  const columns: Array<TableColumn<Customer>> = useMemo(
    () => [
      {
        key: 'code',
        header: 'Code',
        render: (c) => (
          <span className="text-grey-700 font-medium whitespace-nowrap">
            {c.code}
          </span>
        ),
      },
      {
        key: 'name',
        header: 'Customer',
        render: (c) => (
          <div className="flex items-center gap-2.5 min-w-40">
            <span className="size-8 rounded-full bg-primary-100 text-brand-primary text-small font-semibold flex items-center justify-center shrink-0">
              {c.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-large font-medium text-grey-900 truncate">
                {c.name}
              </p>
              {c.debtBalance > 0 && (
                <p className="text-small text-danger truncate">
                  Debt: {formatCurrency(c.debtBalance)}
                </p>
              )}
            </div>
          </div>
        ),
      },
      {
        key: 'email',
        header: 'Email',
        render: (c) => (
          <span className="text-grey-600 whitespace-nowrap">{c.email}</span>
        ),
      },
      {
        key: 'phone',
        header: 'Phone',
        render: (c) => (
          <span className="text-grey-600 whitespace-nowrap">{c.phone}</span>
        ),
      },
      {
        key: 'country',
        header: 'Country',
        render: (c) => (
          <span className="text-grey-600 whitespace-nowrap">{c.country}</span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (c) => (
          <Badge variant={c.isActive ? 'success' : 'neutral'}>
            {c.isActive ? 'Active' : 'Inactive'}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        stickyRight: true,
        className: 'text-right',
        render: (c) => (
          <div className="flex items-center justify-end gap-1.5">
            {!c.isWalkIn && (
              <button
                type="button"
                onClick={() => setLedgerCustomer(c)}
                title="View debt ledger"
                className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-info hover:text-info flex items-center justify-center cursor-pointer transition-colors"
              >
                <History className="size-3.5" />
              </button>
            )}
            {c.debtBalance > 0 && (
              <button
                type="button"
                onClick={() => {
                  setRepayingCustomer(c)
                  setRepayAmount(String(c.debtBalance))
                }}
                title="Record debt payment"
                className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-teal hover:text-teal flex items-center justify-center cursor-pointer transition-colors"
              >
                <Banknote className="size-3.5" />
              </button>
            )}
            {!c.isWalkIn && (
              <PermissionGate permission="customers:view">
                <button
                  type="button"
                  onClick={() => {
                    setEditingCustomer(c)
                    formModal.open()
                  }}
                  title="Edit customer"
                  className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Edit className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setArchivingCustomer(c)}
                  title="Archive customer"
                  className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-danger hover:text-danger flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Archive className="size-3.5" />
                </button>
              </PermissionGate>
            )}
          </div>
        ),
      },
    ],
    [formModal],
  )

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Customers"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Customers' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            isExporting={isExporting}
            onRefresh={() => {
              setSearch('')
              setStatusFilter('all')
              toast.success('Customers refreshed')
            }}
            onExportPdf={async () => {
              setIsExporting(true)
              try {
                await exportToPdf({
                  filename: 'customers',
                  title: 'Customers List',
                  columns: EXPORT_COLUMNS,
                  rows: filteredCustomers,
                })
                toast.success('Exported customers.pdf')
              } finally {
                setIsExporting(false)
              }
            }}
            onExportExcel={async () => {
              setIsExporting(true)
              try {
                await exportToExcel({
                  filename: 'customers',
                  sheetName: 'Customers',
                  columns: EXPORT_COLUMNS,
                  rows: filteredCustomers,
                })
                toast.success('Exported customers.xlsx')
              } finally {
                setIsExporting(false)
              }
            }}
          />
        }
        actions={
          <Button
            onClick={() => {
              setEditingCustomer(null)
              formModal.open()
            }}
            leftIcon={<PlusCircle className="size-3.5" />}
          >
            Add Customer
          </Button>
        }
      />

      <DataTable
        data={filteredCustomers}
        columns={columns}
        keyExtractor={(c) => c.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, phone, or email"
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
        <CustomerFormModal
          key={editingCustomer?.id ?? 'new'}
          isOpen={formModal.isOpen}
          customer={editingCustomer}
          onClose={formModal.close}
        />
      )}

      <Modal
        isOpen={Boolean(repayingCustomer)}
        onClose={() => setRepayingCustomer(null)}
        title="Record Debt Payment"
        subtitle={
          repayingCustomer
            ? `${repayingCustomer.name} · Current Debt: ${formatCurrency(repayingCustomer.debtBalance)}`
            : undefined
        }
        size="md"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setRepayingCustomer(null)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!repayingCustomer) return
                const amt = Number(repayAmount) || 0
                if (amt <= 0) {
                  toast.error('Enter an amount greater than 0')
                  return
                }
                adjustDebt(repayingCustomer.id, -amt)
                toast.success(
                  `Recorded ${formatCurrency(amt)} payment from ${repayingCustomer.name}`,
                )
                setRepayingCustomer(null)
              }}
            >
              Save Payment
            </Button>
          </>
        }
      >
        <Input
          label="Payment Amount (₦)"
          required
          type="number"
          min="0"
          value={repayAmount}
          onChange={(e) => setRepayAmount(e.target.value)}
        />
      </Modal>

      <CustomerLedgerModal
        customer={ledgerCustomer}
        onClose={() => setLedgerCustomer(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(archivingCustomer)}
        onClose={() => setArchivingCustomer(null)}
        onConfirm={() => {
          if (!archivingCustomer) return
          archiveCustomer(archivingCustomer.id)
          toast.success(`Archived "${archivingCustomer.name}"`)
          setArchivingCustomer(null)
        }}
        title="Archive Customer"
        description={`Are you sure you want to archive "${archivingCustomer?.name ?? ''}"?`}
        confirmLabel="Yes, Archive"
      />
    </div>
  )
}

export default CustomersPage
