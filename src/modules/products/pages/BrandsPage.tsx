import { Archive, Edit, PlusCircle, Tag } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import DataTable, { type TableColumn } from '@/components/shared/DataTable'
import PageHeader from '@/components/shared/PageHeader'
import TableUtilityActions from '@/components/shared/TableUtilityActions'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Image from '@/components/ui/Image'
import { useDebounce } from '@/hooks/useDebounce'
import { useDisclosure } from '@/hooks/useDisclosure'
import { exportToExcel, exportToPdf, type ExportColumn } from '@/lib/export'
import { PermissionGate } from '@/modules/auth'
import BrandFormModal from '../components/BrandFormModal'
import { useCatalogStore } from '../stores/catalogStore'
import type { Brand } from '../types/catalog'

const EXPORT_COLUMNS: Array<ExportColumn<Brand>> = [
  { header: 'Brand', value: (b) => b.name },
  { header: 'Created Date', value: (b) => b.createdAt },
  { header: 'Status', value: (b) => (b.isActive ? 'Active' : 'Inactive') },
]

const BrandsPage = () => {
  const brands = useCatalogStore((s) => s.brands)
  const archiveBrand = useCatalogStore((s) => s.archiveBrand)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [statusFilter, setStatusFilter] = useState('all')
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null)
  const [archivingBrand, setArchivingBrand] = useState<Brand | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const modal = useDisclosure()

  const filteredBrands = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return brands.filter((b) => {
      if (b.isArchived) return false
      if (statusFilter === 'active' && !b.isActive) return false
      if (statusFilter === 'inactive' && b.isActive) return false
      if (!query) return true
      return b.name.toLowerCase().includes(query)
    })
  }, [brands, debouncedSearch, statusFilter])

  const columns: Array<TableColumn<Brand>> = useMemo(
    () => [
      {
        key: 'name',
        header: 'Brand',
        render: (item) => (
          <div className="flex items-center gap-2.5 min-w-44">
            <div className="size-9 rounded-control bg-light-500 border border-secondary-soft flex items-center justify-center shrink-0 overflow-hidden">
              {item.logo ? (
                <Image
                  src={item.logo}
                  alt={item.name}
                  containerClassName="size-full"
                  className="size-full object-contain"
                />
              ) : (
                <Tag className="size-4 text-grey-400" />
              )}
            </div>
            <span className="text-large font-semibold text-grey-900">
              {item.name}
            </span>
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
                  setEditingBrand(item)
                  modal.open()
                }}
                aria-label={`Edit ${item.name}`}
                title="Edit brand"
                className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer transition-colors"
              >
                <Edit className="size-3.5" />
              </button>
            </PermissionGate>
            <PermissionGate permission="products:delete">
              <button
                type="button"
                onClick={() => setArchivingBrand(item)}
                aria-label={`Archive ${item.name}`}
                title="Archive brand"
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
        title="Brands"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Products', to: '/products' },
          { label: 'Brands' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            isExporting={isExporting}
            onRefresh={() => {
              setSearch('')
              setStatusFilter('all')
              toast.success('Brands refreshed')
            }}
            onExportPdf={async () => {
              setIsExporting(true)
              try {
                await exportToPdf({
                  filename: 'brands',
                  title: 'Brands List',
                  columns: EXPORT_COLUMNS,
                  rows: filteredBrands,
                })
                toast.success('Exported brands.pdf')
              } finally {
                setIsExporting(false)
              }
            }}
            onExportExcel={async () => {
              setIsExporting(true)
              try {
                await exportToExcel({
                  filename: 'brands',
                  sheetName: 'Brands',
                  columns: EXPORT_COLUMNS,
                  rows: filteredBrands,
                })
                toast.success('Exported brands.xlsx')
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
                setEditingBrand(null)
                modal.open()
              }}
              leftIcon={<PlusCircle className="size-3.5" />}
            >
              Add Brand
            </Button>
          </PermissionGate>
        }
      />

      <DataTable
        data={filteredBrands}
        columns={columns}
        keyExtractor={(b) => b.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search brands"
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

      <BrandFormModal
        isOpen={modal.isOpen}
        brand={editingBrand}
        onClose={modal.close}
      />

      <ConfirmDialog
        isOpen={Boolean(archivingBrand)}
        onClose={() => setArchivingBrand(null)}
        onConfirm={() => {
          if (!archivingBrand) return
          archiveBrand(archivingBrand.id)
          toast.success(`Archived "${archivingBrand.name}"`)
          setArchivingBrand(null)
        }}
        title="Archive Brand"
        description={`Are you sure you want to archive "${archivingBrand?.name ?? ''}"?`}
        confirmLabel="Yes, Archive"
      />
    </div>
  )
}

export default BrandsPage
