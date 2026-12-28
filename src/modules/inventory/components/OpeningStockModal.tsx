import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import Button from '@/components/ui/Button'
import CreatableSelect from '@/components/ui/CreatableSelect'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { formatCurrency } from '@/lib/formatters'
import { useProductStore } from '@/modules/products'
import { useBusinessStore } from '@/modules/settings'
import { useStockStore } from '../stores/stockStore'

interface OpeningStockModalProps {
  isOpen: boolean
  onClose: () => void
  initialProductId?: string
}

const OpeningStockModal = ({
  isOpen,
  onClose,
  initialProductId = '',
}: OpeningStockModalProps) => {
  const products = useProductStore((s) => s.products)
  const branches = useBusinessStore((s) => s.branches)
  const activeBranchId = useBusinessStore((s) => s.activeBranchId)
  const recordOpeningStock = useStockStore((s) => s.recordOpeningStock)

  const activeProducts = useMemo(
    () => products.filter((p) => !p.isArchived),
    [products],
  )
  const activeBranches = useMemo(
    () => branches.filter((b) => b.isActive),
    [branches],
  )
  const defaultBranchId =
    activeBranchId !== 'all'
      ? activeBranchId
      : (activeBranches.find((b) => b.isDefault)?.id ??
        activeBranches[0]?.id ??
        '')

  const [productId, setProductId] = useState(initialProductId)
  const [branchId, setBranchId] = useState(defaultBranchId)
  const [quantity, setQuantity] = useState('')
  const [unitCost, setUnitCost] = useState('')
  const [reference, setReference] = useState('')
  const [reason, setReason] = useState('')
  const [errors, setErrors] = useState<{
    productId?: string
    branchId?: string
    quantity?: string
  }>({})

  const effectiveProductId = productId || initialProductId
  const selectedProduct = useMemo(
    () => activeProducts.find((p) => p.id === effectiveProductId),
    [activeProducts, effectiveProductId],
  )

  const productOptions = useMemo(
    () =>
      activeProducts.map((p) => ({
        value: p.id,
        label: `${p.name} (${p.sku})`,
      })),
    [activeProducts],
  )

  const branchOptions = useMemo(
    () =>
      activeBranches.map((b) => ({
        value: b.id,
        label: b.name,
      })),
    [activeBranches],
  )

  const parsedQty = Number(quantity) || 0
  const parsedCost =
    unitCost.trim() !== ''
      ? Number(unitCost) || 0
      : (selectedProduct?.costPrice ??
        (selectedProduct ? Math.round(selectedProduct.price * 0.72) : 0))

  const resetAndClose = () => {
    setProductId('')
    setBranchId(defaultBranchId)
    setQuantity('')
    setUnitCost('')
    setReference('')
    setReason('')
    setErrors({})
    onClose()
  }

  const handleProductChange = (nextId: string) => {
    setProductId(nextId)
    setErrors((prev) => ({ ...prev, productId: undefined }))
    const prod = activeProducts.find((p) => p.id === nextId)
    if (prod) {
      setUnitCost(String(prod.costPrice ?? Math.round(prod.price * 0.72)))
    }
  }

  const handleSubmit = () => {
    const nextErrors: typeof errors = {}
    if (!effectiveProductId) nextErrors.productId = 'Select a product'
    if (!branchId) nextErrors.branchId = 'Select a branch'
    if (!parsedQty || parsedQty <= 0) {
      nextErrors.quantity = 'Enter a quantity greater than 0'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const movement = recordOpeningStock({
      productId: effectiveProductId,
      branchId,
      quantity: parsedQty,
      unitCost: parsedCost,
      reference,
      reason,
    })

    if (!movement) {
      toast.error('Unable to record opening stock')
      return
    }

    toast.success(
      `Recorded +${movement.quantityDelta} opening stock for ${movement.productName}`,
    )
    resetAndClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={resetAndClose}
      title="Record Opening Stock"
      subtitle="Adds an immutable opening stock movement and updates the balance."
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={resetAndClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Save Opening Stock</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <CreatableSelect
          label="Product"
          required
          placeholder="Search product by name or SKU..."
          options={productOptions}
          value={effectiveProductId}
          onChange={handleProductChange}
          allowCreate={false}
          error={errors.productId}
        />

        <CreatableSelect
          label="Branch"
          required
          placeholder="Select branch..."
          options={branchOptions}
          value={branchId}
          onChange={(val) => {
            setBranchId(val)
            setErrors((prev) => ({ ...prev, branchId: undefined }))
          }}
          allowCreate={false}
          error={errors.branchId}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Quantity to Add"
            required
            type="number"
            min="1"
            step="1"
            placeholder="e.g. 25"
            value={quantity}
            onChange={(e) => {
              setQuantity(e.target.value)
              setErrors((prev) => ({ ...prev, quantity: undefined }))
            }}
            error={errors.quantity}
          />

          <Input
            label="Unit Cost (₦)"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={unitCost}
            onChange={(e) => setUnitCost(e.target.value)}
          />
        </div>

        {selectedProduct && (
          <div className="rounded-control bg-light-400 border border-secondary-soft p-3 flex flex-wrap items-center justify-between gap-2 text-medium">
            <div>
              <span className="text-grey-600">Current Balance: </span>
              <span className="font-semibold text-grey-900">
                {selectedProduct.qty} {selectedProduct.unit}
              </span>
            </div>
            <div>
              <span className="text-grey-600">Projected Balance: </span>
              <span className="font-semibold text-success">
                {selectedProduct.qty + Math.max(0, parsedQty)}{' '}
                {selectedProduct.unit}
              </span>
            </div>
            {parsedQty > 0 && (
              <div className="w-full text-small text-grey-600 border-t border-secondary-soft pt-2 mt-1">
                Entry Value:{' '}
                <span className="font-semibold text-grey-900">
                  {formatCurrency(parsedQty * parsedCost)}
                </span>
              </div>
            )}
          </div>
        )}

        <Input
          label="Reference"
          placeholder="Optional (e.g. OPN-2026-115)"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
        />

        <Input
          label="Note / Reason"
          placeholder="Optional note for audit trail"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </div>
    </Modal>
  )
}

export default OpeningStockModal
