import { useBusinessStore } from '@/modules/settings'

export interface ExportColumn<T> {
  header: string
  value: (row: T) => string | number
}

interface ExportOptions<T> {
  filename: string
  columns: Array<ExportColumn<T>>
  rows: Array<T>
}

interface PdfExportOptions<T> extends ExportOptions<T> {
  title: string
}

interface ExcelExportOptions<T> extends ExportOptions<T> {
  sheetName?: string
}

export async function exportToPdf<T>({
  filename,
  title,
  columns,
  rows,
}: PdfExportOptions<T>): Promise<void> {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ])

  const { business } = useBusinessStore.getState()
  const doc = new jsPDF({ orientation: 'landscape' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const generatedAt = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  // Top brand accent strip
  doc.setFillColor(254, 159, 67)
  doc.rect(0, 0, pageWidth, 4, 'F')

  // Left: company details
  doc.setTextColor(9, 44, 76)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text(business.name, 14, 16)

  doc.setTextColor(100, 107, 114)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  if (business.address) {
    doc.text(business.address, 14, 22)
  }
  const contactLine = [business.phone, business.email]
    .filter(Boolean)
    .join('  |  ')
  if (contactLine) {
    doc.text(contactLine, 14, 27)
  }

  // Right: report title & date
  doc.setTextColor(33, 43, 54)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.text(title, pageWidth - 14, 16, { align: 'right' })

  doc.setTextColor(100, 107, 114)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(`Generated: ${generatedAt}`, pageWidth - 14, 22, { align: 'right' })

  // Divider line
  doc.setDrawColor(230, 234, 237)
  doc.line(14, 32, pageWidth - 14, 32)

  autoTable(doc, {
    startY: 38,
    head: [columns.map((c) => c.header)],
    body: rows.map((row) => columns.map((c) => String(c.value(row)))),
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [9, 44, 76], textColor: 255, fontStyle: 'bold' },
    margin: { top: 38, bottom: 16, left: 14, right: 14 },
    didDrawPage: (data) => {
      doc.setDrawColor(230, 234, 237)
      doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12)
      doc.setTextColor(122, 128, 134)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.text(business.name, 14, pageHeight - 7)
      doc.text(`Page ${data.pageNumber}`, pageWidth - 14, pageHeight - 7, {
        align: 'right',
      })
    },
  })

  doc.save(`${filename}.pdf`)
}

export async function exportToExcel<T>({
  filename,
  sheetName = 'Sheet1',
  columns,
  rows,
}: ExcelExportOptions<T>): Promise<void> {
  const XLSX = await import('xlsx')

  const data = [
    columns.map((c) => c.header),
    ...rows.map((row) => columns.map((c) => c.value(row))),
  ]

  const worksheet = XLSX.utils.aoa_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)
  XLSX.writeFile(workbook, `${filename}.xlsx`)
}
