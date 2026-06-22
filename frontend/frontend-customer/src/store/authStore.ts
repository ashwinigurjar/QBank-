import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface AuthUser {
  identityId: string
  accountId: string | null
  email?: string
  firstName?: string
  lastName?: string
  role?: string
  kycStatus: string
}

interface AuthState {
  user: AuthUser | null
  isAuthenticated: boolean
  setUser: (user: AuthUser) => void
  updateAccountId: (accountId: string) => void
  updateKycStatus: (status: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      setUser: (user) => set({ user, isAuthenticated: true }),

      updateAccountId: (accountId) =>
        set((state) => ({
          user: state.user ? { ...state.user, accountId } : null,
        })),

      updateKycStatus: (kycStatus) =>
        set((state) => ({
          user: state.user ? { ...state.user, kycStatus } : null,
        })),

      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'qbank-auth',
      // Only persist user object — NO tokens (those are httpOnly cookies)
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
)
