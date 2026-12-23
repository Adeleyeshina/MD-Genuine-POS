import type { ReactNode } from 'react'
import { useAuthStore } from '../stores/authStore'
import type { Permission, Role } from '../types/rbac'

interface PermissionGateProps {
  children: ReactNode
  permission?: Permission
  anyPermission?: Array<Permission>
  roles?: Role | Array<Role>
  fallback?: ReactNode
}

const PermissionGate = ({
  children,
  permission,
  anyPermission,
  roles,
  fallback = null,
}: PermissionGateProps) => {
  const hasPermission = useAuthStore((s) => s.hasPermission)
  const hasAnyPermission = useAuthStore((s) => s.hasAnyPermission)
  const hasRole = useAuthStore((s) => s.hasRole)

  if (roles && !hasRole(roles)) return <>{fallback}</>
  if (permission && !hasPermission(permission)) return <>{fallback}</>
  if (anyPermission && !hasAnyPermission(anyPermission)) return <>{fallback}</>

  return <>{children}</>
}

export default PermissionGate
