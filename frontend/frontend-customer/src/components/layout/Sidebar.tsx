import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { authApi } from '../../api/authApi'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '⊞' },
  { to: '/activity', label: 'Activity', icon: '↕' },
  { to: '/payments', label: 'Payments', icon: '↗' },
  { to: '/exchange', label: 'Exchange', icon: '⇄' },
  { to: '/request', label: 'Request Money', icon: '↙' },
  { to: '/payees', label: 'Payees', icon: '👥' },
  { to: '/cards', label: 'Cards', icon: '💳' },
  { to: '/statements', label: 'Statements', icon: '📄' },
  { to: '/insights', label: 'AI Insights', icon: '✦' },
  { to: '/profile', label: 'Profile', icon: '⚙' },
  { to: '/team', label: 'Team', icon: '🏢' },
]

export default function Sidebar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await authApi.logout()
    } finally {
      logout()
      navigate('/auth')
    }
  }

  return (
    <aside className="w-60 flex-shrink-0 bg-white border-r border-[#E5E7EB] flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-6 border-b border-[#E5E7EB]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#0B4FD8] flex items-center justify-center">
            <span className="text-white font-heading font-bold text-sm">Q</span>
          </div>
          <span className="font-heading font-bold text-[#111827] text-lg">QBank</span>
        </div>
      </div>

      {/* Account info */}
      {user && (
        <div className="px-5 py-4 border-b border-[#E5E7EB]">
          <div className="text-xs text-[#6B7280] mb-1">Signed in as</div>
          <div className="text-sm font-medium text-[#111827] truncate">
            {user.firstName ? `${user.firstName} ${user.lastName ?? ''}` : user.email ?? 'Customer'}
          </div>
          <div className="text-xs text-[#6B7280] mt-0.5 font-mono">{user.accountId?.slice(0, 8)}…</div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-[#EEF2FF] text-[#0B4FD8] font-semibold'
                  : 'text-[#6B7280] hover:bg-[#F5F5F7] hover:text-[#111827]'
              }`
            }
          >
            <span className="w-5 text-center text-base">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-[#E5E7EB]">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#6B7280] hover:bg-[#FFF1F0] hover:text-[#FF4D4D] transition-colors"
        >
          <span>⎋</span>
          Sign Out
        </button>
      </div>
    </aside>
  )
}
