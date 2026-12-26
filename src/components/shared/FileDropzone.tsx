import { UploadCloud } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type DragEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface FileDropzoneProps {
  accept?: string
  multiple?: boolean
  onFilesSelected: (files: Array<File>) => void
  title?: string
  subtitle?: string
  icon?: ReactNode
  className?: string
}

const FileDropzone = ({
  accept,
  multiple = false,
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
    const files = Array.from(fileList)
    onFilesSelected(multiple ? files : [files[0]])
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
