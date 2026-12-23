import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import type { NavItem } from '@/constants/navigation'
import { cn } from '@/lib/utils'

interface SidebarItemProps {
  item: NavItem
  isCollapsed: boolean
  depth?: number
  isOpen?: boolean
  onToggle?: (label: string) => void
  onNavigate?: () => void
}

const hasActiveDescendant = (item: NavItem, pathname: string): boolean => {
  if (item.path && pathname === item.path) return true
  return (
    item.children?.some((child) => hasActiveDescendant(child, pathname)) ?? false
  )
}

const SidebarItem = ({
  item,
  isCollapsed,
  depth = 0,
  isOpen = false,
  onToggle,
  onNavigate,
}: SidebarItemProps) => {
  const { pathname } = useLocation()
  const Icon = item.icon

  const hasChildren = Boolean(item.children && item.children.length > 0)
  const isChildActive = hasChildren && hasActiveDescendant(item, pathname)
  const [openChildLabel, setOpenChildLabel] = useState<string | null>(
    () =>
      item.children?.find((child) => hasActiveDescendant(child, pathname))
        ?.label ?? null,
  )

  if (!hasChildren && item.path) {
    return (
      <NavLink
        to={item.path}
        end
        onClick={onNavigate}
        title={isCollapsed ? item.label : undefined}
        className={({ isActive }) =>
          cn(
            'flex items-center gap-2.5 rounded-control px-3 py-2 font-medium transition-colors',
            depth === 0 ? 'text-large' : 'text-medium',
            isCollapsed && 'justify-center px-2',
            depth === 0 &&
              (isActive
                ? 'bg-primary-100 text-brand-primary'
                : 'text-grey-900 hover:bg-light-700'),
            depth > 0 &&
              (isActive
                ? 'text-brand-primary'
                : 'text-grey-600 hover:bg-light-700 hover:text-grey-900'),
          )
        }
      >
        {({ isActive }) => (
          <>
            {Icon ? (
              <Icon
                className={cn(
                  'shrink-0',
                  depth === 0 ? 'size-4' : 'size-3.5',
                )}
              />
            ) : (
              <span
                className={cn(
                  'size-1 rounded-full shrink-0',
                  isActive ? 'bg-brand-primary' : 'bg-grey-600',
                )}
              />
            )}
            {!isCollapsed && <span className="truncate">{item.label}</span>}
          </>
        )}
      </NavLink>
    )
  }

  const isHighlighted = isOpen || isChildActive

  return (
    <div className="flex flex-col gap-1 w-full">
      <button
        type="button"
        onClick={() => onToggle?.(item.label)}
        title={isCollapsed ? item.label : undefined}
        className={cn(
          'flex items-center justify-between gap-2.5 rounded-control px-3 py-2 font-medium transition-colors cursor-pointer w-full',
          depth === 0 ? 'text-large' : 'text-medium',
          isCollapsed && 'justify-center px-2',
          depth === 0 &&
            (isHighlighted
              ? 'bg-primary-100 text-brand-primary'
              : 'text-grey-900 hover:bg-light-700'),
          depth > 0 &&
            (isHighlighted
              ? 'text-brand-primary'
              : 'text-grey-600 hover:bg-light-700 hover:text-grey-900'),
        )}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {Icon ? (
            <Icon
              className={cn(
                'shrink-0',
                depth === 0 ? 'size-4' : 'size-3.5',
              )}
            />
          ) : (
            <span
              className={cn(
                'size-1 rounded-full shrink-0',
                isHighlighted ? 'bg-brand-primary' : 'bg-grey-600',
              )}
            />
          )}
          {!isCollapsed && <span className="truncate">{item.label}</span>}
        </span>

        {!isCollapsed && (
          <span
            className={cn(
              'size-4.5 rounded-full flex items-center justify-center shrink-0 transition-colors',
              isHighlighted
                ? 'bg-brand-primary/15 text-brand-primary'
                : 'bg-light-800 text-grey-600',
            )}
          >
            <ChevronDown
              className={cn(
                'size-3 transition-transform duration-200',
                isOpen && 'rotate-180',
              )}
            />
          </span>
        )}
      </button>

      {!isCollapsed && isOpen && item.children && (
        <div className="flex flex-col gap-0.5 pl-4">
          {item.children.map((sub) => (
            <SidebarItem
              key={sub.path ?? sub.label}
              item={sub}
              isCollapsed={false}
              depth={depth + 1}
              isOpen={openChildLabel === sub.label}
              onToggle={(label) =>
                setOpenChildLabel((prev) => (prev === label ? null : label))
              }
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default SidebarItem
