import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import type { AuditLogEntry } from '../types/audit'

interface AuditDiffModalProps {
  entry: AuditLogEntry | null
  onClose: () => void
}

const ACTION_VARIANT: Record<
  AuditLogEntry['action'],
  'success' | 'info' | 'danger' | 'neutral'
> = {
  created: 'success',
  updated: 'info',
  archived: 'danger',
  login: 'neutral',
}

const AuditDiffModal = ({ entry, onClose }: AuditDiffModalProps) => {
  if (!entry) return null

  const allKeys = Array.from(
    new Set([
      ...Object.keys(entry.oldValues ?? {}),
      ...Object.keys(entry.newValues ?? {}),
    ]),
  )

  return (
    <Modal
      isOpen={Boolean(entry)}
      onClose={onClose}
      size="lg"
      title="Audit Log Details"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-control border border-secondary-soft bg-light-400 p-3.5 text-medium">
          <div>
            <p className="text-xsmall text-grey-500">User</p>
            <p className="font-semibold text-grey-900">
              {entry.userName} ({entry.userRole})
            </p>
          </div>
          <div>
            <p className="text-xsmall text-grey-500">Timestamp</p>
            <p className="font-medium text-grey-800">{entry.timestamp}</p>
          </div>
          <div>
            <p className="text-xsmall text-grey-500">Action &amp; Module</p>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant={ACTION_VARIANT[entry.action]}>
                {entry.action}
              </Badge>
              <span className="capitalize text-grey-700">{entry.module}</span>
            </div>
          </div>
          <div>
            <p className="text-xsmall text-grey-500">Record</p>
            <p className="font-semibold text-grey-900">{entry.recordLabel}</p>
          </div>
        </div>

        {allKeys.length === 0 ? (
          <p className="text-medium text-grey-600 text-center py-4">
            No field changes recorded for this event.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-control border border-secondary-soft">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-500 border-b border-secondary-soft">
                <tr>
                  <th className="px-3 py-2 text-small font-semibold text-grey-900">
                    Field
                  </th>
                  <th className="px-3 py-2 text-small font-semibold text-grey-900">
                    Old Value
                  </th>
                  <th className="px-3 py-2 text-small font-semibold text-grey-900">
                    New Value
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-soft text-medium">
                {allKeys.map((key) => {
                  const oldVal = entry.oldValues?.[key]
                  const newVal = entry.newValues?.[key]
                  return (
                    <tr key={key}>
                      <td className="px-3 py-2.5 font-medium text-grey-800">
                        {key}
                      </td>
                      <td className="px-3 py-2.5 text-danger">
                        {oldVal !== undefined ? String(oldVal) : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-success font-medium">
                        {newVal !== undefined ? String(newVal) : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  )
}

export default AuditDiffModal
