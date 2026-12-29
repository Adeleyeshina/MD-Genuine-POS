import { useState } from 'react'
import toast from 'react-hot-toast'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { formatCurrency } from '@/lib/formatters'
import { usePurchasesStore } from '../stores/purchasesStore'
import type { Supplier } from '../types/purchases'

interface SupplierPaymentModalProps {
  isOpen: boolean
  supplier: Supplier | null
  purchaseId?: string
  defaultAmount?: number
  onClose: () => void
}

const SupplierPaymentModal = ({
  isOpen,
  supplier,
  purchaseId,
  defaultAmount,
  onClose,
}: SupplierPaymentModalProps) => {
  const recordSupplierPayment = usePurchasesStore(
    (s) => s.recordSupplierPayment,
  )

  const [amount, setAmount] = useState(
    defaultAmount !== undefined
      ? String(defaultAmount)
      : supplier?.balanceOwed
        ? String(supplier.balanceOwed)
        : '',
  )
  const [method, setMethod] = useState<'cash' | 'transfer' | 'card'>('transfer')
  const [reference, setReference] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = () => {
    if (!supplier) return
    const num = Number(amount) || 0
    if (num <= 0) {
      setError('Enter a payment amount greater than 0')
      return
    }
    const payment = recordSupplierPayment({
      supplierId: supplier.id,
      purchaseId,
      amount: num,
      method,
      reference,
      notes,
    })
    if (!payment) {
      toast.error('Unable to record payment')
      return
    }
    toast.success(`Recorded ${formatCurrency(num)} payment to ${supplier.name}`)
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Supplier Payment"
      subtitle={
        supplier
          ? `${supplier.name} · Current Balance Owed: ${formatCurrency(supplier.balanceOwed)}`
          : undefined
      }
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Save Payment</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Input
          label="Amount (₦)"
          required
          type="number"
          min="0"
          step="0.01"
          placeholder="0.00"
          value={amount}
          onChange={(e) => {
            setAmount(e.target.value)
            setError('')
          }}
          error={error}
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-medium font-medium text-grey-900">
            Payment Method
          </label>
          <select
            value={method}
            onChange={(e) =>
              setMethod(e.target.value as 'cash' | 'transfer' | 'card')
            }
            className="h-10 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary"
          >
            <option value="transfer">Bank Transfer</option>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
          </select>
        </div>
        <Input
          label="Reference"
          placeholder="Optional bank/receipt reference"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
        />
        <Input
          label="Notes"
          placeholder="Optional payment note"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
    </Modal>
  )
}

export default SupplierPaymentModal
