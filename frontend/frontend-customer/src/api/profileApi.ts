import api from './axios'

export interface Profile {
  identity: {
    id: string
    email: string
    firstName: string
    lastName: string
    phoneNumber: string
    isEmailVerified: boolean
    isPhoneVerified: boolean
    twoFactorEnabled: boolean
  }
  account: {
    id: string
    customerId: string
    accountType: string
    status: string
    nativeCurrency: string
  }
}

export interface Notification {
  id: string
  type: string
  title: string
  isRead: boolean
  createdAt: string
}

export const profileApi = {
  getProfile: () =>
    api.get<Profile>('/api/v1/profile'),

  updateProfile: (payload: { firstName: string; lastName: string; phoneNumber: string }) =>
    api.put<{ identity: Profile['identity'] }>('/api/v1/profile', payload),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    api.put<{ message: string }>('/api/v1/profile/password', payload),

  toggle2fa: (enable: boolean) =>
    api.put<{ qrCodeUrl?: string; secret?: string; message?: string }>('/api/v1/profile/2fa', {
      enable,
    }),

  getNotifications: (params: { page?: number; size?: number } = {}) =>
    api.get<{ content: Notification[]; totalElements: number }>('/api/v1/notifications', {
      params,
    }),

  markRead: (id: string) =>
    api.put<{ isRead: boolean }>(`/api/v1/notifications/${id}/read`),

  markAllRead: () =>
    api.put<{ updatedCount: number }>('/api/v1/notifications/read-all'),
}
