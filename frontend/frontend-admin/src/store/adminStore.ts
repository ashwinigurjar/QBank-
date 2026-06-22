import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AdminRole } from '../types'

interface AdminUserState {
  id: string
  email: string
  fullName: string
  role: AdminRole
  level: number
  clientId: string
}

interface AdminState {
  token: string | null
  adminUser: AdminUserState | null
  setAuth: (token: string, admin: AdminUserState) => void
  logout: () => void
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      token: null,
      adminUser: null,
      setAuth: (token, adminUser) => set({ token, adminUser }),
      logout: () => set({ token: null, adminUser: null }),
    }),
    { name: 'admin-auth' }
  )
)
