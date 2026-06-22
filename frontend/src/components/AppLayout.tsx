import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/questions', label: 'Questions', icon: '📚' },
  { to: '/exams', label: 'Exams', icon: '📝' },
  { to: '/analytics', label: 'Analytics', icon: '📈' },
  { to: '/team', label: 'Team', icon: '👥' },
]

export default function AppLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-[#0F0F0F] text-[#F5F5F5]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1A1A1A] border-r border-[#2A2A2A] flex flex-col">
        <div className="p-6 border-b border-[#2A2A2A]">
          <h1 className="font-heading text-2xl font-bold text-[#4F46E5]">QBank</h1>
          <p className="text-xs text-[#888] mt-1 capitalize">{user?.role}</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#4F46E5] text-white'
                    : 'text-[#AAAAAA] hover:bg-[#2A2A2A] hover:text-white'
                }`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-[#2A2A2A] space-y-1">
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#4F46E5] text-white'
                  : 'text-[#AAAAAA] hover:bg-[#2A2A2A] hover:text-white'
              }`
            }
          >
            <span>⚙️</span>
            Profile
          </NavLink>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-[#AAAAAA] hover:bg-[#2A2A2A] hover:text-[#FF4D4D] transition-colors"
          >
            <span>🚪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
