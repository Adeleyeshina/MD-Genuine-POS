import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Button from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/stores/uiStore'

export interface BreadcrumbItem {
  label: string
  to?: string
}

interface PageHeaderProps {
  title: string
  subtitle?: string
  breadcrumbs?: Array<BreadcrumbItem>
  showCollapseHeader?: boolean
  leadingActions?: ReactNode
  actions?: ReactNode
}

const PageHeader = ({
  title,
  subtitle,
  breadcrumbs,
  showCollapseHeader = false,
  leadingActions,
  actions,
}: PageHeaderProps) => {
  const isHeaderCollapsed = useUiStore((s) => s.isHeaderCollapsed)
  const toggleHeaderCollapse = useUiStore((s) => s.toggleHeaderCollapse)

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
      <div className="flex flex-col gap-0.5">
        <h1 className="heading-4 text-grey-900">{title}</h1>

        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1 text-large"
          >
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1
              return (
                <span key={crumb.label} className="flex items-center gap-1">
                  {crumb.to && !isLast ? (
                    <Link
                      to={crumb.to}
                      className="text-grey-900 hover:text-brand-primary transition-colors"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className={isLast ? 'text-grey-600' : 'text-grey-900'}>
                      {crumb.label}
                    </span>
                  )}
                  {!isLast && (
                    <ChevronRight className="size-3.5 text-grey-500" />
                  )}
                </span>
              )
            })}
          </nav>
        ) : (
          subtitle && <p className="text-large text-grey-600">{subtitle}</p>
        )}
      </div>

      {(leadingActions || actions || showCollapseHeader) && (
        <div
          className={cn(
            'flex flex-wrap items-center gap-2',
            actions || leadingActions ? 'w-full sm:w-auto' : 'ml-auto',
          )}
        >
          {(leadingActions || showCollapseHeader) && (
            <div className="flex items-center gap-2">
              {leadingActions}
              {showCollapseHeader && (
                <Button
                  variant="outline"
                  onClick={toggleHeaderCollapse}
                  aria-label={
                    isHeaderCollapsed ? 'Expand header' : 'Collapse header'
                  }
                  title={isHeaderCollapsed ? 'Expand header' : 'Collapse header'}
                  className="size-8.5 p-0"
                >
                  {isHeaderCollapsed ? (
                    <ChevronDown className="size-4" />
                  ) : (
                    <ChevronUp className="size-4" />
                  )}
                </Button>
              )}
            </div>
          )}
          {actions && (
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
          )}
        </div>
      )}
    </div>
  )
}

export default PageHeader
