import { Navigate, Outlet, useLocation } from 'react-router-dom'
import UnauthorizedPage from '../pages/UnauthorizedPage'
import { useAuthStore } from '../stores/authStore'
import type { Permission, Role } from '../types/rbac'

interface ProtectedRouteProps {
  permission?: Permission
  anyPermission?: Array<Permission>
  roles?: Role | Array<Role>
  redirectTo?: string
}

const ProtectedRoute = ({
  permission,
  anyPermission,
  roles,
  redirectTo = '/login',
}: ProtectedRouteProps) => {
  const location = useLocation()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const hasPermission = useAuthStore((s) => s.hasPermission)
  const hasAnyPermission = useAuthStore((s) => s.hasAnyPermission)
  const hasRole = useAuthStore((s) => s.hasRole)

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />
  }

  const isAllowed =
    (!roles || hasRole(roles)) &&
    (!permission || hasPermission(permission)) &&
    (!anyPermission || hasAnyPermission(anyPermission))

  if (!isAllowed) {
    return <UnauthorizedPage inline />
  }

  return <Outlet />
}

export default ProtectedRoute
