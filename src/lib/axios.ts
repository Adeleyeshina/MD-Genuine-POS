import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuthStore } from '@/modules/auth'
import { useUiStore } from '@/stores/uiStore'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

const extractErrorMessage = (data: unknown): string | undefined => {
  if (!data || typeof data !== 'object') return undefined
  const record = data as Record<string, unknown>
  if (typeof record.message === 'string' && record.message.trim()) {
    return record.message
  }
  if (typeof record.error === 'string' && record.error.trim()) {
    return record.error
  }
  return undefined
}

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response) {
      const { status, data } = error.response
      const message = extractErrorMessage(data)

      if (status === 401) {
        useAuthStore.getState().logout()
      } else if (status === 404) {
        toast.error(message ?? 'Requested resource was not found')
      } else if (status === 503) {
        useUiStore.getState().setApiError({ status: 503, message })
      } else if (status >= 500) {
        useUiStore.getState().setApiError({ status: 500, message })
      }
    }

    return Promise.reject(error)
  },
)
