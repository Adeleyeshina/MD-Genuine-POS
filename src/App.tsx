import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { MaintenancePage, ServerErrorPage } from '@/modules/auth'
import AppRoutes from '@/routes/AppRoutes'
import { useUiStore } from '@/stores/uiStore'

const App = () => {
  const { pathname } = useLocation()
  const apiError = useUiStore((s) => s.apiError)
  const clearApiError = useUiStore((s) => s.clearApiError)

  useEffect(() => {
    clearApiError()
  }, [pathname, clearApiError])

  if (apiError?.status === 500) {
    return (
      <ServerErrorPage message={apiError.message} onRetry={clearApiError} />
    )
  }

  if (apiError?.status === 503) {
    return (
      <MaintenancePage message={apiError.message} onRetry={clearApiError} />
    )
  }

  return <AppRoutes />
}

export default App
