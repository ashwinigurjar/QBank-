import { useQuery, useQueryClient } from '@tanstack/react-query'
import { profileApi } from '../api/profileApi'
import PersonalInfo from '../components/profile/PersonalInfo'
import SecuritySettings from '../components/profile/SecuritySettings'
import NotificationList from '../components/profile/NotificationList'
import Spinner from '../components/ui/Spinner'
import { useState } from 'react'

type Tab = 'personal' | 'security' | 'notifications' | 'support'

export default function ProfilePage() {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<Tab>('personal')

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const res = await profileApi.getProfile()
      return res.data
    },
  })

  if (isLoading) return <div className="flex justify-center py-16"><Spinner /></div>
  if (!data) return null

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'personal', label: 'Personal Info' },
    { id: 'security', label: 'Security' },
    { id: 'notifications', label: 'Notifications' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-[#111827] mb-6">Profile & Settings</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-[#E5E7EB]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === tab.id
                ? 'border-[#0B4FD8] text-[#0B4FD8]'
                : 'border-transparent text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="max-w-lg">
        <div className="bg-white rounded-card border border-[#E5E7EB] p-6">
          {activeTab === 'personal' && (
            <PersonalInfo
              profile={data}
              onUpdated={() => {
                refetch()
                queryClient.invalidateQueries({ queryKey: ['profile'] })
              }}
            />
          )}

          {activeTab === 'security' && (
            <SecuritySettings
              twoFactorEnabled={data.identity.twoFactorEnabled}
              onUpdated={() => refetch()}
            />
          )}

          {activeTab === 'notifications' && <NotificationList />}
        </div>
      </div>
    </div>
  )
}
