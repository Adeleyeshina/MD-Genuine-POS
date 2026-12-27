import { Archive, Edit, Eye, Package } from 'lucide-react'
import type { TableColumn } from '@/components/shared/DataTable'
import Image from '@/components/ui/Image'
import type { ExportColumn } from '@/lib/export'
import { formatCurrency } from '@/lib/formatters'
import { PermissionGate } from '@/modules/auth'
import type { Product } from '../types/product'

interface ProductColumnsActions {
  onView: (product: Product) => void
  onEdit: (product: Product) => void
  onArchive: (product: Product) => void
}

export const PRODUCT_EXPORT_COLUMNS: Array<ExportColumn<Product>> = [
  { header: 'SKU', value: (p) => p.sku },
  { header: 'Product Name', value: (p) => p.name },
  { header: 'Category', value: (p) => p.category },
  { header: 'Brand', value: (p) => p.brand },
  { header: 'Price', value: (p) => formatCurrency(p.price) },
  { header: 'Unit', value: (p) => p.unit },
  { header: 'Qty', value: (p) => p.qty },
  { header: 'Created By', value: (p) => p.createdBy },
]

export function getProductColumns({
  onView,
  onEdit,
  onArchive,
}: ProductColumnsActions): Array<TableColumn<Product>> {
  return [
    {
      key: 'sku',
      header: 'SKU',
      render: (item) => (
        <span className="text-grey-600 whitespace-nowrap">{item.sku}</span>
      ),
    },
    {
      key: 'name',
      header: 'Product Name',
      render: (item) => (
        <div className="flex items-center gap-2.5 min-w-40">
          <div className="size-9 rounded-control bg-light-500 border border-secondary-soft flex items-center justify-center shrink-0 overflow-hidden">
            {item.image ? (
              <Image
                src={item.image}
                alt={item.name}
                containerClassName="size-full"
                className="size-full object-cover"
              />
            ) : (
              <Package className="size-4 text-grey-400" />
            )}
          </div>
          <span className="text-large font-medium text-grey-900 truncate">
            {item.name}
          </span>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (item) => (
        <span className="text-grey-600 whitespace-nowrap">{item.category}</span>
      ),
    },
    {
      key: 'brand',
      header: 'Brand',
      render: (item) => (
        <span className="text-grey-600 whitespace-nowrap">{item.brand}</span>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      render: (item) => (
        <span className="text-grey-700 font-medium whitespace-nowrap">
          {formatCurrency(item.price)}
        </span>
      ),
    },
    {
      key: 'unit',
      header: 'Unit',
      render: (item) => (
        <span className="text-grey-600 whitespace-nowrap">{item.unit}</span>
      ),
    },
    {
      key: 'qty',
      header: 'Qty',
      render: (item) => (
        <span
          className={
            item.qty <= item.qtyAlert
              ? 'text-danger font-semibold'
              : 'text-grey-600'
          }
        >
          {item.qty}
        </span>
      ),
    },
    {
      key: 'createdBy',
      header: 'Created By',
      render: (item) => (
        <div className="flex items-center gap-2 min-w-28">
          <span className="size-7 rounded-control bg-primary-100 text-brand-primary text-small font-bold flex items-center justify-center shrink-0">
            {item.createdBy.charAt(0).toUpperCase()}
          </span>
          <span className="text-grey-700 truncate">{item.createdBy}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      stickyRight: true,
      className: 'text-right',
      render: (item) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => onView(item)}
            aria-label={`View ${item.name}`}
            title="View details"
            className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer transition-colors"
          >
            <Eye className="size-3.5" />
          </button>

          <PermissionGate permission="products:edit">
            <button
              type="button"
              onClick={() => onEdit(item)}
              aria-label={`Edit ${item.name}`}
              title="Edit product"
              className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer transition-colors"
            >
              <Edit className="size-3.5" />
            </button>
          </PermissionGate>

          <PermissionGate permission="products:delete">
            <button
              type="button"
              onClick={() => onArchive(item)}
              aria-label={`Archive ${item.name}`}
              title="Archive product"
              className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-danger hover:text-danger flex items-center justify-center cursor-pointer transition-colors"
            >
              <Archive className="size-3.5" />
            </button>
          </PermissionGate>
        </div>
      ),
    },
  ]
}
