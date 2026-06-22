import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ArrowLeftRight,
  CreditCard,
  Sparkles,
  User,
  Wallet,
  X,
} from 'lucide-react'

interface Props {
  open: boolean
  onClose: () => void
}

const NAV = [
  { to: '/', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { to: '/transactions', icon: <ArrowLeftRight size={18} />, label: 'Transactions' },
  { to: '/transfer', icon: <Wallet size={18} />, label: 'Transfer' },
  { to: '/cards', icon: <CreditCard size={18} />, label: 'Cards' },
  { to: '/insights', icon: <Sparkles size={18} />, label: 'AI Insights' },
  { to: '/profile', icon: <User size={18} />, label: 'Profile' },
]

export default function Sidebar({ open, onClose }: Props) {
  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-[#E5E7EB] flex flex-col
        transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full'}
        lg:relative lg:translate-x-0 lg:flex
      `}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-[#E5E7EB]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-[8px] bg-[#4361EE] flex items-center justify-center">
            <Wallet size={16} className="text-white" />
          </div>
          <span className="font-heading font-bold text-[#111827] text-lg">NovaPay</span>
        </div>
        <button
          className="text-[#6B7280] hover:text-[#111827] lg:hidden"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-[8px] text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#EEF2FF] text-[#4361EE]'
                  : 'text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]'
              }`
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-[#E5E7EB]">
        <p className="text-xs text-[#9CA3AF]">NovaPay v1.0.0</p>
        <p className="text-xs text-[#9CA3AF]">Licensed & Regulated</p>
      </div>
    </aside>
  )
}
