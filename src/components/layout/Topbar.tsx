import {
  Bell,
  ChevronDown,
  Command,
  Mail,
  Maximize,
  Menu,
  MonitorSmartphone,
  PlusCircle,
  Search,
  Settings,
  Store,
} from 'lucide-react'
import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '@/components/ui/Button'
import { useKeyboardShortcut } from '@/hooks/useKeyboardShortcut'
import {
  ALL_PERMISSIONS,
  PermissionGate,
  ROLE_LABELS,
  STAFF_PERMISSION_PRESETS,
  useAuthStore,
} from '@/modules/auth'
import { useUiStore } from '@/stores/uiStore'

type PreviewProfileKey = 'admin' | 'cashier' | 'editor' | 'manager'

const PREVIEW_PROFILES: Record<
  PreviewProfileKey,
  { label: string; role: 'admin' | 'staff'; permissions: typeof ALL_PERMISSIONS }
> = {
  admin: {
    label: 'Admin (Full Access)',
    role: 'admin',
    permissions: ALL_PERMISSIONS,
  },
  manager: {
    label: 'Staff - Manager Preset',
    role: 'staff',
    permissions: STAFF_PERMISSION_PRESETS.manager.permissions,
  },
  editor: {
    label: 'Staff - Editor Preset',
    role: 'staff',
    permissions: STAFF_PERMISSION_PRESETS.editor.permissions,
  },
  cashier: {
    label: 'Staff - Cashier Preset',
    role: 'staff',
    permissions: STAFF_PERMISSION_PRESETS.cashier.permissions,
  },
}

const isPreviewMode = import.meta.env.VITE_PREVIEW_MODE === 'true'

