import { formatDistanceToNow } from 'date-fns'

interface Notification {
  id: string
  type: string
  message: string
  read: boolean
  createdAt: string
}

interface Props {
  notifications: Notification[]
  onMarkRead: (id: string) => void
}

const typeIcon: Record<string, string> = {
  transaction: '💳',
  budget: '📊',
  security: '🔒',
  system: '📢',
  insight: '💡',
}

export default function NotificationList({ notifications, onMarkRead }: Props) {
  const unread = notifications.filter((n) => !n.read)
  const read = notifications.filter((n) => n.read)

  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-[#111827]">Notifications</h2>
        {unread.length > 0 && (
          <span className="text-xs bg-[#6366F1] text-white px-2 py-0.5 rounded-full">
            {unread.length} new
          </span>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="text-sm text-[#6B7280] text-center py-6">No notifications</p>
      ) : (
        <div className="space-y-2">
          {[...unread, ...read].map((n) => (
            <div
              key={n.id}
              className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
                n.read ? 'bg-[#F9FAFB]' : 'bg-[#EEF2FF] border border-[#C7D2FE]'
              }`}
            >
              <span className="text-xl mt-0.5">
                {typeIcon[n.type] ?? '🔔'}
              </span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${n.read ? 'text-[#6B7280]' : 'text-[#111827] font-medium'}`}>
                  {n.message}
                </p>
                <p className="text-xs text-[#9CA3AF] mt-0.5">
                  {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                </p>
              </div>
              {!n.read && (
                <button
                  onClick={() => onMarkRead(n.id)}
                  className="text-xs text-[#6366F1] hover:underline shrink-0"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
