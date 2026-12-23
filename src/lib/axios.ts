import axios from 'axios'
import { useAuthStore } from '@/modules/auth'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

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
      const { status } = error.response

      if (status === 401) {
        useAuthStore.getState().logout()
      } else if (status === 503) {
        if (window.location.pathname !== '/maintenance') {
          window.location.assign('/maintenance')
        }
      } else if (status >= 500) {
        if (window.location.pathname !== '/500') {
          window.location.assign('/500')
        }
      }
    }

    return Promise.reject(error)
  },
)
