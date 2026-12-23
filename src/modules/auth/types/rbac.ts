export type Role = 'admin' | 'staff'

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
  | 'inventory:transfer'
  | 'purchases:view'
  | 'purchases:manage'
  | 'promo:view'
  | 'promo:manage'
  | 'customers:view'
  | 'customers:manage'
  | 'suppliers:view'
  | 'suppliers:manage'
  | 'stores:manage'
  | 'finance:view'
  | 'finance:manage'
  | 'reports:view'
  | 'reports:export'
  | 'staff:view'
  | 'staff:manage'
  | 'roles:manage'
  | 'settings:manage'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
  permissions: Array<Permission>
  avatarUrl?: string
  branchId?: string
}
