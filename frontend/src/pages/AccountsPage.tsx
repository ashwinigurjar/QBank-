import { useQuery } from '@tanstack/react-query'
import { accountsApi } from '../api/accountsApi'
import AccountCard from '../components/dashboard/AccountCard'
import Spinner from '../components/ui/Spinner'

export default function AccountsPage() {
  const { data: accounts = [], isLoading, error } = useQuery({
    queryKey: ['accounts'],
    queryFn: accountsApi.getAccounts,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    )
  }

  if (error) {
    return <p className="text-center text-red-500 py-10">Failed to load accounts.</p>
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#111827]">Accounts</h1>

      {accounts.length === 0 ? (
        <div className="text-center py-16 text-[#6B7280]">
          <p className="text-5xl mb-4">🏦</p>
          <p className="font-medium">No accounts found</p>
          <p className="text-sm mt-1">Contact support to open an account.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {accounts.map((a: Parameters<typeof AccountCard>[0]['account']) => (
            <AccountCard key={a.id} account={a} />
          ))}
        </div>
      )}
    </div>
  )
}
