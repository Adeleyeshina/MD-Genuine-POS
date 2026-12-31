import { Download } from 'lucide-react'
import { useMemo } from 'react'
import toast from 'react-hot-toast'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { exportToPdf, type ExportColumn } from '@/lib/export'
import { formatCurrency } from '@/lib/formatters'
import {
  type CustomerLedgerEntry,
  useCustomerStore,
} from '../stores/customerStore'
import type { Customer } from '../types/pos'

interface CustomerLedgerModalProps {
  customer: Customer | null
  onClose: () => void
}

const EXPORT_COLUMNS: Array<ExportColumn<CustomerLedgerEntry>> = [
  {
    header: 'Date',
    value: (e) => new Date(e.createdAt).toLocaleDateString('en-NG'),
  },
  { header: 'Reference', value: (e) => e.reference },
  {
    header: 'Type',
    value: (e) => (e.type === 'credit_sale' ? 'Credit Sale' : 'Payment'),
  },
  {
    header: 'Amount (₦)',
    value: (e) =>
      `${e.type === 'credit_sale' ? '+' : '-'}${formatCurrency(e.amount)}`,
  },
  { header: 'Balance After (₦)', value: (e) => formatCurrency(e.balanceAfter) },
  { header: 'Note', value: (e) => e.note },
]

const CustomerLedgerModal = ({
  customer,
  onClose,
}: CustomerLedgerModalProps) => {
  const ledger = useCustomerStore((s) => s.ledger)

  const entries = useMemo(
    () =>
      customer ? ledger.filter((e) => e.customerId === customer.id) : [],
    [ledger, customer],
  )

  if (!customer) return null

  return (
    <Modal
      isOpen={Boolean(customer)}
      onClose={onClose}
      title={`Debt Ledger · ${customer.name}`}
      subtitle={`Current Balance: ${formatCurrency(customer.debtBalance)}`}
      size="lg"
      footer={
        <>
          <Button
            variant="secondary"
            leftIcon={<Download className="size-3.5" />}
            disabled={entries.length === 0}
            onClick={async () => {
              await exportToPdf({
                filename: `ledger-${customer.code.toLowerCase()}`,
                title: `Customer Ledger — ${customer.name}`,
                columns: EXPORT_COLUMNS,
                rows: entries,
              })
              toast.success('Exported customer ledger PDF')
            }}
          >
            Export PDF
          </Button>
          <Button onClick={onClose}>Close</Button>
        </>
      }
    >
      {entries.length === 0 ? (
        <p className="py-10 text-center text-medium text-grey-500">
          No credit sales or repayments recorded for this customer yet.
        </p>
      ) : (
        <div className="overflow-x-auto border border-secondary-soft rounded-control">
          <table className="w-full text-left text-small">
            <thead className="bg-light-400 text-grey-700">
              <tr>
                <th className="px-3 py-2 font-semibold">Date</th>
                <th className="px-3 py-2 font-semibold">Reference</th>
                <th className="px-3 py-2 font-semibold">Type</th>
                <th className="px-3 py-2 font-semibold text-right">Amount</th>
                <th className="px-3 py-2 font-semibold text-right">Balance</th>
                <th className="px-3 py-2 font-semibold">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-soft">
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td className="px-3 py-2.5 whitespace-nowrap text-grey-600">
                    {new Date(entry.createdAt).toLocaleDateString('en-NG', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap font-medium text-grey-900">
                    {entry.reference}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <Badge
                      variant={
                        entry.type === 'credit_sale' ? 'warning' : 'success'
                      }
                    >
                      {entry.type === 'credit_sale' ? 'Credit Sale' : 'Payment'}
                    </Badge>
                  </td>
                  <td
                    className={`px-3 py-2.5 whitespace-nowrap text-right font-semibold ${
                      entry.type === 'credit_sale'
                        ? 'text-danger'
                        : 'text-success'
                    }`}
                  >
                    {entry.type === 'credit_sale' ? '+' : '-'}
                    {formatCurrency(entry.amount)}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-right font-medium text-grey-900">
                    {formatCurrency(entry.balanceAfter)}
                  </td>
                  <td className="px-3 py-2.5 text-grey-600">{entry.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  )
}

export default CustomerLedgerModal
