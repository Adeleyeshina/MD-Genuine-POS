import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { ALL_PERMISSIONS, useAuthStore } from '@/modules/auth'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

const isPreviewMode =
  import.meta.env.DEV && import.meta.env.VITE_PREVIEW_MODE === 'true'

const AppLayout = () => {
  const user = useAuthStore((s) => s.user)
  const setAuth = useAuthStore((s) => s.setAuth)

  // Auto-seed an Admin session only when preview mode is explicitly enabled in .env.local
  useEffect(() => {
    if (isPreviewMode && !user) {
      setAuth(
        {
          id: 'dev-user',
          name: 'Preview Admin',
          email: 'admin@mdgenuinepos.com',
          role: 'admin',
          permissions: [...ALL_PERMISSIONS],
        },
        'dev-token',
      )
    }
  }, [user, setAuth])

  return (
    <div className="min-h-screen w-full flex bg-brand-light">
      <Sidebar />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar />

        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
