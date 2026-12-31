import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  INITIAL_BRANCHES,
  INITIAL_BUSINESS_PROFILE,
  INITIAL_TENANT_FEATURES,
} from '../constants/businessData'
import type {
  Branch,
  BusinessProfile,
  TenantFeatures,
} from '../types/business'

interface BusinessState {
  business: BusinessProfile
  features: TenantFeatures
  branches: Array<Branch>
  activeBranchId: string
  updateBusiness: (data: BusinessProfile) => void
  updateFeatures: (data: Partial<TenantFeatures>) => void
  addBranch: (branch: Omit<Branch, 'id'>) => void
  updateBranch: (id: string, branch: Omit<Branch, 'id'>) => void
  toggleBranchStatus: (id: string) => void
  setDefaultBranch: (id: string) => void
  setActiveBranch: (id: string) => void
}

export const useBusinessStore = create<BusinessState>()(
  persist(
    (set) => ({
      business: INITIAL_BUSINESS_PROFILE,
      features: INITIAL_TENANT_FEATURES,
      branches: INITIAL_BRANCHES,
      activeBranchId: 'all',

      updateBusiness: (data) => set({ business: data }),

      updateFeatures: (data) =>
        set((state) => ({
          features: { ...state.features, ...data },
        })),

      addBranch: (branch) =>
        set((state) => {
          const id = `br-${Date.now()}`
          const nextBranches = branch.isDefault
            ? state.branches.map((b) => ({ ...b, isDefault: false }))
            : state.branches
          return {
            branches: [{ ...branch, id }, ...nextBranches],
          }
        }),

      updateBranch: (id, branch) =>
        set((state) => ({
          branches: state.branches.map((b) => {
            if (b.id === id) return { ...branch, id }
            return branch.isDefault ? { ...b, isDefault: false } : b
          }),
        })),

      toggleBranchStatus: (id) =>
        set((state) => ({
          branches: state.branches.map((b) =>
            b.id === id ? { ...b, isActive: !b.isActive } : b,
          ),
        })),

      setDefaultBranch: (id) =>
        set((state) => ({
          branches: state.branches.map((b) => ({
            ...b,
            isDefault: b.id === id,
          })),
        })),

      setActiveBranch: (id) => set({ activeBranchId: id }),
    }),
    {
      name: 'md-pos-business',
      partialize: (state) => ({
        business: state.business,
        features: state.features,
        branches: state.branches,
        activeBranchId: state.activeBranchId,
      }),
    },
  ),
)
