import { create } from 'zustand'
import type { Permission } from '@/modules/auth'
import { INITIAL_STAFF_LIST } from '../constants/staffData'
import type { StaffMember } from '../types/staff'

interface StaffState {
  staffList: Array<StaffMember>
  addStaff: (member: Omit<StaffMember, 'id' | 'createdAt'>) => void
  updateStaff: (id: string, updates: Partial<StaffMember>) => void
  updatePermissions: (id: string, permissions: Array<Permission>) => void
  toggleStatus: (id: string) => void
  deleteStaff: (id: string) => void
}

export const useStaffStore = create<StaffState>((set) => ({
  staffList: INITIAL_STAFF_LIST,

  addStaff: (member) =>
    set((state) => ({
      staffList: [
        {
          ...member,
          id: `usr-${Date.now()}`,
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...state.staffList,
      ],
    })),

  updateStaff: (id, updates) =>
    set((state) => ({
      staffList: state.staffList.map((item) =>
        item.id === id ? { ...item, ...updates } : item,
      ),
    })),

  updatePermissions: (id, permissions) =>
    set((state) => ({
      staffList: state.staffList.map((item) =>
        item.id === id ? { ...item, permissions } : item,
      ),
    })),

  toggleStatus: (id) =>
    set((state) => ({
      staffList: state.staffList.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'active' ? 'inactive' : 'active',
            }
          : item,
      ),
    })),

  deleteStaff: (id) =>
    set((state) => ({
      staffList: state.staffList.filter((item) => item.id !== id),
    })),
}))
