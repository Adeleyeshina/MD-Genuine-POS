import { Download, FileSpreadsheet } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import FileDropzone from '@/components/shared/FileDropzone'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { sanitizeInput } from '@/lib/sanitize'
import { useAuthStore } from '@/modules/auth'
import { useProductStore } from '../stores/productStore'
import type { Product } from '../types/product'

interface ImportProductModalProps {
  isOpen: boolean
  onClose: () => void
}

const SAMPLE_CSV =
  'SKU,Product Name,Category,Brand,Price,Unit,Qty,Qty Alert,Store,Warehouse\n' +
  'PT011,"Wireless Mechanical Keyboard",Computers,Logitech,95,Pc,40,10,"Main Branch Store","Lavish Warehouse"\n' +
  'PT012,"USB-C Fast Charger 65W",Electronics,Anker,45,Pc,25,10,"Electro Mart","Central Hub"\n'

const ImportProductModal = ({ isOpen, onClose }: ImportProductModalProps) => {
  const user = useAuthStore((s) => s.user)
  const addProducts = useProductStore((s) => s.addProducts)
  const [fileName, setFileName] = useState('')
  const [parsedRows, setParsedRows] = useState<Array<Omit<Product, 'id'>>>([])
  const [isParsing, setIsParsing] = useState(false)

  const resetState = () => {
    setFileName('')
    setParsedRows([])
    setIsParsing(false)
  }

  const handleClose = () => {
    resetState()
    onClose()
  }

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'products-sample.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleFilesSelected = async (files: Array<File>) => {
    const file = files[0]
    if (!file) return

    setIsParsing(true)
    try {
      const XLSX = await import('xlsx')
      const buffer = await file.arrayBuffer()
      const workbook = XLSX.read(buffer, { type: 'array' })
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet)

      const mapped: Array<Omit<Product, 'id'>> = rows
        .map((row, idx) => {
          const name = sanitizeInput(
            String(row['Product Name'] ?? row['name'] ?? row['Name'] ?? ''),
          )
          if (!name) return null
          const sku = sanitizeInput(
            String(row['SKU'] ?? row['sku'] ?? `IMP-${Date.now()}-${idx}`),
          )
          return {
            sku,
            name,
            slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            category: sanitizeInput(
              String(row['Category'] ?? row['category'] ?? 'General'),
            ),
            subCategory: sanitizeInput(
              String(row['Sub Category'] ?? row['subCategory'] ?? 'General'),
            ),
            brand: sanitizeInput(
              String(row['Brand'] ?? row['brand'] ?? 'Generic'),
            ),
            price: Number(row['Price'] ?? row['price'] ?? 0) || 0,
            unit: sanitizeInput(String(row['Unit'] ?? row['unit'] ?? 'Pc')),
            qty: Number(row['Qty'] ?? row['qty'] ?? 0) || 0,
            qtyAlert: Number(row['Qty Alert'] ?? row['qtyAlert'] ?? 5) || 5,
            store: sanitizeInput(
              String(row['Store'] ?? row['store'] ?? 'Main Branch Store'),
            ),
            warehouse: sanitizeInput(
              String(
                row['Warehouse'] ?? row['warehouse'] ?? 'Lavish Warehouse',
              ),
            ),
            createdBy: user?.name ?? 'Admin',
          }
        })
        .filter((item): item is Omit<Product, 'id'> => item !== null)

      if (mapped.length === 0) {
        toast.error('No valid product rows found in file')
        resetState()
        return
      }

      setFileName(file.name)
      setParsedRows(mapped)
    } catch {
      toast.error('Could not parse file. Please upload a valid CSV or Excel.')
      resetState()
    } finally {
      setIsParsing(false)
    }
  }

  const handleImport = () => {
    if (parsedRows.length === 0) return
    addProducts(parsedRows)
    toast.success(`Imported ${parsedRows.length} product(s) successfully!`)
    handleClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Import Product"
      footer={
        <>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={parsedRows.length === 0 || isParsing}
          >
            {parsedRows.length > 0
              ? `Import ${parsedRows.length} Product(s)`
              : 'Import Products'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-medium text-grey-600">
          Upload a CSV or Excel file to bulk import products.
        </p>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 rounded-control border border-secondary-soft bg-light-400 px-3 py-2.5">
          <div className="flex items-center gap-2 text-small text-grey-700">
            <FileSpreadsheet className="size-4 text-success shrink-0" />
            <span>Need the expected column headers?</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadSample}
            leftIcon={<Download className="size-3.5" />}
            className="w-full sm:w-auto shrink-0"
          >
            Download Sample
          </Button>
        </div>

        <FileDropzone
          accept=".csv,.xlsx,.xls"
          onFilesSelected={handleFilesSelected}
          title={
            isParsing
              ? 'Reading file...'
              : 'Drag & drop CSV or Excel file here, or click to select'
          }
          subtitle="Supports .csv, .xlsx, and .xls files"
          className="p-8"
        />

        {fileName && parsedRows.length > 0 && (
          <div className="rounded-control border border-success/30 bg-success/5 px-3 py-2 text-medium text-grey-800">
            Ready to import{' '}
            <span className="font-semibold">{parsedRows.length}</span>{' '}
            product(s) from <span className="font-semibold">{fileName}</span>.
          </div>
        )}
      </div>
    </Modal>
  )
}

export default ImportProductModal
