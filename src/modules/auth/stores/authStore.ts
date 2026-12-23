import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ROLE_PERMISSIONS } from '../constants/rbac'
import type { AuthUser, Permission, Role } from '../types/rbac'

interface AuthState {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user: AuthUser, token: string) => void
  logout: () => void
  hasRole: (roles: Role | Array<Role>) => boolean
  hasPermission: (permission: Permission) => boolean
  hasAnyPermission: (permissions: Array<Permission>) => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setAuth: (user, token) =>
        set({
          user,
          token,
          isAuthenticated: true,
        }),

      logout: () =>
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        }),

      hasRole: (roles) => {
        const { user } = get()
        if (!user) return false
        return Array.isArray(roles) ? roles.includes(user.role) : user.role === roles
      },

      hasPermission: (permission) => {
        const { user } = get()
        if (!user) return false
        if (user.role === 'admin') return true
        return ROLE_PERMISSIONS[user.role].includes(permission)
      },

      hasAnyPermission: (permissions) => {
        const { hasPermission } = get()
        return permissions.some((p) => hasPermission(p))
      },
    }),
    {
      name: 'md-pos-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
)
