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
import UnitFormModal from '../components/UnitFormModal'
import { useCatalogStore } from '../stores/catalogStore'
import { useProductStore } from '../stores/productStore'
import type { Unit } from '../types/catalog'

const EXPORT_COLUMNS: Array<ExportColumn<Unit & { productCount: number }>> = [
  { header: 'Unit', value: (u) => u.name },
  { header: 'Short Name', value: (u) => u.shortName },
  { header: 'No of Products', value: (u) => u.productCount },
  { header: 'Created Date', value: (u) => u.createdAt },
  { header: 'Status', value: (u) => (u.isActive ? 'Active' : 'Inactive') },
]

const UnitsPage = () => {
  const units = useCatalogStore((s) => s.units)
  const archiveUnit = useCatalogStore((s) => s.archiveUnit)
  const products = useProductStore((s) => s.products)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [statusFilter, setStatusFilter] = useState('all')
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null)
  const [archivingUnit, setArchivingUnit] = useState<Unit | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const modal = useDisclosure()

  const productCountByUnit = useMemo(() => {
    const counts = new Map<string, number>()
    for (const p of products) {
      if (p.isArchived) continue
      const key = p.unit.trim().toLowerCase()
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return counts
  }, [products])

  const filteredUnits = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return units
      .filter((u) => {
        if (u.isArchived) return false
        if (statusFilter === 'active' && !u.isActive) return false
        if (statusFilter === 'inactive' && u.isActive) return false
        if (!query) return true
        return (
          u.name.toLowerCase().includes(query) ||
          u.shortName.toLowerCase().includes(query)
        )
      })
      .map((u) => ({
        ...u,
        productCount:
          (productCountByUnit.get(u.name.trim().toLowerCase()) ?? 0) +
          (u.shortName.trim().toLowerCase() !== u.name.trim().toLowerCase()
            ? (productCountByUnit.get(u.shortName.trim().toLowerCase()) ?? 0)
            : 0),
      }))
  }, [units, debouncedSearch, statusFilter, productCountByUnit])

  const columns: Array<TableColumn<Unit & { productCount: number }>> = useMemo(
    () => [
      {
        key: 'name',
        header: 'Unit',
        render: (item) => (
          <span className="text-large font-semibold text-grey-900">
            {item.name}
          </span>
        ),
      },
      {
        key: 'shortName',
        header: 'Short Name',
        render: (item) => (
          <span className="text-grey-700 font-medium">{item.shortName}</span>
        ),
      },
      {
        key: 'productCount',
        header: 'No of Products',
        render: (item) => (
          <span className="text-grey-700 whitespace-nowrap">
            {item.productCount}
          </span>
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
                  setEditingUnit(item)
                  modal.open()
                }}
                aria-label={`Edit ${item.name}`}
                title="Edit unit"
                className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer transition-colors"
              >
                <Edit className="size-3.5" />
              </button>
            </PermissionGate>
            <PermissionGate permission="products:delete">
              <button
                type="button"
                onClick={() => setArchivingUnit(item)}
                aria-label={`Archive ${item.name}`}
                title="Archive unit"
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
        title="Units"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Products', to: '/products' },
          { label: 'Units' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            isExporting={isExporting}
            onRefresh={() => {
              setSearch('')
              setStatusFilter('all')
              toast.success('Units refreshed')
            }}
            onExportPdf={async () => {
              setIsExporting(true)
              try {
                await exportToPdf({
                  filename: 'units',
                  title: 'Units List',
                  columns: EXPORT_COLUMNS,
                  rows: filteredUnits,
                })
                toast.success('Exported units.pdf')
              } finally {
                setIsExporting(false)
              }
            }}
            onExportExcel={async () => {
              setIsExporting(true)
              try {
                await exportToExcel({
                  filename: 'units',
                  sheetName: 'Units',
                  columns: EXPORT_COLUMNS,
                  rows: filteredUnits,
                })
                toast.success('Exported units.xlsx')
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
                setEditingUnit(null)
                modal.open()
              }}
              leftIcon={<PlusCircle className="size-3.5" />}
            >
              Add Unit
            </Button>
          </PermissionGate>
        }
      />

      <DataTable
        data={filteredUnits}
        columns={columns}
        keyExtractor={(u) => u.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search units"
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

      <UnitFormModal
        isOpen={modal.isOpen}
        unit={editingUnit}
        onClose={modal.close}
      />

      <ConfirmDialog
        isOpen={Boolean(archivingUnit)}
        onClose={() => setArchivingUnit(null)}
        onConfirm={() => {
          if (!archivingUnit) return
          archiveUnit(archivingUnit.id)
          toast.success(`Archived "${archivingUnit.name}"`)
          setArchivingUnit(null)
        }}
        title="Archive Unit"
        description={`Are you sure you want to archive "${archivingUnit?.name ?? ''}"?`}
        confirmLabel="Yes, Archive"
      />
    </div>
  )
}

export default UnitsPage
