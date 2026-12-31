import { useState } from 'react'
import toast from 'react-hot-toast'
import { ShieldAlert } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { formatCurrency } from '@/lib/formatters'
import { WALK_IN_CUSTOMER_ID } from '../stores/customerStore'
import { usePosStore } from '../stores/posStore'
import type { PaymentEntry, PosPaymentMethod } from '../types/pos'

interface CheckoutModalProps {
  isOpen: boolean
  grandTotal: number
  customerId: string
  defaultMethod: PosPaymentMethod
  onClose: () => void
  onConfirm: (payments: Array<PaymentEntry>, managerApprovedBy?: string) => void
}

const CheckoutModal = ({
  isOpen,
  grandTotal,
  customerId,
  defaultMethod,
  onClose,
  onConfirm,
}: CheckoutModalProps) => {
  const isWalkIn = customerId === WALK_IN_CUSTOMER_ID
  const cart = usePosStore((s) => s.cart)
  const belowMinItems = cart.filter(
    (item) => item.minPrice !== undefined && item.unitPrice < item.minPrice,
  )
  const [managerPin, setManagerPin] = useState('')
  const [cash, setCash] = useState(
    defaultMethod === 'cash' || defaultMethod === 'split'
      ? String(Math.ceil(grandTotal))
      : '0',
  )
  const [transfer, setTransfer] = useState(
    defaultMethod === 'transfer' ? String(Math.ceil(grandTotal)) : '0',
  )
  const [card, setCard] = useState(
    defaultMethod === 'card' ? String(Math.ceil(grandTotal)) : '0',
  )
  const [credit, setCredit] = useState(
    defaultMethod === 'credit' && !isWalkIn ? String(Math.ceil(grandTotal)) : '0',
  )

  const cashAmt = Number(cash) || 0
  const transferAmt = Number(transfer) || 0
  const cardAmt = Number(card) || 0
  const creditAmt = isWalkIn ? 0 : Number(credit) || 0

  const totalTendered = cashAmt + transferAmt + cardAmt + creditAmt
  const balance = grandTotal - totalTendered
  const changeDue = Math.max(0, totalTendered - grandTotal)

  const handleSubmit = () => {
    if (balance > 0.01) {
      toast.error(`Remaining balance: ${formatCurrency(balance)}`)
      return
    }
    if (belowMinItems.length > 0 && managerPin.trim().length < 4) {
      toast.error('Enter a manager approval PIN (4+ digits) for below-min price')
      return
    }
    const entries: Array<PaymentEntry> = []
    if (cashAmt > 0) entries.push({ method: 'cash', amount: cashAmt })
    if (transferAmt > 0) entries.push({ method: 'transfer', amount: transferAmt })
    if (cardAmt > 0) entries.push({ method: 'card', amount: cardAmt })
    if (creditAmt > 0) entries.push({ method: 'credit', amount: creditAmt })
    onConfirm(
      entries,
      belowMinItems.length > 0 ? 'Manager Override' : undefined,
    )
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Complete Payment"
      subtitle="Supports single or split payments across Cash, Transfer, Card, and Credit."
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Confirm &amp; Print Receipt</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="rounded-control bg-brand-secondary text-brand-white p-4 flex items-center justify-between">
          <span className="text-large font-medium">Grand Total</span>
          <span className="heading-4 text-brand-white">
            {formatCurrency(grandTotal)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Cash (₦)"
            type="number"
            min="0"
            value={cash}
            onChange={(e) => setCash(e.target.value)}
          />
          <Input
            label="Transfer (₦)"
            type="number"
            min="0"
            value={transfer}
            onChange={(e) => setTransfer(e.target.value)}
          />
          <Input
            label="Card / POS (₦)"
            type="number"
            min="0"
            value={card}
            onChange={(e) => setCard(e.target.value)}
          />
          <Input
            label={isWalkIn ? 'Credit (Select customer first)' : 'Credit / Debt (₦)'}
            type="number"
            min="0"
            disabled={isWalkIn}
            value={isWalkIn ? '0' : credit}
            onChange={(e) => setCredit(e.target.value)}
          />
        </div>

        {belowMinItems.length > 0 && (
          <div className="rounded-control border border-orange/40 bg-warning-soft p-3 flex flex-col gap-2">
            <div className="flex items-start gap-2 text-small text-grey-900">
              <ShieldAlert className="size-4 text-orange shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Manager Approval Required</p>
                <p className="text-grey-700">
                  {belowMinItems.length} item(s) priced below minimum selling
                  price.
                </p>
              </div>
            </div>
            <Input
              label="Manager Approval PIN"
              type="password"
              placeholder="Enter 4+ digit PIN"
              value={managerPin}
              onChange={(e) => setManagerPin(e.target.value)}
            />
          </div>
        )}

        <div className="rounded-control border border-secondary-soft bg-light-400 p-3 text-medium flex flex-col gap-1">
          <div className="flex justify-between">
            <span className="text-grey-600">Total Entered</span>
            <span className="font-semibold text-grey-900">
              {formatCurrency(totalTendered)}
            </span>
          </div>
          {balance > 0.01 ? (
            <div className="flex justify-between text-danger font-semibold">
              <span>Balance Remaining</span>
              <span>{formatCurrency(balance)}</span>
            </div>
          ) : (
            <div className="flex justify-between text-success font-semibold">
              <span>Change Due</span>
              <span>{formatCurrency(changeDue)}</span>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}

export default CheckoutModal
