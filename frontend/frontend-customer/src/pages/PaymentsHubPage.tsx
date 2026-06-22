import { useNavigate } from 'react-router-dom'
import StandingOrderList from '../components/payments/StandingOrderList'

const actions = [
  { title: 'Send Money', description: 'Transfer to someone', icon: '↗', to: '/payments/send', color: 'bg-[#0B4FD8]/10 text-[#0B4FD8]' },
  { title: 'Request Money', description: 'Generate a payment link', icon: '↙', to: '/request', color: 'bg-[#F26522]/10 text-[#F26522]' },
  { title: 'Manage Payees', description: 'View saved payees', icon: '👥', to: '/payees', color: 'bg-[#00C48C]/10 text-[#00C48C]' },
  { title: 'FX Exchange', description: 'Convert currencies', icon: '⇄', to: '/exchange', color: 'bg-[#4F46E5]/10 text-[#4F46E5]' },
]

export default function PaymentsHubPage() {
  const navigate = useNavigate()

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-[#111827] mb-6">Payments</h1>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {actions.map((action) => (
          <button
            key={action.title}
            onClick={() => navigate(action.to)}
            className="bg-white rounded-card border border-[#E5E7EB] p-5 text-left hover:shadow-md transition-shadow"
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl mb-3 ${action.color}`}>
              {action.icon}
            </div>
            <div className="font-semibold text-sm text-[#111827]">{action.title}</div>
            <div className="text-xs text-[#6B7280] mt-1">{action.description}</div>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-card border border-[#E5E7EB] p-5">
        <h2 className="text-base font-semibold text-[#111827] mb-4">Standing Orders</h2>
        <StandingOrderList />
      </div>
    </div>
  )
}
