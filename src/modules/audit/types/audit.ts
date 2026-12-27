export type AuditAction = 'created' | 'updated' | 'archived' | 'login'

export type AuditModule =
  | 'auth'
  | 'staff'
  | 'branch'
  | 'product'
  | 'settings'
  | 'stock'

export interface AuditLogEntry {
  id: string
  timestamp: string
  userName: string
  userRole: string
  action: AuditAction
  module: AuditModule
  recordLabel: string
  oldValues?: Record<string, string | number | boolean>
  newValues?: Record<string, string | number | boolean>
}
