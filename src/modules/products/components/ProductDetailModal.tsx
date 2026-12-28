import { Package } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Image from '@/components/ui/Image'
import Modal from '@/components/ui/Modal'
import { formatCurrency } from '@/lib/formatters'
import type { Product } from '../types/product'

interface ProductDetailModalProps {
  product: Product | null
  onClose: () => void
}

const ProductDetailModal = ({ product, onClose }: ProductDetailModalProps) => {
  if (!product) return null

  const isLowStock = product.qty <= product.qtyAlert

  return (
    <Modal
      isOpen={Boolean(product)}
      onClose={onClose}
      size="lg"
      title={product.name}
      subtitle={`SKU: ${product.sku}`}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-col sm:flex-row gap-5">
        <div className="size-36 rounded-card border border-secondary-soft bg-light-500 flex items-center justify-center shrink-0 overflow-hidden">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              containerClassName="size-full"
              className="size-full object-cover"
            />
          ) : (
            <Package className="size-10 text-grey-400" />
          )}
        </div>

        <div className="flex-1 grid grid-cols-2 gap-3 text-large">
          <div>
            <p className="text-small text-grey-500">Category</p>
            <p className="font-semibold text-grey-900">{product.category}</p>
          </div>
          <div>
            <p className="text-small text-grey-500">Brand</p>
            <p className="font-semibold text-grey-900">{product.brand}</p>
          </div>
          <div>
            <p className="text-small text-grey-500">Retail Price</p>
            <p className="font-bold text-brand-primary">
              {formatCurrency(product.price)}
            </p>
          </div>
          {product.costPrice !== undefined && (
            <div>
              <p className="text-small text-grey-500">Cost Price</p>
              <p className="font-semibold text-grey-900">
                {formatCurrency(product.costPrice)}
              </p>
            </div>
          )}
          {product.wholesalePrice !== undefined && (
            <div>
              <p className="text-small text-grey-500">Wholesale Price</p>
              <p className="font-semibold text-grey-900">
                {formatCurrency(product.wholesalePrice)}
              </p>
            </div>
          )}
          {product.minPrice !== undefined && (
            <div>
              <p className="text-small text-grey-500">Minimum Price</p>
              <p className="font-semibold text-grey-900">
                {formatCurrency(product.minPrice)}
              </p>
            </div>
          )}
          {product.trackSerial && (
            <div>
              <p className="text-small text-grey-500">Serial Tracking</p>
              <Badge variant="info">Enabled</Badge>
            </div>
          )}
          <div>
            <p className="text-small text-grey-500">Stock Quantity</p>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-grey-900">
                {product.qty} {product.unit}
              </span>
              {isLowStock && <Badge variant="danger">Low Stock</Badge>}
            </div>
          </div>
          <div>
            <p className="text-small text-grey-500">Store</p>
            <p className="font-medium text-grey-800">{product.store}</p>
          </div>
          <div>
            <p className="text-small text-grey-500">Warehouse</p>
            <p className="font-medium text-grey-800">{product.warehouse}</p>
          </div>
          <div className="col-span-2">
            <p className="text-small text-grey-500">Created By</p>
            <p className="font-medium text-grey-800">{product.createdBy}</p>
          </div>
        </div>
      </div>
    </Modal>
  )
}

export default ProductDetailModal
