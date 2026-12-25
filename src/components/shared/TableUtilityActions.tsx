import RefreshButton from '@/components/shared/RefreshButton'
import Button from '@/components/ui/Button'
import Image from '@/components/ui/Image'

interface TableUtilityActionsProps {
  onExportPdf?: () => void
  onExportExcel?: () => void
  onRefresh?: () => unknown
  isExporting?: boolean
  isRefreshing?: boolean
}

const TableUtilityActions = ({
  onExportPdf,
  onExportExcel,
  onRefresh,
  isExporting = false,
  isRefreshing = false,
}: TableUtilityActionsProps) => (
  <>
    {onExportPdf && (
      <Button
        variant="outline"
        onClick={onExportPdf}
        disabled={isExporting}
        aria-label="Export PDF"
        title="Export PDF"
        className="size-8.5 p-0"
      >
        <Image
          src="/images/icons/pdf.png"
          alt="Export PDF"
          containerClassName="size-5"
          className="size-full object-contain"
        />
      </Button>
    )}

    {onExportExcel && (
      <Button
        variant="outline"
        onClick={onExportExcel}
        disabled={isExporting}
        aria-label="Export Excel"
        title="Export Excel"
        className="size-8.5 p-0"
      >
        <Image
          src="/images/icons/excel.png"
          alt="Export Excel"
          containerClassName="size-5"
          className="size-full object-contain"
        />
      </Button>
    )}

    {onRefresh && (
      <RefreshButton onClick={onRefresh} isRefreshing={isRefreshing} />
    )}
  </>
)

export default TableUtilityActions
