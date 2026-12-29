import { Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import Button from '@/components/ui/Button'
import CreatableSelect from '@/components/ui/CreatableSelect'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { formatCurrency } from '@/lib/formatters'
import { useProductStore } from '@/modules/products'
import { useBusinessStore } from '@/modules/settings'
import { usePurchasesStore } from '../stores/purchasesStore'
import type { PurchaseItem } from '../types/purchases'

interface CreatePurchaseModalProps {
  isOpen: boolean
  onClose: () => void
}

const CreatePurchaseModal = ({ isOpen, onClose }: CreatePurchaseModalProps) => {
  const suppliers = usePurchasesStore((s) => s.suppliers)
  const createPurchase = usePurchasesStore((s) => s.createPurchase)
  const products = useProductStore((s) => s.products)
  const branches = useBusinessStore((s) => s.branches)
  const activeBranchId = useBusinessStore((s) => s.activeBranchId)

  const activeSuppliers = useMemo(
    () => suppliers.filter((s) => !s.isArchived && s.isActive),
    [suppliers],
  )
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

  const [supplierId, setSupplierId] = useState(activeSuppliers[0]?.id ?? '')
  const [branchId, setBranchId] = useState(defaultBranchId)
  const [paidAmount, setPaidAmount] = useState('0')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState<Array<PurchaseItem>>(() =>
    activeProducts[0]
      ? [
          {
            productId: activeProducts[0].id,
            productName: activeProducts[0].name,
            sku: activeProducts[0].sku,
            quantity: 1,
            unitCost:
              activeProducts[0].costPrice ??
              Math.round(activeProducts[0].price * 0.72),
          },
        ]
      : [],
  )

  const totalAmount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity * i.unitCost, 0),
    [items],
  )

  const productOptions = useMemo(
    () =>
      activeProducts.map((p) => ({
        value: p.id,
        label: `${p.name} (${p.sku})`,
      })),
    [activeProducts],
  )

  const handleAddRow = () => {
    const first = activeProducts[0]
    if (!first) return
    setItems((prev) => [
      ...prev,
      {
        productId: first.id,
        productName: first.name,
        sku: first.sku,
        quantity: 1,
        unitCost: first.costPrice ?? Math.round(first.price * 0.72),
      },
    ])
  }

  const handleUpdateProduct = (index: number, nextId: string) => {
    const prod = activeProducts.find((p) => p.id === nextId)
    if (!prod) return
    setItems((prev) =>
      prev.map((row, i) =>
        i === index
          ? {
              ...row,
              productId: prod.id,
              productName: prod.name,
              sku: prod.sku,
              unitCost: prod.costPrice ?? Math.round(prod.price * 0.72),
            }
          : row,
      ),
    )
  }

  const handleSubmit = () => {
    if (!supplierId) {
      toast.error('Select a supplier')
      return
    }
    if (!branchId) {
      toast.error('Select a branch')
      return
    }
    const validItems = items.filter((i) => i.quantity > 0 && i.unitCost >= 0)
    if (validItems.length === 0) {
      toast.error('Add at least one item with quantity > 0')
      return
    }
    const created = createPurchase({
      supplierId,
      branchId,
      items: validItems,
      paidAmount: Number(paidAmount) || 0,
      notes,
    })
    if (!created) {
      toast.error('Unable to create purchase order')
      return
    }
    toast.success(`Created purchase order ${created.reference}`)
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="New Purchase Order"
      subtitle="Create a pending purchase order. Receive it later to add stock to the ledger."
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Create Purchase</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CreatableSelect
            label="Supplier"
            required
            allowCreate={false}
            placeholder="Select supplier..."
            options={activeSuppliers.map((s) => ({
              value: s.id,
              label: `${s.name} (${s.code})`,
            }))}
            value={supplierId}
            onChange={setSupplierId}
          />
          <CreatableSelect
            label="Receiving Branch"
            required
            allowCreate={false}
            placeholder="Select branch..."
            options={activeBranches.map((b) => ({
              value: b.id,
              label: b.name,
            }))}
            value={branchId}
            onChange={setBranchId}
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-medium font-semibold text-grey-900">
              Order Items
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<Plus className="size-3.5" />}
              onClick={handleAddRow}
            >
              Add Item
            </Button>
          </div>

          <div className="flex flex-col gap-2">
            {items.map((row, index) => (
              <div
                key={`${row.productId}-${index}`}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end rounded-control border border-secondary-soft p-2.5"
              >
                <div className="sm:col-span-6">
                  <CreatableSelect
                    label="Product"
                    allowCreate={false}
                    options={productOptions}
                    value={row.productId}
                    onChange={(val) => handleUpdateProduct(index, val)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    label="Qty"
                    type="number"
                    min="1"
                    value={String(row.quantity)}
                    onChange={(e) => {
                      const q = Number(e.target.value) || 0
                      setItems((prev) =>
                        prev.map((r, i) =>
                          i === index ? { ...r, quantity: q } : r,
                        ),
                      )
                    }}
                  />
                </div>
                <div className="sm:col-span-3">
                  <Input
                    label="Unit Cost (₦)"
                    type="number"
                    min="0"
                    value={String(row.unitCost)}
                    onChange={(e) => {
                      const c = Number(e.target.value) || 0
                      setItems((prev) =>
                        prev.map((r, i) =>
                          i === index ? { ...r, unitCost: c } : r,
                        ),
                      )
                    }}
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    disabled={items.length === 1}
                    onClick={() =>
                      setItems((prev) => prev.filter((_, i) => i !== index))
                    }
                    className="size-9 rounded-control border border-secondary-soft text-grey-600 hover:border-danger hover:text-danger disabled:opacity-40 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          <Input
            label="Amount Paid Now (₦)"
            type="number"
            min="0"
            value={paidAmount}
            onChange={(e) => setPaidAmount(e.target.value)}
          />
          <div className="rounded-control bg-light-400 border border-secondary-soft p-3 text-medium">
            <div className="flex justify-between">
              <span className="text-grey-600">Total Order:</span>
              <span className="font-semibold text-grey-900">
                {formatCurrency(totalAmount)}
              </span>
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-grey-600">Balance Due:</span>
              <span className="font-semibold text-danger">
                {formatCurrency(
                  Math.max(0, totalAmount - (Number(paidAmount) || 0)),
                )}
              </span>
            </div>
          </div>
        </div>

        <Input
          label="Notes"
          placeholder="Optional delivery or invoice note"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
    </Modal>
  )
}

export default CreatePurchaseModal
