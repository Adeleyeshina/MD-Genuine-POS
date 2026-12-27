import { UploadCloud } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type DragEvent, type ReactNode } from 'react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

interface FileDropzoneProps {
  accept?: string
  multiple?: boolean
  maxSizeMB?: number
  onFilesSelected: (files: Array<File>) => void
  title?: string
  subtitle?: string
  icon?: ReactNode
  className?: string
}

const matchesAccept = (file: File, accept?: string): boolean => {
  if (!accept) return true
  const rules = accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean)
  if (rules.length === 0) return true

  const fileName = file.name.toLowerCase()
  const mimeType = file.type.toLowerCase()

  return rules.some((rule) => {
    if (rule.startsWith('.')) return fileName.endsWith(rule)
    if (rule.endsWith('/*')) return mimeType.startsWith(rule.slice(0, -1))
    return mimeType === rule
  })
}

const FileDropzone = ({
  accept,
  multiple = false,
  maxSizeMB,
  onFilesSelected,
  title = 'Drag & drop file here, or click to browse',
  subtitle,
  icon,
  className,
}: FileDropzoneProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    const rawFiles = Array.from(fileList)
    const maxBytes = maxSizeMB ? maxSizeMB * 1024 * 1024 : null

    const validFiles = rawFiles.filter((file) => {
      if (!matchesAccept(file, accept)) {
        toast.error(`"${file.name}" is not a supported file type`)
        return false
      }
      if (maxBytes && file.size > maxBytes) {
        toast.error(`"${file.name}" exceeds the ${maxSizeMB}MB limit`)
        return false
      }
      return true
    })

    if (validFiles.length === 0) return
    onFilesSelected(multiple ? validFiles : [validFiles[0]])
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isDragging) setIsDragging(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files)
    e.target.value = ''
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          inputRef.current?.click()
        }
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'rounded-card border border-dashed transition-colors cursor-pointer flex flex-col items-center justify-center text-center',
        isDragging
          ? 'border-brand-primary bg-primary-100/60'
          : 'border-secondary-soft bg-brand-white hover:border-brand-primary',
        className,
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        className="hidden"
      />
      {icon ?? <UploadCloud className="size-7 text-brand-primary mb-2" />}
      <span className="text-medium font-medium text-grey-700">{title}</span>
      {subtitle && (
        <span className="text-small text-grey-500 mt-1">{subtitle}</span>
      )}
    </div>
  )
}

export default FileDropzone
