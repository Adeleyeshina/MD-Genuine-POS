import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
  size?: 'md' | 'lg' | 'xl'
}

const SIZE_CLASSES = {
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'lg',
}: ModalProps) => {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-brand-secondary/45 backdrop-blur-xs"
      />

      <div
        className={cn(
          'relative z-10 w-full rounded-card bg-brand-white border border-secondary-soft shadow-xl flex flex-col max-h-[90vh]',
          SIZE_CLASSES[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-secondary-soft shrink-0">
          <div>
            <h2 className="heading-5 text-grey-900">{title}</h2>
            {subtitle && (
              <p className="text-medium text-grey-600 mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="size-7 rounded-full bg-light-700 text-grey-600 hover:bg-danger-soft hover:text-danger flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="px-5 py-3.5 border-t border-secondary-soft flex items-center justify-end gap-2 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

export default Modal
