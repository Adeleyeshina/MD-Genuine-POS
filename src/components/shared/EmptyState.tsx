import { SearchX } from 'lucide-react'
import type { ReactNode } from 'react'
import Button from '@/components/ui/Button'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon?: ReactNode
  title?: string
  description?: string
  actionLabel?: string
  onAction?: () => void
  className?: string
}

const EmptyState = ({
  icon,
  title = 'No results found',
  description = 'What you are looking for could not be found. Try adjusting your search or filters.',
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-10 px-4 gap-3',
        className,
      )}
    >
      <div className="size-12 rounded-full bg-primary-100 text-brand-primary flex items-center justify-center shrink-0">
        {icon ?? <SearchX className="size-6" />}
      </div>

      <div className="flex flex-col gap-1 max-w-sm">
        <h3 className="heading-5 text-grey-900">{title}</h3>
        <p className="text-medium text-grey-500">{description}</p>
      </div>

      {actionLabel && onAction && (
        <Button size="sm" variant="outline" onClick={onAction} className="mt-1">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

export default EmptyState
