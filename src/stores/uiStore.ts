import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface ApiErrorState {
  status: 500 | 503
  message?: string
}

interface UiState {
  isSidebarCollapsed: boolean
  isMobileSidebarOpen: boolean
  isHeaderCollapsed: boolean
  apiError: ApiErrorState | null
  toggleSidebarCollapse: () => void
  toggleHeaderCollapse: () => void
  setMobileSidebarOpen: (open: boolean) => void
  closeMobileSidebar: () => void
  setApiError: (error: ApiErrorState | null) => void
  clearApiError: () => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      isSidebarCollapsed: false,
      isMobileSidebarOpen: false,
      isHeaderCollapsed: false,
      apiError: null,

      toggleSidebarCollapse: () =>
        set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),

      toggleHeaderCollapse: () =>
        set((state) => ({ isHeaderCollapsed: !state.isHeaderCollapsed })),

      setMobileSidebarOpen: (open) => set({ isMobileSidebarOpen: open }),

      closeMobileSidebar: () => set({ isMobileSidebarOpen: false }),

      setApiError: (error) => set({ apiError: error }),

      clearApiError: () => set({ apiError: null }),
    }),
    {
      name: 'md-pos-ui',
      partialize: (state) => ({
        isSidebarCollapsed: state.isSidebarCollapsed,
      }),
    },
  ),
)
