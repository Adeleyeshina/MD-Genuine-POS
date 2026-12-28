import { Archive, Edit, PlusCircle } from 'lucide-react'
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
import { PermissionGate } from '@/modules/auth'
import VariantAttributeFormModal from '../components/VariantAttributeFormModal'
import { useCatalogStore } from '../stores/catalogStore'
import type { VariantAttribute } from '../types/catalog'

const EXPORT_COLUMNS: Array<ExportColumn<VariantAttribute>> = [
  { header: 'Attribute', value: (v) => v.name },
  { header: 'Category', value: (v) => v.category },
  { header: 'Values', value: (v) => v.values.join(', ') },
  { header: 'Created Date', value: (v) => v.createdAt },
  { header: 'Status', value: (v) => (v.isActive ? 'Active' : 'Inactive') },
]

const VariantAttributesPage = () => {
  const variantAttributes = useCatalogStore((s) => s.variantAttributes)
  const archiveVariantAttribute = useCatalogStore(
    (s) => s.archiveVariantAttribute,
  )
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [statusFilter, setStatusFilter] = useState('all')
  const [editingAttr, setEditingAttr] = useState<VariantAttribute | null>(null)
  const [archivingAttr, setArchivingAttr] = useState<VariantAttribute | null>(
    null,
  )
  const [isExporting, setIsExporting] = useState(false)
  const modal = useDisclosure()

  const filteredAttributes = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return variantAttributes.filter((v) => {
      if (v.isArchived) return false
      if (statusFilter === 'active' && !v.isActive) return false
      if (statusFilter === 'inactive' && v.isActive) return false
      if (!query) return true
      return (
        v.name.toLowerCase().includes(query) ||
        v.category.toLowerCase().includes(query) ||
        v.values.some((val) => val.toLowerCase().includes(query))
      )
    })
  }, [variantAttributes, debouncedSearch, statusFilter])

  const columns: Array<TableColumn<VariantAttribute>> = useMemo(
    () => [
      {
        key: 'name',
        header: 'Attribute',
        render: (item) => (
          <span className="text-large font-semibold text-grey-900 whitespace-nowrap">
            {item.name}
          </span>
        ),
      },
      {
        key: 'category',
        header: 'Category',
        render: (item) => (
          <span className="text-grey-700 whitespace-nowrap">
            {item.category}
          </span>
        ),
      },
      {
        key: 'values',
        header: 'Values',
        render: (item) => (
          <div className="flex flex-wrap gap-1.5 min-w-48">
            {item.values.map((val) => (
              <span
                key={val}
                className="rounded-sm bg-primary-100 px-2 py-0.5 text-xsmall font-medium text-brand-primary"
              >
                {val}
              </span>
            ))}
          </div>
        ),
      },
      {
        key: 'createdAt',
        header: 'Created Date',
        render: (item) => (
          <span className="text-grey-600 whitespace-nowrap">
            {item.createdAt}
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (item) => (
          <Badge variant={item.isActive ? 'success' : 'neutral'}>
            {item.isActive ? 'Active' : 'Inactive'}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        stickyRight: true,
        className: 'text-right',
        render: (item) => (
          <div className="flex items-center justify-end gap-1.5">
            <PermissionGate permission="products:edit">
              <button
                type="button"
                onClick={() => {
                  setEditingAttr(item)
                  modal.open()
                }}
                aria-label={`Edit ${item.name}`}
                title="Edit attribute"
                className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer transition-colors"
              >
                <Edit className="size-3.5" />
              </button>
            </PermissionGate>
            <PermissionGate permission="products:delete">
              <button
                type="button"
                onClick={() => setArchivingAttr(item)}
                aria-label={`Archive ${item.name}`}
                title="Archive attribute"
                className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-danger hover:text-danger flex items-center justify-center cursor-pointer transition-colors"
              >
                <Archive className="size-3.5" />
              </button>
            </PermissionGate>
          </div>
        ),
      },
    ],
    [modal],
  )

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Variant Attributes"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Products', to: '/products' },
          { label: 'Variant Attributes' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            isExporting={isExporting}
            onRefresh={() => {
              setSearch('')
              setStatusFilter('all')
              toast.success('Attributes refreshed')
            }}
            onExportPdf={async () => {
              setIsExporting(true)
              try {
                await exportToPdf({
                  filename: 'variant-attributes',
                  title: 'Variant Attributes',
                  columns: EXPORT_COLUMNS,
                  rows: filteredAttributes,
                })
                toast.success('Exported variant-attributes.pdf')
              } finally {
                setIsExporting(false)
              }
            }}
            onExportExcel={async () => {
              setIsExporting(true)
              try {
                await exportToExcel({
                  filename: 'variant-attributes',
                  sheetName: 'Attributes',
                  columns: EXPORT_COLUMNS,
                  rows: filteredAttributes,
                })
                toast.success('Exported variant-attributes.xlsx')
              } finally {
                setIsExporting(false)
              }
            }}
          />
        }
        actions={
          <PermissionGate permission="products:create">
            <Button
              onClick={() => {
                setEditingAttr(null)
                modal.open()
              }}
              leftIcon={<PlusCircle className="size-3.5" />}
            >
              Add Attribute
            </Button>
          </PermissionGate>
        }
      />

      <DataTable
        data={filteredAttributes}
        columns={columns}
        keyExtractor={(v) => v.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search attributes or values"
        toolbarActions={
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        }
      />

      <VariantAttributeFormModal
        isOpen={modal.isOpen}
        attribute={editingAttr}
        onClose={modal.close}
      />

      <ConfirmDialog
        isOpen={Boolean(archivingAttr)}
        onClose={() => setArchivingAttr(null)}
        onConfirm={() => {
          if (!archivingAttr) return
          archiveVariantAttribute(archivingAttr.id)
          toast.success(`Archived "${archivingAttr.name}"`)
          setArchivingAttr(null)
        }}
        title="Archive Attribute"
        description={`Are you sure you want to archive "${archivingAttr?.name ?? ''}"?`}
        confirmLabel="Yes, Archive"
      />
    </div>
  )
}

export default VariantAttributesPage
