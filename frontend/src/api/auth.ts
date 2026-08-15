import apiClient from './client'
import type { LoginRequest, LoginResponse, User } from '../types'

export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    // OAuth2 form-encoded — backend expects /auth/login
    const formData = new URLSearchParams()
    formData.append('username', data.username)
    formData.append('password', data.password)
    const res = await apiClient.post<LoginResponse>('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
    return res.data
  },

  me: async (): Promise<User> => {
    const res = await apiClient.get<User>('/auth/me')
    return res.data
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout')
  },
}
