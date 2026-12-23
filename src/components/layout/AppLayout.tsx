import { Menu } from 'lucide-react'
import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { ROLE_LABELS, useAuthStore, type Role } from '@/modules/auth'
import { useUiStore } from '@/stores/uiStore'
import Sidebar from './Sidebar'

const isPreviewMode =
  import.meta.env.DEV && import.meta.env.VITE_PREVIEW_MODE === 'true'

const DEV_ROLES: Array<Role> = [
  'admin',
  'manager',
  'editor',
  'cashier',
  'viewer',
]

const AppLayout = () => {
  const user = useAuthStore((s) => s.user)
  const setAuth = useAuthStore((s) => s.setAuth)
  const setMobileSidebarOpen = useUiStore((s) => s.setMobileSidebarOpen)

  // Auto-seed an Admin session only when preview mode is explicitly enabled in .env.local
  useEffect(() => {
    if (isPreviewMode && !user) {
      setAuth(
        {
          id: 'dev-user',
          name: 'Preview Admin',
          email: 'admin@mdgenuinepos.com',
          role: 'admin',
        },
        'dev-token',
      )
    }
  }, [user, setAuth])

  const handleDevRoleChange = (role: Role) => {
    setAuth(
      {
        id: `dev-${role}`,
        name: `Preview ${ROLE_LABELS[role]}`,
        email: `${role}@mdgenuinepos.com`,
        role,
      },
      'dev-token',
    )
  }

  return (
    <div className="min-h-screen w-full flex bg-brand-light">
      <Sidebar />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16.25 shrink-0 bg-brand-white border-b border-secondary-soft px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open navigation"
            className="lg:hidden rounded-[5px] p-2 text-grey-700 hover:bg-light-500"
          >
            <Menu className="size-5" />
          </button>

          <div className="ml-auto flex items-center gap-3">
            {isPreviewMode && user && (
              <label className="flex items-center gap-2 text-small text-grey-600">
                <span className="hidden sm:inline">Preview Role:</span>
                <select
                  aria-label="Preview Role"
                  value={user.role}
                  onChange={(e) => handleDevRoleChange(e.target.value as Role)}
                  className="rounded-[5px] border border-secondary-soft bg-light-500 px-2.5 py-1 text-small font-semibold text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
                >
                  {DEV_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {user && (
              <div className="flex items-center gap-2.5">
                <div className="text-right hidden sm:block">
                  <p className="text-large font-semibold text-grey-900 leading-tight">
                    {user.name}
                  </p>
                  <p className="text-small text-grey-500">
                    {ROLE_LABELS[user.role]}
                  </p>
                </div>
                <div className="size-9 rounded-full bg-primary-100 text-brand-primary flex items-center justify-center font-bold text-large">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
