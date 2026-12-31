import { PlusCircle } from 'lucide-react'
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
import { formatCurrency } from '@/lib/formatters'
import { useProductStore } from '@/modules/products'
import { useBusinessStore } from '@/modules/settings'
import {
  type SalesReturn,
  useSalesExtrasStore,
} from '../stores/salesExtrasStore'

const EXPORT_COLUMNS: Array<ExportColumn<SalesReturn>> = [
  { header: 'Reference', value: (r) => r.reference },
  { header: 'Sale Ref', value: (r) => r.saleReference },
  { header: 'Customer', value: (r) => r.customerName },
  { header: 'Product', value: (r) => r.productName },
  { header: 'Qty', value: (r) => r.quantity },
  { header: 'Refund (₦)', value: (r) => formatCurrency(r.refundAmount) },
  { header: 'Reason', value: (r) => r.reason },
  { header: 'Date', value: (r) => r.date },
]

const SalesReturnsPage = () => {
  const returns = useSalesExtrasStore((s) => s.returns)
  const recordReturn = useSalesExtrasStore((s) => s.recordReturn)
  const products = useProductStore((s) => s.products)
  const branches = useBusinessStore((s) => s.branches)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [isExporting, setIsExporting] = useState(false)
  const modal = useDisclosure()

  const activeProducts = useMemo(
    () => products.filter((p) => !p.isArchived),
    [products],
  )
  const activeBranches = useMemo(
    () => branches.filter((b) => b.isActive),
    [branches],
  )

  const [saleReference, setSaleReference] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [branchId, setBranchId] = useState(activeBranches[0]?.id ?? '')
  const [productId, setProductId] = useState(activeProducts[0]?.id ?? '')
  const [qty, setQty] = useState('1')
  const [reason, setReason] = useState('Defective item')

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase()
    return returns.filter((r) => {
      if (!q) return true
      return (
        r.reference.toLowerCase().includes(q) ||
        r.saleReference.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.productName.toLowerCase().includes(q)
      )
    })
  }, [returns, debouncedSearch])

  const columns: Array<TableColumn<SalesReturn>> = useMemo(
    () => [
      {
        key: 'reference',
        header: 'Return Ref',
        render: (r) => (
          <span className="font-semibold text-grey-900 whitespace-nowrap">
            {r.reference}
          </span>
        ),
      },
      {
        key: 'saleReference',
        header: 'Sale Ref',
        render: (r) => (
          <span className="text-grey-700 whitespace-nowrap">
            {r.saleReference}
          </span>
        ),
      },
      {
        key: 'customerName',
        header: 'Customer',
        render: (r) => (
          <span className="text-grey-700 whitespace-nowrap">
            {r.customerName}
          </span>
        ),
      },
      {
        key: 'productName',
        header: 'Product',
        render: (r) => (
          <div className="whitespace-nowrap">
            <p className="text-medium font-medium text-grey-900">
              {r.productName}
            </p>
            <p className="text-small text-grey-500">
              Qty: {r.quantity} · {r.reason}
            </p>
          </div>
        ),
      },
      {
        key: 'refundAmount',
        header: 'Refund',
        render: (r) => (
          <span className="font-semibold text-danger whitespace-nowrap">
            {formatCurrency(r.refundAmount)}
          </span>
        ),
      },
      {
        key: 'date',
        header: 'Date',
        render: (r) => (
          <span className="text-grey-600 whitespace-nowrap">{r.date}</span>
        ),
      },
    ],
    [],
  )

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Sales Return"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Sales Return' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            isExporting={isExporting}
            onRefresh={() => {
              setSearch('')
              toast.success('Sales returns refreshed')
            }}
            onExportPdf={async () => {
              setIsExporting(true)
              try {
                await exportToPdf({
                  filename: 'sales-returns',
                  title: 'Sales Returns',
                  columns: EXPORT_COLUMNS,
                  rows: filtered,
                })
                toast.success('Exported sales-returns.pdf')
              } finally {
                setIsExporting(false)
              }
            }}
            onExportExcel={async () => {
              setIsExporting(true)
              try {
                await exportToExcel({
                  filename: 'sales-returns',
                  sheetName: 'Sales Returns',
                  columns: EXPORT_COLUMNS,
                  rows: filtered,
                })
                toast.success('Exported sales-returns.xlsx')
              } finally {
                setIsExporting(false)
              }
            }}
          />
        }
        actions={
          <Button
            onClick={modal.open}
            leftIcon={<PlusCircle className="size-3.5" />}
          >
            Add Return
          </Button>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(r) => r.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search returns"
      />

      <Modal
        isOpen={modal.isOpen}
        onClose={modal.close}
        title="Record Sales Return"
        subtitle="Automatically restores returned quantity back into the stock ledger."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={modal.close}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                const prod = activeProducts.find((p) => p.id === productId)
                const q = Number(qty) || 0
                if (!prod || q <= 0) {
                  toast.error('Select a product and enter quantity > 0')
                  return
                }
                const created = recordReturn({
                  saleReference,
                  customerName,
                  branchId,
                  productId: prod.id,
                  productName: prod.name,
                  sku: prod.sku,
                  quantity: q,
                  refundAmount: q * prod.price,
                  reason,
                })
                toast.success(
                  `Recorded return ${created.reference} — stock restored`,
                )
                modal.close()
              }}
            >
              Save Return
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Original Sale Ref"
              placeholder="e.g. INV-2026-10412"
              value={saleReference}
              onChange={(e) => setSaleReference(e.target.value)}
            />
            <Input
              label="Customer Name"
              placeholder="Walk In Customer"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>
          <CreatableSelect
            label="Branch"
            allowCreate={false}
            options={activeBranches.map((b) => ({
              value: b.id,
              label: b.name,
            }))}
            value={branchId}
            onChange={setBranchId}
          />
          <CreatableSelect
            label="Product"
            required
            allowCreate={false}
            options={activeProducts.map((p) => ({
              value: p.id,
              label: `${p.name} (${formatCurrency(p.price)})`,
            }))}
            value={productId}
            onChange={setProductId}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Quantity Returned"
              required
              type="number"
              min="1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
            <CreatableSelect
              label="Reason"
              options={[
                { label: 'Defective item', value: 'Defective item' },
                { label: 'Wrong size / item', value: 'Wrong size / item' },
                { label: 'Customer changed mind', value: 'Customer changed mind' },
              ]}
              value={reason}
              onChange={setReason}
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default SalesReturnsPage
