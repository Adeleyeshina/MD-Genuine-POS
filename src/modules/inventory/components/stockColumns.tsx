import { ArrowDownLeft, ArrowUpRight, History, Package, Plus } from 'lucide-react'
import type { TableColumn } from '@/components/shared/DataTable'
import Badge from '@/components/ui/Badge'
import Image from '@/components/ui/Image'
import type { ExportColumn } from '@/lib/export'
import { formatCurrency } from '@/lib/formatters'
import { PermissionGate } from '@/modules/auth'
import type { Product } from '@/modules/products'
import { STOCK_MOVEMENT_META, type StockMovement } from '../types/stock'

interface BalanceColumnsActions {
  onAddOpeningStock: (product: Product) => void
  onViewMovements: (product: Product) => void
}

export const STOCK_BALANCE_EXPORT_COLUMNS: Array<ExportColumn<Product>> = [
  { header: 'SKU', value: (p) => p.sku },
  { header: 'Product Name', value: (p) => p.name },
  { header: 'Category', value: (p) => p.category },
  { header: 'Store', value: (p) => p.store },
  { header: 'Qty On Hand', value: (p) => p.qty },
  { header: 'Reorder Level', value: (p) => p.qtyAlert },
  {
    header: 'Stock Value (₦)',
    value: (p) => formatCurrency(p.qty * (p.costPrice ?? p.price)),
  },
]

export const STOCK_MOVEMENT_EXPORT_COLUMNS: Array<ExportColumn<StockMovement>> =
  [
    {
      header: 'Date',
      value: (m) => new Date(m.createdAt).toLocaleString('en-NG'),
    },
    { header: 'Reference', value: (m) => m.reference },
    { header: 'Product', value: (m) => m.productName },
    { header: 'SKU', value: (m) => m.sku },
    { header: 'Branch', value: (m) => m.branchName },
    { header: 'Type', value: (m) => STOCK_MOVEMENT_META[m.type].label },
    {
      header: 'Change',
      value: (m) =>
        m.quantityDelta > 0 ? `+${m.quantityDelta}` : String(m.quantityDelta),
    },
    { header: 'Before', value: (m) => m.previousQty },
    { header: 'After', value: (m) => m.newQty },
    { header: 'By', value: (m) => m.performedBy },
    { header: 'Reason', value: (m) => m.reason },
  ]

export function getStockBalanceColumns({
  onAddOpeningStock,
  onViewMovements,
}: BalanceColumnsActions): Array<TableColumn<Product>> {
  return [
    {
      key: 'name',
      header: 'Product',
      render: (item) => (
        <div className="flex items-center gap-2.5 min-w-44">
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
          <div className="min-w-0">
            <p className="text-large font-medium text-grey-900 truncate">
              {item.name}
            </p>
            <p className="text-small text-grey-500 truncate">{item.sku}</p>
          </div>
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
      key: 'store',
      header: 'Store / Warehouse',
      render: (item) => (
        <div className="whitespace-nowrap">
          <p className="text-medium text-grey-800">{item.store}</p>
          <p className="text-small text-grey-500">{item.warehouse}</p>
        </div>
      ),
    },
    {
      key: 'qty',
      header: 'Qty On Hand',
      render: (item) => (
        <span className="font-semibold text-grey-900 whitespace-nowrap">
          {item.qty} <span className="font-normal text-grey-500">{item.unit}</span>
        </span>
      ),
    },
    {
      key: 'qtyAlert',
      header: 'Reorder Level',
      render: (item) => (
        <span className="text-grey-600 whitespace-nowrap">{item.qtyAlert}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => {
        if (item.qty === 0) {
          return <Badge variant="danger">Out of Stock</Badge>
        }
        if (item.qty <= item.qtyAlert) {
          return <Badge variant="warning">Low Stock</Badge>
        }
        return <Badge variant="success">In Stock</Badge>
      },
    },
    {
      key: 'value',
      header: 'Stock Value',
      render: (item) => (
        <span className="font-medium text-grey-900 whitespace-nowrap">
          {formatCurrency(item.qty * (item.costPrice ?? item.price))}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (item) => (
        <div className="flex items-center gap-1.5">
          <PermissionGate permission="inventory:adjust">
            <button
              type="button"
              onClick={() => onAddOpeningStock(item)}
              title="Add opening stock"
              className="size-7 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:bg-primary-100 hover:text-brand-primary flex items-center justify-center cursor-pointer transition-colors"
            >
              <Plus className="size-3.5" />
            </button>
          </PermissionGate>
          <button
            type="button"
            onClick={() => onViewMovements(item)}
            title="View movements"
            className="size-7 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:bg-light-500 flex items-center justify-center cursor-pointer transition-colors"
          >
            <History className="size-3.5" />
          </button>
        </div>
      ),
    },
  ]
}

export function getStockMovementColumns(): Array<TableColumn<StockMovement>> {
  return [
    {
      key: 'createdAt',
      header: 'Date & Time',
      render: (m) => (
        <div className="whitespace-nowrap">
          <p className="text-medium text-grey-900">
            {new Date(m.createdAt).toLocaleDateString('en-NG', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </p>
          <p className="text-small text-grey-500">
            {new Date(m.createdAt).toLocaleTimeString('en-NG', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      ),
    },
    {
      key: 'product',
      header: 'Product',
      render: (m) => (
        <div className="min-w-40">
          <p className="text-medium font-medium text-grey-900 truncate">
            {m.productName}
          </p>
          <p className="text-small text-grey-500 truncate">{m.sku}</p>
        </div>
      ),
    },
    {
      key: 'branchName',
      header: 'Branch',
      render: (m) => (
        <span className="text-grey-600 whitespace-nowrap">{m.branchName}</span>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (m) => {
        const meta = STOCK_MOVEMENT_META[m.type]
        return <Badge variant={meta.badgeVariant}>{meta.label}</Badge>
      },
    },
    {
      key: 'delta',
      header: 'Change',
      render: (m) => {
        const isPos = m.quantityDelta > 0
        return (
          <span
            className={`inline-flex items-center gap-0.5 font-semibold whitespace-nowrap ${
              isPos ? 'text-success' : 'text-danger'
            }`}
          >
            {isPos ? (
              <ArrowDownLeft className="size-3.5" />
            ) : (
              <ArrowUpRight className="size-3.5" />
            )}
            {isPos ? `+${m.quantityDelta}` : m.quantityDelta}
          </span>
        )
      },
    },
    {
      key: 'balance',
      header: 'Before → After',
      render: (m) => (
        <span className="text-grey-700 whitespace-nowrap">
          {m.previousQty} <span className="text-grey-400">→</span>{' '}
          <span className="font-semibold text-grey-900">{m.newQty}</span>
        </span>
      ),
    },
    {
      key: 'reference',
      header: 'Reference',
      render: (m) => (
        <div className="whitespace-nowrap">
          <p className="text-medium text-grey-800">{m.reference}</p>
          <p className="text-small text-grey-500 max-w-48 truncate">
            {m.reason}
          </p>
        </div>
      ),
    },
    {
      key: 'performedBy',
      header: 'By',
      render: (m) => (
        <span className="text-grey-600 whitespace-nowrap">{m.performedBy}</span>
      ),
    },
  ]
}
