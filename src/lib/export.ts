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

  const doc = new jsPDF({ orientation: 'landscape' })
  doc.setFontSize(14)
  doc.text(title, 14, 16)

  autoTable(doc, {
    startY: 22,
    head: [columns.map((c) => c.header)],
    body: rows.map((row) => columns.map((c) => String(c.value(row)))),
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [9, 44, 76], textColor: 255, fontStyle: 'bold' },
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
