import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { accountApi } from '../api/accountApi'
import { useAuthStore } from '../store/authStore'
import Spinner from '../components/ui/Spinner'

export default function AccountSwitcherPage() {
  const navigate = useNavigate()
  const { setUser, user } = useAuthStore()

  const { data, isLoading } = useQuery({
    queryKey: ['memberships'],
    queryFn: async () => {
      const res = await accountApi.getMemberships()
      return res.data.memberships
    },
  })

  const switchMutation = useMutation({
    mutationFn: (accountId: string) => accountApi.switchAccount(accountId),
    onSuccess: (_res, accountId) => {
      if (user) {
        setUser({ ...user, accountId })
      }
      navigate('/dashboard')
    },
  })

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F5F7]">
        <Spinner />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B4FD8] to-[#1a3a8f] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-white font-heading font-bold text-2xl">Select Account</div>
          <p className="text-white/70 text-sm mt-1">You have access to multiple accounts</p>
        </div>

        <div className="space-y-3">
          {data?.map((membership) => (
            <button
              key={membership.accountId}
              onClick={() => switchMutation.mutate(membership.accountId)}
              disabled={switchMutation.isPending}
              className="w-full bg-white rounded-card p-5 text-left hover:bg-[#EEF2FF] transition-colors shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-[#111827]">{membership.accountName}</div>
                  <div className="text-sm text-[#6B7280] capitalize">
                    {membership.accountType} • {membership.role}
                  </div>
                </div>
                <span className="text-[#0B4FD8]">→</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
