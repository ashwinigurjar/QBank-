import { useNavigate } from 'react-router-dom'

const actions = [
  { label: 'Send Money', icon: '↗', to: '/payments/send', color: 'bg-[#0B4FD8]/10 text-[#0B4FD8]' },
  { label: 'Request', icon: '↙', to: '/request', color: 'bg-[#F26522]/10 text-[#F26522]' },
  { label: 'Exchange', icon: '⇄', to: '/exchange', color: 'bg-[#00C48C]/10 text-[#00C48C]' },
  { label: 'Statements', icon: '📄', to: '/statements', color: 'bg-[#6B7280]/10 text-[#6B7280]' },
]

export default function QuickActions() {
  const navigate = useNavigate()

  return (
    <div className="grid grid-cols-4 gap-3 mb-6">
      {actions.map((action) => (
        <button
          key={action.label}
          onClick={() => navigate(action.to)}
          className="flex flex-col items-center gap-2 p-4 bg-white rounded-card border border-[#E5E7EB] hover:shadow-md transition-shadow"
        >
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${action.color}`}>
            {action.icon}
          </div>
          <span className="text-xs font-medium text-[#111827]">{action.label}</span>
        </button>
      ))}
    </div>
  )
}
