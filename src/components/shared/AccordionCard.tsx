import { useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AccordionCardProps {
  title: string
  icon?: ReactNode
  defaultOpen?: boolean
  children: ReactNode
}

const AccordionCard = ({
  title,
  icon,
  defaultOpen = true,
  children,
}: AccordionCardProps) => {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <section className="rounded-control border border-secondary-soft bg-brand-white">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          'w-full flex items-center justify-between gap-4 px-5 py-3.75 cursor-pointer text-left',
          isOpen && 'border-b border-secondary-soft',
        )}
      >
        <span className="flex items-center gap-2 min-w-0">
          {icon && <span className="text-brand-primary shrink-0">{icon}</span>}
          <span className="heading-5 text-grey-900 truncate">{title}</span>
        </span>
        <span className="size-5 rounded-full bg-light-700 flex items-center justify-center text-grey-600 shrink-0">
          <ChevronDown
            className={cn(
              'size-3.5 transition-transform duration-200',
              isOpen && 'rotate-180',
            )}
          />
        </span>
      </button>

      {isOpen && <div className="p-5">{children}</div>}
    </section>
  )
}

export default AccordionCard
