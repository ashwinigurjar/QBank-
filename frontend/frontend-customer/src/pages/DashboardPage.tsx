import { useQuery } from '@tanstack/react-query'
import { accountApi } from '../api/accountApi'
import { transactionApi } from '../api/transactionApi'
import { insightApi } from '../api/insightApi'
import { useAuthStore } from '../store/authStore'
import AccountCardRow from '../components/dashboard/AccountCardRow'
import QuickActions from '../components/dashboard/QuickActions'
import AiBudgetNudge from '../components/dashboard/AiBudgetNudge'
import SpendingCategories from '../components/dashboard/SpendingCategories'
import RecentTransactions from '../components/dashboard/RecentTransactions'
import Spinner from '../components/ui/Spinner'

export default function DashboardPage() {
  const { user } = useAuthStore()

  const { data: accountData, isLoading: accountLoading } = useQuery({
    queryKey: ['account-me'],
    queryFn: async () => {
      const res = await accountApi.getMe()
      return res.data
    },
  })

  const { data: recentData } = useQuery({
    queryKey: ['recent-transactions'],
    queryFn: async () => {
      const res = await transactionApi.getRecent()
      return res.data.transactions
    },
  })

  const { data: nudgeData } = useQuery({
    queryKey: ['insight-nudge'],
    queryFn: async () => {
      const res = await insightApi.getNudge()
      return res.data
    },
  })

  const { data: insightsData } = useQuery({
    queryKey: ['insights'],
    queryFn: async () => {
      const res = await insightApi.getInsights()
      return res.data
    },
  })

  if (accountLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner />
      </div>
    )
  }

  const firstName = user?.firstName ?? 'Customer'

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-heading font-bold text-[#111827]">
          Good morning, {firstName} 👋
        </h1>
        <p className="text-sm text-[#6B7280] mt-1">
          {accountData?.account.customerId && (
            <span className="font-mono">Customer ID: {accountData.account.customerId}</span>
          )}
        </p>
      </div>

      {/* Currency account cards */}
      {accountData && (
        <AccountCardRow currencyAccounts={accountData.currencyAccounts} />
      )}

      {/* Quick actions */}
      <QuickActions />

      {/* AI nudge */}
      {nudgeData?.nudge && <AiBudgetNudge nudge={nudgeData.nudge} />}

      {/* Spending categories */}
      {insightsData?.spendingBreakdown && (
        <SpendingCategories data={insightsData.spendingBreakdown} />
      )}

      {/* Recent transactions */}
      <RecentTransactions transactions={recentData ?? []} />
    </div>
  )
}
