import type { Permission, Role } from '@/modules/auth'

export type StaffStatus = 'active' | 'inactive'

export interface StaffMember {
  id: string
  name: string
  email: string
  phone: string
  role: Role
  permissions: Array<Permission>
  status: StaffStatus
  branch: string
  createdAt: string
}

export interface StaffFormValues {
  name: string
  email: string
  phone: string
  password: string
  role: Role
  branch: string
  status: StaffStatus
  permissions: Array<Permission>
}
