import { ChevronsLeft, ChevronsRight, LogOut, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Image from '@/components/ui/Image'
import { NAV_GROUPS, type NavItem } from '@/constants/navigation'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/modules/auth'
import { useUiStore } from '@/stores/uiStore'
import SidebarItem from './SidebarItem'

const hasActiveRoute = (item: NavItem, pathname: string): boolean => {
  if (item.path && pathname === item.path) return true
  return item.children?.some((child) => hasActiveRoute(child, pathname)) ?? false
}

const Sidebar = () => {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const isCollapsed = useUiStore((s) => s.isSidebarCollapsed)
  const isMobileOpen = useUiStore((s) => s.isMobileSidebarOpen)
  const toggleCollapse = useUiStore((s) => s.toggleSidebarCollapse)
  const closeMobile = useUiStore((s) => s.closeMobileSidebar)

  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const homePath =
    user?.role === 'admin' || user?.permissions.includes('dashboard:view')
      ? '/dashboard'
      : '/pos'

  const visibleGroups = useMemo(() => {
    if (!user) return []

    const canSee = (entry: {
      permission?: NavItem['permission']
      anyPermission?: NavItem['anyPermission']
      roles?: NavItem['roles']
    }) => {
      if (entry.roles && !entry.roles.includes(user.role)) return false
      if (user.role === 'admin') return true
      if (entry.permission && !user.permissions.includes(entry.permission)) {
        return false
      }
      if (
        entry.anyPermission &&
        !entry.anyPermission.some((p) => user.permissions.includes(p))
      ) {
        return false
      }
      return true
    }

    const filterItems = (items: Array<NavItem>): Array<NavItem> =>
      items
        .filter((item) => canSee(item))
        .map((item) =>
          item.children
            ? { ...item, children: filterItems(item.children) }
            : item,
        )
        .filter((item) => !item.children || item.children.length > 0)

    return NAV_GROUPS.map((group) => ({
      ...group,
      items: filterItems(group.items),
    })).filter((group) => group.items.length > 0)
  }, [user])

  const [openItemLabel, setOpenItemLabel] = useState<string | null>(() => {
    for (const group of visibleGroups) {
      const active = group.items.find(
        (item) => item.children && hasActiveRoute(item, pathname),
      )
      if (active) return active.label
    }
    return null
  })

  const handleToggleItem = (label: string) => {
    setOpenItemLabel((prev) => (prev === label ? null : label))
  }

  const handleLogout = () => {
    logout()
    closeMobile()
    navigate('/login')
  }

  const sidebarContent = (collapsed: boolean) => (
    <div className="flex h-full flex-col bg-brand-white border-r border-secondary-soft">
      {/* Header / Logo */}
      <div
        className={cn(
          'relative flex h-16.25 shrink-0 items-center border-b border-secondary-soft px-4',
          collapsed ? 'justify-center' : 'justify-between',
        )}
      >
        <Link
          to={homePath}
          onClick={closeMobile}
          className="flex items-center gap-2.5 min-w-0"
        >
          <Image
            src="/images/icons/brand-mark.svg"
            alt="MD Genuine POS"
            containerClassName="size-9 shrink-0"
            className="size-full object-contain"
          />
          {!collapsed && (
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="heading-4 font-extrabold text-brand-secondary tracking-tight">
                MD Genuine
              </span>
              <span className="rounded-sm bg-primary-100 border border-primary-300 px-1.5 py-0.5 text-xsmall font-bold text-brand-primary tracking-wider">
                POS
              </span>
            </div>
          )}
        </Link>

        {/* Mobile close button */}
        <button
          type="button"
          onClick={closeMobile}
          aria-label="Close navigation"
          className="lg:hidden rounded-control p-1 text-grey-600 hover:bg-light-500"
        >
          <X className="size-5" />
        </button>

        {/* Desktop collapse toggle */}
        <button
          type="button"
          onClick={toggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 size-6 items-center justify-center rounded-full bg-brand-primary text-brand-white shadow-sm hover:bg-primary-900 transition-colors cursor-pointer"
        >
          {collapsed ? (
            <ChevronsRight className="size-3.5" />
          ) : (
            <ChevronsLeft className="size-3.5" />
          )}
        </button>
      </div>

      {/* Scrollable menu groups */}
      <nav
        aria-label="Main navigation"
        className={cn(
          'flex-1 overflow-y-auto flex flex-col gap-4',
          collapsed ? 'px-2 py-4' : 'px-4 py-5',
        )}
      >
        {visibleGroups.map((group, idx) => (
          <div
            key={group.title}
            className={cn(
              'flex flex-col gap-2',
              idx < visibleGroups.length - 1 &&
                'border-b border-secondary-soft pb-4',
            )}
          >
            {!collapsed && (
              <p className="text-small font-bold text-brand-secondary px-1">
                {group.title}
              </p>
            )}
            <div className="flex flex-col gap-1">
              {group.items.map((item) => (
                <SidebarItem
                  key={item.label}
                  item={item}
                  isCollapsed={collapsed}
                  isOpen={openItemLabel === item.label}
                  onToggle={handleToggleItem}
                  onNavigate={closeMobile}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer / Logout */}
      <div className="shrink-0 border-t border-secondary-soft p-3">
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? 'Logout' : undefined}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-large font-medium text-grey-700 hover:bg-danger-soft hover:text-danger transition-colors cursor-pointer',
            collapsed && 'justify-center px-2',
          )}
        >
          <LogOut className="size-4 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 h-screen sticky top-0 z-30 transition-[width] duration-200',
          isCollapsed ? 'w-16' : 'w-70',
        )}
      >
        {sidebarContent(isCollapsed)}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            aria-hidden="true"
            onClick={closeMobile}
            className="fixed inset-0 bg-brand-secondary/40"
          />
          <aside className="relative z-10 w-70 h-full">
            {sidebarContent(false)}
          </aside>
        </div>
      )}
    </>
  )
}

export default Sidebar
