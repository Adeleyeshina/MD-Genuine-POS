import { Eye } from 'lucide-react'
import type { TableColumn } from '@/components/shared/DataTable'
import Badge from '@/components/ui/Badge'
import type { ExportColumn } from '@/lib/export'
import type { AuditLogEntry } from '../types/audit'

const ACTION_VARIANT: Record<
  AuditLogEntry['action'],
  'success' | 'info' | 'danger' | 'neutral'
> = {
  created: 'success',
  updated: 'info',
  archived: 'danger',
  login: 'neutral',
}

export const AUDIT_EXPORT_COLUMNS: Array<ExportColumn<AuditLogEntry>> = [
  { header: 'Timestamp', value: (a) => a.timestamp },
  { header: 'User', value: (a) => a.userName },
  { header: 'Role', value: (a) => a.userRole },
  { header: 'Action', value: (a) => a.action },
  { header: 'Module', value: (a) => a.module },
  { header: 'Record', value: (a) => a.recordLabel },
]

export function getAuditColumns(
  onView: (entry: AuditLogEntry) => void,
): Array<TableColumn<AuditLogEntry>> {
  return [
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (item) => (
        <span className="text-grey-600 whitespace-nowrap">
          {item.timestamp}
        </span>
      ),
    },
    {
      key: 'user',
      header: 'User',
      render: (item) => (
        <div className="flex items-center gap-2 min-w-36">
          <span className="size-7 rounded-control bg-primary-100 text-brand-primary text-small font-bold flex items-center justify-center shrink-0">
            {item.userName.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="text-medium font-semibold text-grey-900 truncate">
              {item.userName}
            </p>
            <p className="text-xsmall text-grey-500">{item.userRole}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (item) => (
        <Badge variant={ACTION_VARIANT[item.action]} className="capitalize">
          {item.action}
        </Badge>
      ),
    },
    {
      key: 'module',
      header: 'Module',
      render: (item) => (
        <span className="capitalize text-grey-700 whitespace-nowrap">
          {item.module}
        </span>
      ),
    },
    {
      key: 'record',
      header: 'Record',
      render: (item) => (
        <span className="text-grey-900 font-medium min-w-44 block truncate">
          {item.recordLabel}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      stickyRight: true,
      className: 'text-right',
      render: (item) => (
        <button
          type="button"
          onClick={() => onView(item)}
          aria-label={`View details for ${item.recordLabel}`}
          title="View changes"
          className="ml-auto size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer transition-colors"
        >
          <Eye className="size-3.5" />
        </button>
      ),
    },
  ]
}
