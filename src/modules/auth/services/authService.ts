import { apiClient } from '@/lib/axios'
import type { AuthUser } from '../types/rbac'

export interface LoginPayload {
  email: string
  password: string
  rememberMe?: boolean
}

export interface LoginResponse {
  token: string
  user: AuthUser
}

export const loginRequest = async (
  payload: LoginPayload,
): Promise<LoginResponse> => {
  const { data } = await apiClient.post<LoginResponse>('/auth/login', payload)
  return data
}
