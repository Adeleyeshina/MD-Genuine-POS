import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import DataTable from '@/components/shared/DataTable'
import PageHeader from '@/components/shared/PageHeader'
import TableUtilityActions from '@/components/shared/TableUtilityActions'
import { useDebounce } from '@/hooks/useDebounce'
import { exportToExcel, exportToPdf } from '@/lib/export'
import AuditDiffModal from '../components/AuditDiffModal'
import { AUDIT_EXPORT_COLUMNS, getAuditColumns } from '../components/auditColumns'
import { INITIAL_AUDIT_LOGS } from '../constants/auditData'
import type { AuditLogEntry } from '../types/audit'

const AuditLogPage = () => {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [actionFilter, setActionFilter] = useState('all')
  const [moduleFilter, setModuleFilter] = useState('all')
  const [isExporting, setIsExporting] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState<AuditLogEntry | null>(null)

  const filteredLogs = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return INITIAL_AUDIT_LOGS.filter((entry) => {
      if (actionFilter !== 'all' && entry.action !== actionFilter) return false
      if (moduleFilter !== 'all' && entry.module !== moduleFilter) return false
      if (!query) return true
      return (
        entry.userName.toLowerCase().includes(query) ||
        entry.recordLabel.toLowerCase().includes(query) ||
        entry.module.toLowerCase().includes(query) ||
        entry.action.toLowerCase().includes(query)
      )
    })
  }, [debouncedSearch, actionFilter, moduleFilter])

  const handleReset = () => {
    setSearch('')
    setActionFilter('all')
    setModuleFilter('all')
    toast.success('Audit log refreshed')
  }

  const handleExportPdf = async () => {
    setIsExporting(true)
    try {
      await exportToPdf({
        filename: 'audit-logs',
        title: 'Audit Log',
        columns: AUDIT_EXPORT_COLUMNS,
        rows: filteredLogs,
      })
      toast.success('Exported audit-logs.pdf')
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportExcel = async () => {
    setIsExporting(true)
    try {
      await exportToExcel({
        filename: 'audit-logs',
        sheetName: 'Audit Logs',
        columns: AUDIT_EXPORT_COLUMNS,
        rows: filteredLogs,
      })
      toast.success('Exported audit-logs.xlsx')
    } finally {
      setIsExporting(false)
    }
  }

  const columns = useMemo(() => getAuditColumns(setSelectedEntry), [])

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Audit Log"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Audit Log' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            onExportPdf={handleExportPdf}
            onExportExcel={handleExportExcel}
            onRefresh={handleReset}
            isExporting={isExporting}
          />
        }
      />

      <DataTable
        data={filteredLogs}
        columns={columns}
        keyExtractor={(entry) => entry.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search user, record, or action"
        toolbarActions={
          <>
            <select
              aria-label="Filter by action"
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
            >
              <option value="all">All Actions</option>
              <option value="created">Created</option>
              <option value="updated">Updated</option>
              <option value="archived">Archived</option>
              <option value="login">Login</option>
            </select>

            <select
              aria-label="Filter by module"
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
            >
              <option value="all">All Modules</option>
              <option value="auth">Auth</option>
              <option value="staff">Staff</option>
              <option value="branch">Branch</option>
              <option value="product">Product</option>
              <option value="stock">Stock</option>
              <option value="settings">Settings</option>
            </select>
          </>
        }
      />

      <AuditDiffModal
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
      />
    </div>
  )
}

export default AuditLogPage