const Topbar = () => {
  const navigate = useNavigate()
  const searchInputRef = useRef<HTMLInputElement>(null)
  const user = useAuthStore((s) => s.user)
  const setAuth = useAuthStore((s) => s.setAuth)
  const isHeaderCollapsed = useUiStore((s) => s.isHeaderCollapsed)
  const setMobileSidebarOpen = useUiStore((s) => s.setMobileSidebarOpen)

  useKeyboardShortcut(
    'k',
    (e) => {
      e.preventDefault()
      searchInputRef.current?.focus()
    },
    { ctrlOrMeta: true },
  )

  if (isHeaderCollapsed) return null

  const handlePreviewProfileChange = (key: PreviewProfileKey) => {
    const profile = PREVIEW_PROFILES[key]
    setAuth(
      {
        id: `dev-${key}`,
        name: profile.label,
        email: `${key}@mdgenuinepos.com`,
        role: profile.role,
        permissions: [...profile.permissions],
      },
      'dev-token',
    )
  }

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  }

  const activeProfileKey: PreviewProfileKey =
    user?.role === 'admin'
      ? 'admin'
      : user?.id === 'dev-manager'
        ? 'manager'
        : user?.id === 'dev-editor'
          ? 'editor'
          : 'cashier'

  return (
    <header className="h-16.25 shrink-0 bg-brand-white border-b border-secondary-soft px-4 lg:px-6 flex items-center justify-between gap-3 sticky top-0 z-20">
      {/* Left: Mobile Menu + Global Search */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          aria-label="Open navigation"
          className="lg:hidden rounded-control p-2 text-grey-700 hover:bg-light-500 cursor-pointer"
        >
          <Menu className="size-5" />
        </button>

        <div className="hidden md:flex items-center gap-2 h-9.5 w-44 lg:w-64 xl:w-72 rounded-control border border-secondary-soft bg-brand-white px-3 focus-within:border-brand-primary transition-colors">
          <Search className="size-4 text-grey-400 shrink-0" />
          <input
            ref={searchInputRef}
            type="search"
            placeholder="Search"
            className="w-full min-w-0 bg-transparent text-large text-grey-900 placeholder:text-grey-400 outline-none"
          />
          <kbd className="hidden lg:inline-flex items-center gap-0.5 shrink-0 rounded-sm bg-light-700 px-1.5 py-0.5 text-xsmall font-semibold text-grey-600">
            <Command className="size-2.5" />
            <span>K</span>
          </kbd>
        </div>
      </div>

      {/* Right: Store, Quick Actions, Utility Icons & User */}
      <div className="flex items-center gap-2.5 ml-auto">
        {isPreviewMode && user && (
          <label className="hidden xl:flex items-center gap-1.5 text-small text-grey-600">
            <span>Preview:</span>
            <select
              aria-label="Preview Access Profile"
              value={activeProfileKey}
              onChange={(e) =>
                handlePreviewProfileChange(e.target.value as PreviewProfileKey)
              }
              className="h-8 rounded-control border border-secondary-soft bg-light-500 px-2 text-small font-semibold text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
            >
              {(Object.keys(PREVIEW_PROFILES) as Array<PreviewProfileKey>).map(
                (key) => (
                  <option key={key} value={key}>
                    {PREVIEW_PROFILES[key].label}
                  </option>
                ),
              )}
            </select>
          </label>
        )}

        {/* Store Selector */}
        <button
          type="button"
          className="hidden lg:inline-flex items-center gap-2 h-9 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium font-medium text-grey-900 hover:bg-light-500 cursor-pointer shrink-0"
        >
          <span className="size-5 rounded-full bg-brand-secondary text-brand-white flex items-center justify-center">
            <Store className="size-3" />
          </span>
          <span>Freshmart</span>
          <ChevronDown className="size-3.5 text-grey-500" />
        </button>

        {/* Quick Actions */}
        <PermissionGate permission="products:create">
          <Button
            onClick={() => navigate('/products/create')}
            leftIcon={<PlusCircle className="size-3.5" />}
            className="h-9"
          >
            <span className="hidden sm:inline">Add New</span>
          </Button>
        </PermissionGate>

        <PermissionGate permission="pos:access">
          <Button
            variant="secondary"
            onClick={() => navigate('/pos')}
            leftIcon={<MonitorSmartphone className="size-3.5" />}
            className="h-9"
          >
            <span>POS</span>
          </Button>
        </PermissionGate>

        <span className="hidden sm:block h-6 w-px bg-secondary-soft mx-0.5" />

        {/* Utility Icon Buttons */}
        <button
          type="button"
          onClick={handleFullscreen}
          aria-label="Toggle fullscreen"
          className="hidden lg:flex size-9 items-center justify-center rounded-control bg-light-500 text-grey-700 hover:bg-light-800 cursor-pointer transition-colors"
        >
          <Maximize className="size-4" />
        </button>

        <button
          type="button"
          aria-label="Messages"
          className="relative hidden sm:flex size-9 items-center justify-center rounded-control bg-light-500 text-grey-700 hover:bg-light-800 cursor-pointer transition-colors"
        >
          <Mail className="size-4" />
          <span className="absolute -top-1 -right-1 size-4 rounded-full bg-danger text-brand-white text-[9px] font-bold flex items-center justify-center">
            01
          </span>
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="relative flex size-9 items-center justify-center rounded-control bg-light-500 text-grey-700 hover:bg-light-800 cursor-pointer transition-colors"
        >
          <Bell className="size-4" />
        </button>

        <PermissionGate permission="settings:manage">
          <button
            type="button"
            onClick={() => navigate('/settings')}
            aria-label="Settings"
            className="hidden sm:flex size-9 items-center justify-center rounded-control bg-light-500 text-grey-700 hover:bg-light-800 cursor-pointer transition-colors"
          >
            <Settings className="size-4" />
          </button>
        </PermissionGate>

        {/* User Avatar */}
        {user && (
          <div
            title={`${user.name} (${ROLE_LABELS[user.role]})`}
            className="size-9 rounded-control bg-brand-secondary text-brand-white flex items-center justify-center font-bold text-large shrink-0 cursor-pointer"
          >
            {user.name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
    </header>
  )
}

export default Topbar
