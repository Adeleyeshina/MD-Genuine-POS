import { Play, Printer, Trash2 } from 'lucide-react'
import { useState } from 'react'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { formatCurrency } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { usePosStore } from '../stores/posStore'
import type { SaleRecord } from '../types/pos'

interface OrdersModalProps {
  isOpen: boolean
  initialTab?: 'held' | 'recent'
  onClose: () => void
  onSelectReceipt: (sale: SaleRecord) => void
}

const OrdersModal = ({
  isOpen,
  initialTab = 'held',
  onClose,
  onSelectReceipt,
}: OrdersModalProps) => {
  const heldOrders = usePosStore((s) => s.heldOrders)
  const sales = usePosStore((s) => s.sales)
  const resumeHeldOrder = usePosStore((s) => s.resumeHeldOrder)
  const deleteHeldOrder = usePosStore((s) => s.deleteHeldOrder)

  const [tab, setTab] = useState<'held' | 'recent'>(initialTab)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="POS Orders"
      size="lg"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('held')}
            className={cn(
              'h-9 px-4 rounded-control text-medium font-medium cursor-pointer border transition-colors',
              tab === 'held'
                ? 'bg-brand-primary text-brand-white border-brand-primary'
                : 'bg-brand-white text-grey-700 border-secondary-soft hover:bg-light-400',
            )}
          >
            Held Orders ({heldOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('recent')}
            className={cn(
              'h-9 px-4 rounded-control text-medium font-medium cursor-pointer border transition-colors',
              tab === 'recent'
                ? 'bg-brand-primary text-brand-white border-brand-primary'
                : 'bg-brand-white text-grey-700 border-secondary-soft hover:bg-light-400',
            )}
          >
            Recent Sales ({sales.length})
          </button>
        </div>

        {tab === 'held' ? (
          heldOrders.length === 0 ? (
            <p className="text-center text-medium text-grey-500 py-8">
              No held orders yet.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {heldOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-control border border-secondary-soft p-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-grey-900">{order.label}</p>
                    <p className="text-small text-grey-500">
                      {order.customerName} · {order.items.length} item(s) ·{' '}
                      {new Date(order.createdAt).toLocaleTimeString('en-NG', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      leftIcon={<Play className="size-3.5" />}
                      onClick={() => {
                        resumeHeldOrder(order.id)
                        onClose()
                      }}
                    >
                      Resume
                    </Button>
                    <button
                      type="button"
                      onClick={() => deleteHeldOrder(order.id)}
                      className="size-8 rounded-control border border-secondary-soft text-grey-600 hover:border-danger hover:text-danger flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : sales.length === 0 ? (
          <p className="text-center text-medium text-grey-500 py-8">
            No completed sales in this session yet.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {sales.map((sale) => (
              <div
                key={sale.id}
                className="rounded-control border border-secondary-soft p-3 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-grey-900">
                    {sale.reference}{' '}
                    <span className="text-grey-500 font-normal">
                      · {sale.customerName}
                    </span>
                  </p>
                  <p className="text-small text-grey-500">
                    {sale.items.length} item(s) · {formatCurrency(sale.grandTotal)}{' '}
                    · {sale.paymentMethod.toUpperCase()}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<Printer className="size-3.5" />}
                  onClick={() => {
                    onSelectReceipt(sale)
                    onClose()
                  }}
                >
                  Receipt
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  )
}

export default OrdersModal
