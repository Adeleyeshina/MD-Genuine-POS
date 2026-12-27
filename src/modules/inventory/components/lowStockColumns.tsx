import { Archive, Edit, Package } from 'lucide-react'
import type { TableColumn } from '@/components/shared/DataTable'
import Image from '@/components/ui/Image'
import type { ExportColumn } from '@/lib/export'
import { PermissionGate } from '@/modules/auth'
import type { Product } from '@/modules/products'

interface LowStockColumnsActions {
  onEdit: (product: Product) => void
  onArchive: (product: Product) => void
}

export const LOW_STOCK_EXPORT_COLUMNS: Array<ExportColumn<Product>> = [
  { header: 'Warehouse', value: (p) => p.warehouse },
  { header: 'Store', value: (p) => p.store },
  { header: 'Product Name', value: (p) => p.name },
  { header: 'Category', value: (p) => p.category },
  { header: 'SKU', value: (p) => p.sku },
  { header: 'Qty', value: (p) => p.qty },
  { header: 'Qty Alert', value: (p) => p.qtyAlert },
]

export function getLowStockColumns({
  onEdit,
  onArchive,
}: LowStockColumnsActions): Array<TableColumn<Product>> {
  return [
    {
      key: 'warehouse',
      header: 'Warehouse',
      render: (item) => (
        <span className="text-grey-600 whitespace-nowrap">
          {item.warehouse}
        </span>
      ),
    },
    {
      key: 'store',
      header: 'Store',
      render: (item) => (
        <span className="text-grey-600 whitespace-nowrap">{item.store}</span>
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
      key: 'sku',
      header: 'SKU',
      render: (item) => (
        <span className="text-grey-600 whitespace-nowrap">{item.sku}</span>
      ),
    },
    {
      key: 'qty',
      header: 'Qty',
      render: (item) => (
        <span className="text-danger font-semibold whitespace-nowrap">
          {item.qty}
        </span>
      ),
    },
    {
      key: 'qtyAlert',
      header: 'Qty Alert',
      render: (item) => (
        <span className="text-grey-600 whitespace-nowrap">
          {String(item.qtyAlert).padStart(2, '0')}
        </span>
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
              onClick={() => onEdit(item)}
              aria-label={`Edit ${item.name}`}
              title="Edit product stock"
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
