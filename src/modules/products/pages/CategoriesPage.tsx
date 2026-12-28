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
import CategoryFormModal from '../components/CategoryFormModal'
import { useCatalogStore } from '../stores/catalogStore'
import type { Category } from '../types/catalog'

const EXPORT_COLUMNS: Array<ExportColumn<Category>> = [
  { header: 'Category', value: (c) => c.name },
  { header: 'Parent Category', value: (c) => c.parentName ?? 'Top-level' },
  { header: 'Slug', value: (c) => c.slug },
  { header: 'Created Date', value: (c) => c.createdAt },
  { header: 'Status', value: (c) => (c.isActive ? 'Active' : 'Inactive') },
]

const CategoriesPage = () => {
  const categories = useCatalogStore((s) => s.categories)
  const archiveCategory = useCatalogStore((s) => s.archiveCategory)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [statusFilter, setStatusFilter] = useState('all')
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [archivingCategory, setArchivingCategory] = useState<Category | null>(
    null,
  )
  const [isExporting, setIsExporting] = useState(false)
  const modal = useDisclosure()

  const filteredCategories = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return categories.filter((c) => {
      if (c.isArchived) return false
      if (statusFilter === 'active' && !c.isActive) return false
      if (statusFilter === 'inactive' && c.isActive) return false
      if (!query) return true
      return (
        c.name.toLowerCase().includes(query) ||
        c.slug.toLowerCase().includes(query) ||
        (c.parentName?.toLowerCase().includes(query) ?? false)
      )
    })
  }, [categories, debouncedSearch, statusFilter])

  const columns: Array<TableColumn<Category>> = useMemo(
    () => [
      {
        key: 'name',
        header: 'Category',
        render: (item) => (
          <span className="text-large font-semibold text-grey-900">
            {item.name}
          </span>
        ),
      },
      {
        key: 'parentName',
        header: 'Parent Category',
        render: (item) =>
          item.parentName ? (
            <Badge variant="info">{item.parentName}</Badge>
          ) : (
            <span className="text-grey-400">Top-level</span>
          ),
      },
      {
        key: 'slug',
        header: 'Slug',
        render: (item) => (
          <span className="text-grey-600 whitespace-nowrap">{item.slug}</span>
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
                  setEditingCategory(item)
                  modal.open()
                }}
                aria-label={`Edit ${item.name}`}
                title="Edit category"
                className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer transition-colors"
              >
                <Edit className="size-3.5" />
              </button>
            </PermissionGate>
            <PermissionGate permission="products:delete">
              <button
                type="button"
                onClick={() => setArchivingCategory(item)}
                aria-label={`Archive ${item.name}`}
                title="Archive category"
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
        title="Categories"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Products', to: '/products' },
          { label: 'Categories' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            isExporting={isExporting}
            onRefresh={() => {
              setSearch('')
              setStatusFilter('all')
              toast.success('Categories refreshed')
            }}
            onExportPdf={async () => {
              setIsExporting(true)
              try {
                await exportToPdf({
                  filename: 'categories',
                  title: 'Categories List',
                  columns: EXPORT_COLUMNS,
                  rows: filteredCategories,
                })
                toast.success('Exported categories.pdf')
              } finally {
                setIsExporting(false)
              }
            }}
            onExportExcel={async () => {
              setIsExporting(true)
              try {
                await exportToExcel({
                  filename: 'categories',
                  sheetName: 'Categories',
                  columns: EXPORT_COLUMNS,
                  rows: filteredCategories,
                })
                toast.success('Exported categories.xlsx')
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
                setEditingCategory(null)
                modal.open()
              }}
              leftIcon={<PlusCircle className="size-3.5" />}
            >
              Add Category
            </Button>
          </PermissionGate>
        }
      />

      <DataTable
        data={filteredCategories}
        columns={columns}
        keyExtractor={(c) => c.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search categories"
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

      <CategoryFormModal
        isOpen={modal.isOpen}
        category={editingCategory}
        onClose={modal.close}
      />

      <ConfirmDialog
        isOpen={Boolean(archivingCategory)}
        onClose={() => setArchivingCategory(null)}
        onConfirm={() => {
          if (!archivingCategory) return
          archiveCategory(archivingCategory.id)
          toast.success(`Archived "${archivingCategory.name}"`)
          setArchivingCategory(null)
        }}
        title="Archive Category"
        description={`Are you sure you want to archive "${archivingCategory?.name ?? ''}"?`}
        confirmLabel="Yes, Archive"
      />
    </div>
  )
}

export default CategoriesPage
