import apiClient from './client'

export const authApi = {
  login: async (payload: { email: string; password: string }) => {
    const res = await apiClient.post('/api/auth/customer/login', payload)
    return res.data as {
      accessToken: string
      refreshToken: string
      user: { id: string; email: string; firstName: string; lastName: string }
    }
  },

  register: async (payload: {
    firstName: string
    lastName: string
    email: string
    password: string
    phoneNumber?: string
  }) => {
    const res = await apiClient.post('/api/auth/customer/register', payload)
    return res.data
  },

  forgotPassword: async (payload: { email: string }) => {
    const res = await apiClient.post('/api/auth/customer/forgot-password', payload)
    return res.data
  },

  resetPassword: async (payload: { token: string; newPassword: string }) => {
    const res = await apiClient.post('/api/auth/customer/reset-password', payload)
    return res.data
  },

  refreshToken: async (refreshToken: string) => {
    const res = await apiClient.post('/api/auth/customer/refresh', { refreshToken })
    return res.data as { accessToken: string; refreshToken: string }
  },

  logout: async () => {
    const res = await apiClient.post('/api/auth/customer/logout')
    return res.data
  },
}
