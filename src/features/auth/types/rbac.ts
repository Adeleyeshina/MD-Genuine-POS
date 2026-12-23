export type Role = 'admin' | 'manager' | 'editor' | 'cashier' | 'viewer'

export type Permission =
  | 'dashboard:view'
  | 'pos:access'
  | 'sales:create'
  | 'sales:view'
  | 'sales:refund'
  | 'sales:discount'
  | 'products:view'
  | 'products:create'
  | 'products:edit'
  | 'products:delete'
  | 'inventory:view'
  | 'inventory:adjust'
  | 'customers:view'
  | 'customers:manage'
  | 'reports:view'
  | 'reports:export'
  | 'staff:view'
  | 'staff:manage'
  | 'settings:manage'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
  avatarUrl?: string
  branchId?: string
}
