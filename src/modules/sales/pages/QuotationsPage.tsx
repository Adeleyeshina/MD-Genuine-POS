import { ArrowRightCircle, PlusCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import DataTable, { type TableColumn } from '@/components/shared/DataTable'
import PageHeader from '@/components/shared/PageHeader'
import TableUtilityActions from '@/components/shared/TableUtilityActions'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import CreatableSelect from '@/components/ui/CreatableSelect'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { useDebounce } from '@/hooks/useDebounce'
import { useDisclosure } from '@/hooks/useDisclosure'
import { exportToExcel, exportToPdf, type ExportColumn } from '@/lib/export'
import { formatCurrency } from '@/lib/formatters'
import { usePosStore } from '@/modules/pos'
import { useProductStore } from '@/modules/products'
import { useBusinessStore } from '@/modules/settings'
import {
  type Quotation,
  useSalesExtrasStore,
} from '../stores/salesExtrasStore'

const EXPORT_COLUMNS: Array<ExportColumn<Quotation>> = [
  { header: 'Reference', value: (q) => q.reference },
  { header: 'Customer', value: (q) => q.customerName },
  { header: 'Date', value: (q) => q.date },
  { header: 'Valid Until', value: (q) => q.validUntil },
  { header: 'Total (₦)', value: (q) => formatCurrency(q.totalAmount) },
  { header: 'Status', value: (q) => q.status },
]

const QuotationsPage = () => {
  const navigate = useNavigate()
  const quotations = useSalesExtrasStore((s) => s.quotations)
  const addQuotation = useSalesExtrasStore((s) => s.addQuotation)
  const markQuotationConverted = useSalesExtrasStore(
    (s) => s.markQuotationConverted,
  )
  const products = useProductStore((s) => s.products)
  const branches = useBusinessStore((s) => s.branches)
  const addToCart = usePosStore((s) => s.addToCart)
  const clearCart = usePosStore((s) => s.clearCart)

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

  const [customerName, setCustomerName] = useState('')
  const [branchId, setBranchId] = useState(activeBranches[0]?.id ?? '')
  const [productId, setProductId] = useState(activeProducts[0]?.id ?? '')
  const [qty, setQty] = useState('1')
  const [validUntil, setValidUntil] = useState('')
  const [notes, setNotes] = useState('')

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase()
    return quotations.filter((item) => {
      if (!q) return true
      return (
        item.reference.toLowerCase().includes(q) ||
        item.customerName.toLowerCase().includes(q)
      )
    })
  }, [quotations, debouncedSearch])

  const handleConvertToPos = (quote: Quotation) => {
    clearCart()
    for (const item of quote.items) {
      const prod = products.find((p) => p.id === item.productId)
      if (prod) {
        for (let i = 0; i < item.quantity; i += 1) {
          addToCart(prod)
        }
      }
    }
    markQuotationConverted(quote.id)
    toast.success(`Loaded ${quote.reference} into POS`)
    navigate('/pos')
  }

  const columns: Array<TableColumn<Quotation>> = useMemo(
    () => [
      {
        key: 'reference',
        header: 'Reference',
        render: (q) => (
          <span className="font-semibold text-grey-900 whitespace-nowrap">
            {q.reference}
          </span>
        ),
      },
      {
        key: 'customerName',
        header: 'Customer',
        render: (q) => (
          <span className="text-grey-700 whitespace-nowrap">
            {q.customerName}
          </span>
        ),
      },
      {
        key: 'date',
        header: 'Date',
        render: (q) => (
          <span className="text-grey-600 whitespace-nowrap">{q.date}</span>
        ),
      },
      {
        key: 'validUntil',
        header: 'Valid Until',
        render: (q) => (
          <span className="text-grey-600 whitespace-nowrap">
            {q.validUntil}
          </span>
        ),
      },
      {
        key: 'totalAmount',
        header: 'Total',
        render: (q) => (
          <span className="font-semibold text-grey-900 whitespace-nowrap">
            {formatCurrency(q.totalAmount)}
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (q) => (
          <Badge variant={q.status === 'converted' ? 'success' : 'info'}>
            {q.status === 'converted' ? 'Converted' : 'Open'}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        stickyRight: true,
        className: 'text-right',
        render: (q) =>
          q.status === 'open' ? (
            <button
              type="button"
              onClick={() => handleConvertToPos(q)}
              className="h-8 rounded-control border border-brand-primary bg-primary-100 text-brand-primary hover:bg-brand-primary hover:text-brand-white px-2.5 text-small font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <ArrowRightCircle className="size-3.5 shrink-0" />
              To POS
            </button>
          ) : null,
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [products],
  )

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Quotations"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Quotations' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            isExporting={isExporting}
            onRefresh={() => {
              setSearch('')
              toast.success('Quotations refreshed')
            }}
            onExportPdf={async () => {
              setIsExporting(true)
              try {
                await exportToPdf({
                  filename: 'quotations',
                  title: 'Quotations',
                  columns: EXPORT_COLUMNS,
                  rows: filtered,
                })
                toast.success('Exported quotations.pdf')
              } finally {
                setIsExporting(false)
              }
            }}
            onExportExcel={async () => {
              setIsExporting(true)
              try {
                await exportToExcel({
                  filename: 'quotations',
                  sheetName: 'Quotations',
                  columns: EXPORT_COLUMNS,
                  rows: filtered,
                })
                toast.success('Exported quotations.xlsx')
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
            Add Quotation
          </Button>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(q) => q.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search quotations"
      />

      <Modal
        isOpen={modal.isOpen}
        onClose={modal.close}
        title="New Quotation"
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
                const created = addQuotation({
                  customerName,
                  branchId,
                  validUntil,
                  items: [
                    {
                      productId: prod.id,
                      productName: prod.name,
                      sku: prod.sku,
                      quantity: q,
                      unitPrice: prod.price,
                    },
                  ],
                  notes,
                })
                toast.success(`Created quotation ${created.reference}`)
                modal.close()
              }}
            >
              Save Quotation
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Customer Name"
            placeholder="Walk In Customer"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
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
              label="Quantity"
              required
              type="number"
              min="1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
            <Input
              label="Valid Until"
              type="date"
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
            />
          </div>
          <Input
            label="Notes"
            placeholder="Optional quotation note"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  )
}

export default QuotationsPage
