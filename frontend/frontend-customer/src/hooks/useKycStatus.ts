import { useQuery } from '@tanstack/react-query'
import { kycApi } from '../api/kycApi'
import { useAuthStore } from '../store/authStore'

export function useKycStatus() {
  const { user } = useAuthStore()

  return useQuery({
    queryKey: ['kyc-status', user?.accountId],
    queryFn: async () => {
      const res = await kycApi.getStatus()
      return res.data
    },
    enabled: !!user?.accountId,
    refetchInterval: 30_000,
  })
}
