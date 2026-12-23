import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UiState {
  isSidebarCollapsed: boolean
  isMobileSidebarOpen: boolean
  isHeaderCollapsed: boolean
  toggleSidebarCollapse: () => void
  toggleHeaderCollapse: () => void
  setMobileSidebarOpen: (open: boolean) => void
  closeMobileSidebar: () => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      isSidebarCollapsed: false,
      isMobileSidebarOpen: false,
      isHeaderCollapsed: false,

      toggleSidebarCollapse: () =>
        set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),

      toggleHeaderCollapse: () =>
        set((state) => ({ isHeaderCollapsed: !state.isHeaderCollapsed })),

      setMobileSidebarOpen: (open) => set({ isMobileSidebarOpen: open }),

      closeMobileSidebar: () => set({ isMobileSidebarOpen: false }),
    }),
    {
      name: 'md-pos-ui',
      partialize: (state) => ({
        isSidebarCollapsed: state.isSidebarCollapsed,
      }),
    },
  ),
)
