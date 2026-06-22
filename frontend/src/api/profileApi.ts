import apiClient from './client'

interface UpdateProfilePayload {
  firstName: string
  lastName: string
  phoneNumber: string
}

interface ChangePasswordPayload {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export const profileApi = {
  getProfile: async () => {
    const res = await apiClient.get('/api/customer/profile')
    return res.data
  },

  updateProfile: async (payload: UpdateProfilePayload) => {
    const res = await apiClient.patch('/api/customer/profile', payload)
    return res.data
  },

  changePassword: async (payload: ChangePasswordPayload) => {
    const res = await apiClient.post('/api/customer/profile/change-password', payload)
    return res.data
  },

  markNotificationRead: async (id: string) => {
    const res = await apiClient.patch(`/api/customer/notifications/${id}/read`)
    return res.data
  },
}
