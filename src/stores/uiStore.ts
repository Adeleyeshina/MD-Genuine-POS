import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UiState {
  isSidebarCollapsed: boolean
  isMobileSidebarOpen: boolean
  toggleSidebarCollapse: () => void
  setMobileSidebarOpen: (open: boolean) => void
  closeMobileSidebar: () => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      isSidebarCollapsed: false,
      isMobileSidebarOpen: false,

      toggleSidebarCollapse: () =>
        set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),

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
