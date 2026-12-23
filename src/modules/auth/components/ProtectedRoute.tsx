import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import type { Permission, Role } from '../types/rbac'

interface ProtectedRouteProps {
  permission?: Permission
  anyPermission?: Array<Permission>
  roles?: Role | Array<Role>
  redirectTo?: string
  unauthorizedTo?: string
}

const ProtectedRoute = ({
  permission,
  anyPermission,
  roles,
  redirectTo = '/login',
  unauthorizedTo = '/unauthorized',
}: ProtectedRouteProps) => {
  const location = useLocation()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const hasPermission = useAuthStore((s) => s.hasPermission)
  const hasAnyPermission = useAuthStore((s) => s.hasAnyPermission)
  const hasRole = useAuthStore((s) => s.hasRole)

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />
  }

  if (roles && !hasRole(roles)) {
    return <Navigate to={unauthorizedTo} replace />
  }

  if (permission && !hasPermission(permission)) {
    return <Navigate to={unauthorizedTo} replace />
  }

  if (anyPermission && !hasAnyPermission(anyPermission)) {
    return <Navigate to={unauthorizedTo} replace />
  }

  return <Outlet />
}

export default ProtectedRoute
