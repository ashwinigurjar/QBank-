import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { profileApi } from '../../api/profileApi'
import Button from '../ui/Button'

export default function NotificationList() {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await profileApi.getNotifications()
      return res.data
    },
  })

  const markReadMutation = useMutation({
    mutationFn: (id: string) => profileApi.markRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const markAllMutation = useMutation({
    mutationFn: () => profileApi.markAllRead(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })

  if (isLoading) return <p className="text-sm text-[#6B7280]">Loading…</p>

  const notifications = data?.content ?? []

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-base font-semibold text-[#111827]">Notifications</h3>
        {notifications.some((n) => !n.isRead) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => markAllMutation.mutate()}
            loading={markAllMutation.isPending}
          >
            Mark all read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="text-sm text-[#6B7280]">No notifications.</p>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-card border transition-colors ${
                n.isRead ? 'bg-white border-[#E5E7EB]' : 'bg-[#EEF2FF] border-[#0B4FD8]/20'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className={`text-sm ${n.isRead ? 'text-[#6B7280]' : 'font-medium text-[#111827]'}`}>
                    {n.title}
                  </p>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    {new Date(n.createdAt).toLocaleDateString('en-GB')}
                  </p>
                </div>
                {!n.isRead && (
                  <button
                    onClick={() => markReadMutation.mutate(n.id)}
                    className="text-xs text-[#0B4FD8] hover:underline"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
