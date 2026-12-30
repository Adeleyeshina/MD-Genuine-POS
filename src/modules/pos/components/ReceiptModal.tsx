import { MessageCircle, Printer } from 'lucide-react'
import { useState } from 'react'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { formatCurrency } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { useBusinessStore } from '@/modules/settings'
import type { SaleRecord } from '../types/pos'

interface ReceiptModalProps {
  sale: SaleRecord | null
  onClose: () => void
  onReprint?: (saleId: string) => void
}

type PaperSize = '58mm' | '80mm' | 'a4'

const ReceiptModal = ({ sale, onClose, onReprint }: ReceiptModalProps) => {
  const business = useBusinessStore((s) => s.business)
  const [paperSize, setPaperSize] = useState<PaperSize>('80mm')

  if (!sale) return null

  const isCopy = sale.reprintCount > 0

  const handlePrint = () => {
    window.print()
    onReprint?.(sale.id)
  }

  const handleWhatsApp = () => {
    const lines = [
      `*${business.name}*`,
      `Receipt: ${sale.reference}${isCopy ? ' (COPY)' : ''}`,
      `Date: ${new Date(sale.createdAt).toLocaleString('en-NG')}`,
      `Customer: ${sale.customerName}`,
      '---',
      ...sale.items.map(
        (i) => `${i.quantity}x ${i.name} = ${formatCurrency(i.quantity * i.unitPrice)}`,
      ),
      '---',
      `Total: *${formatCurrency(sale.grandTotal)}*`,
      business.receiptFooter,
    ].join('\n')
    window.open(
      `https://wa.me/?text=${encodeURIComponent(lines)}`,
      '_blank',
      'noopener,noreferrer',
    )
  }

  return (
    <Modal
      isOpen={Boolean(sale)}
      onClose={onClose}
      title={`Receipt · ${sale.reference}`}
      size={paperSize === 'a4' ? 'lg' : 'md'}
      footer={
        <>
          <Button
            variant="secondary"
            leftIcon={<MessageCircle className="size-4" />}
            onClick={handleWhatsApp}
          >
            WhatsApp
          </Button>
          <Button
            leftIcon={<Printer className="size-4" />}
            onClick={handlePrint}
          >
            Print ({paperSize.toUpperCase()})
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4 items-center">
        <div className="flex items-center gap-2 self-start">
          {(['58mm', '80mm', 'a4'] as Array<PaperSize>).map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setPaperSize(size)}
              className={cn(
                'h-8 px-3 rounded-control text-small font-semibold cursor-pointer border transition-colors',
                paperSize === size
                  ? 'bg-brand-primary text-brand-white border-brand-primary'
                  : 'bg-brand-white text-grey-700 border-secondary-soft hover:bg-light-400',
              )}
            >
              {size.toUpperCase()}
            </button>
          ))}
        </div>

        <div
          className={cn(
            'w-full rounded-control border border-dashed border-grey-300 bg-brand-white p-4 font-mono text-small text-grey-900',
            paperSize === '58mm' && 'max-w-60',
            paperSize === '80mm' && 'max-w-[320px]',
            paperSize === 'a4' && 'max-w-full',
          )}
        >
          <div className="text-center border-b border-dashed border-grey-300 pb-2 mb-2">
            {isCopy && (
              <p className="font-bold text-danger tracking-widest mb-1">
                *** COPY ***
              </p>
            )}
            <p className="font-bold text-medium">{business.name}</p>
            <p>{business.address}</p>
            <p>{business.phone}</p>
          </div>

          <div className="border-b border-dashed border-grey-300 pb-2 mb-2 space-y-0.5">
            <p>Ref: {sale.reference}</p>
            <p>Date: {new Date(sale.createdAt).toLocaleString('en-NG')}</p>
            <p>Branch: {sale.branchName}</p>
            <p>Cashier: {sale.cashierName}</p>
            <p>Customer: {sale.customerName}</p>
          </div>

          <div className="border-b border-dashed border-grey-300 pb-2 mb-2 space-y-1">
            {sale.items.map((item) => (
              <div key={item.productId} className="flex justify-between gap-2">
                <span className="truncate">
                  {item.quantity}x {item.name}
                </span>
                <span className="shrink-0">
                  {formatCurrency(item.quantity * item.unitPrice)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-0.5 border-b border-dashed border-grey-300 pb-2 mb-2">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(sale.subtotal)}</span>
            </div>
            {sale.discountAmount > 0 && (
              <div className="flex justify-between">
                <span>Discount</span>
                <span>-{formatCurrency(sale.discountAmount)}</span>
              </div>
            )}
            {sale.taxAmount > 0 && (
              <div className="flex justify-between">
                <span>VAT ({sale.taxRate}%)</span>
                <span>{formatCurrency(sale.taxAmount)}</span>
              </div>
            )}
            {sale.shippingAmount > 0 && (
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{formatCurrency(sale.shippingAmount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-medium pt-1">
              <span>TOTAL</span>
              <span>{formatCurrency(sale.grandTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Paid</span>
              <span>{formatCurrency(sale.amountPaid)}</span>
            </div>
            {sale.debtAdded > 0 && (
              <div className="flex justify-between text-danger">
                <span>On Credit</span>
                <span>{formatCurrency(sale.debtAdded)}</span>
              </div>
            )}
            {sale.changeDue > 0 && (
              <div className="flex justify-between">
                <span>Change</span>
                <span>{formatCurrency(sale.changeDue)}</span>
              </div>
            )}
          </div>

          <p className="text-center text-grey-600">{business.receiptFooter}</p>
        </div>
      </div>
    </Modal>
  )
}

export default ReceiptModal
