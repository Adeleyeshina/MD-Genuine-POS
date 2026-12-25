import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import EmptyState from '@/components/shared/EmptyState'
import { cn } from '@/lib/utils'

export interface TableColumn<T> {
  key: string
  header: string
  className?: string
  stickyRight?: boolean
  render: (row: T) => ReactNode
}

export interface TablePagination {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (pageSize: number) => void
}

interface DataTableProps<T> {
  data: Array<T>
  columns: Array<TableColumn<T>>
  keyExtractor: (row: T) => string
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  toolbarActions?: ReactNode
  pagination?: TablePagination
  defaultPageSize?: number
  pageSizeOptions?: Array<number>
  emptyTitle?: string
  emptyDescription?: string
}

function DataTable<T>({
  data,
  columns,
  keyExtractor,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  toolbarActions,
  pagination,
  defaultPageSize = 10,
  pageSizeOptions = [10, 25, 50],
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filters.',
}: DataTableProps<T>) {
  const [localPage, setLocalPage] = useState(1)
  const [localPageSize, setLocalPageSize] = useState(defaultPageSize)

  const isControlled = Boolean(pagination)
  const pageSize = pagination ? pagination.pageSize : localPageSize
  const total = pagination ? pagination.total : data.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(
    pagination ? pagination.page : localPage,
    totalPages,
  )

  const visibleRows = isControlled
    ? data
    : data.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(nextPage, totalPages))
    if (pagination) {
      pagination.onPageChange(clamped)
    } else {
      setLocalPage(clamped)
    }
  }

  const handlePageSizeChange = (nextSize: number) => {
    if (pagination?.onPageSizeChange) {
      pagination.onPageSizeChange(nextSize)
    } else if (!pagination) {
      setLocalPageSize(nextSize)
      setLocalPage(1)
    }
  }

  const startItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, total)

  return (
    <div className="rounded-control border border-secondary-soft bg-brand-white overflow-hidden">
      {(onSearchChange || toolbarActions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-secondary-soft">
          {onSearchChange ? (
            <div className="flex items-center gap-2 h-9.5 w-full sm:w-64 rounded-control border border-secondary-soft bg-brand-white px-3 focus-within:border-brand-primary transition-colors">
              <Search className="size-4 text-grey-400 shrink-0" />
              <input
                type="search"
                value={searchValue ?? ''}
                onChange={(e) => {
                  onSearchChange(e.target.value)
                  if (!isControlled) setLocalPage(1)
                }}
                placeholder={searchPlaceholder}
                className="w-full min-w-0 bg-transparent text-large text-grey-900 placeholder:text-grey-400 outline-none"
              />
            </div>
          ) : (
            <div />
          )}

          {toolbarActions && (
            <div className="flex flex-wrap items-center gap-2">
              {toolbarActions}
            </div>
          )}
        </div>
      )}

      <div className="overflow-auto min-h-96 max-h-[calc(100vh-19rem)]">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 z-20 bg-light-500">
            <tr className="border-b border-secondary-soft">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'px-4 py-3 text-medium font-semibold text-grey-900 whitespace-nowrap',
                    col.stickyRight &&
                      'sticky right-0 z-20 bg-light-500 shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.06)]',
                    col.className,
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-secondary-soft">
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-6">
                  <EmptyState
                    title={emptyTitle}
                    description={
                      searchValue
                        ? `No records matched "${searchValue}". Try a different keyword or clear your search.`
                        : emptyDescription
                    }
                    actionLabel={
                      searchValue && onSearchChange
                        ? 'Clear Search'
                        : undefined
                    }
                    onAction={
                      searchValue && onSearchChange
                        ? () => {
                            onSearchChange('')
                            if (!isControlled) setLocalPage(1)
                          }
                        : undefined
                    }
                  />
                </td>
              </tr>
            ) : (
              visibleRows.map((row) => (
                <tr
                  key={keyExtractor(row)}
                  className="group hover:bg-light-300 transition-colors"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-4 py-3 text-large text-grey-700 align-middle',
                        col.stickyRight &&
                          'sticky right-0 z-10 bg-brand-white group-hover:bg-light-300 shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.06)] transition-colors',
                        col.className,
                      )}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {total > 0 && (
        <div className="sticky bottom-0 z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-t border-secondary-soft bg-brand-white">
          <div className="flex items-center justify-between sm:justify-start gap-2 text-small sm:text-medium text-grey-600 whitespace-nowrap">
            <div className="flex items-center gap-2">
              <span className="sm:hidden">Rows:</span>
              <span className="hidden sm:inline">Rows per page:</span>
              <select
                aria-label="Rows per page"
                value={pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                disabled={isControlled && !pagination?.onPageSizeChange}
                className="h-8 rounded-control border border-secondary-soft bg-brand-white px-2 text-small sm:text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer disabled:opacity-60"
              >
                {pageSizeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <span className="sm:ml-2">
              <span className="hidden sm:inline">Showing </span>
              {startItem} - {endItem} of {total}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-1">
            <button
              type="button"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              aria-label="Previous page"
              className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:bg-light-500 disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="size-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handlePageChange(num)}
                className={cn(
                  'size-8 rounded-control text-medium font-medium flex items-center justify-center cursor-pointer transition-colors',
                  num === currentPage
                    ? 'bg-brand-primary text-brand-white'
                    : 'border border-secondary-soft bg-brand-white text-grey-700 hover:bg-light-500',
                )}
              >
                {num}
              </button>
            ))}

            <button
              type="button"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              aria-label="Next page"
              className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:bg-light-500 disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataTable
