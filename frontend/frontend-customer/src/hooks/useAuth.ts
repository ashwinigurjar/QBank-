import { useAuthStore } from '../store/authStore'

export function useAuth() {
  const { user, isAuthenticated, setUser, updateAccountId, updateKycStatus, logout } = useAuthStore()

  return {
    user,
    isAuthenticated,
    setUser,
    updateAccountId,
    updateKycStatus,
    logout,
  }
}
