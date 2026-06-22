import { Send, Download, ArrowLeftRight, CreditCard, QrCode, Landmark } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface Action {
  icon: React.ReactNode
  label: string
  color: string
  bg: string
  onClick: () => void
}

export default function QuickActions() {
  const navigate = useNavigate()

  const actions: Action[] = [
    {
      icon: <Send size={18} />,
      label: 'Send',
      color: 'text-[#4361EE]',
      bg: 'bg-[#EEF2FF]',
      onClick: () => navigate('/transfer'),
    },
    {
      icon: <Download size={18} />,
      label: 'Receive',
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      onClick: () => navigate('/deposit'),
    },
    {
      icon: <ArrowLeftRight size={18} />,
      label: 'Exchange',
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      onClick: () => navigate('/exchange'),
    },
    {
      icon: <CreditCard size={18} />,
      label: 'Cards',
      color: 'text-orange-600',
      bg: 'bg-orange-50',
      onClick: () => navigate('/cards'),
    },
    {
      icon: <QrCode size={18} />,
      label: 'QR Pay',
      color: 'text-cyan-600',
      bg: 'bg-cyan-50',
      onClick: () => navigate('/transfer?mode=qr'),
    },
    {
      icon: <Landmark size={18} />,
      label: 'Bank',
      color: 'text-slate-600',
      bg: 'bg-slate-100',
      onClick: () => navigate('/transfer?mode=bank'),
    },
  ]

  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-4">
      <h3 className="text-sm font-semibold text-[#6B7280] mb-3 uppercase tracking-wide">
        Quick Actions
      </h3>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {actions.map((action) => (
          <button
            key={action.label}
            onClick={action.onClick}
            className="flex flex-col items-center gap-2 p-3 rounded-[10px] hover:bg-[#F9FAFB] transition-colors group"
          >
            <div
              className={`w-10 h-10 rounded-full ${action.bg} ${action.color} flex items-center justify-center group-hover:scale-110 transition-transform`}
            >
              {action.icon}
            </div>
            <span className="text-xs font-medium text-[#374151]">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
