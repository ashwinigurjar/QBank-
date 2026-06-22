import { Menu, Bell, Search } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useState } from 'react'

interface Props {
  onMenuClick: () => void
}

export default function TopBar({ onMenuClick }: Props) {
  const { user } = useAuthStore()
  const [searchOpen, setSearchOpen] = useState(false)

  return (
    <header className="h-16 bg-white border-b border-[#E5E7EB] flex items-center px-4 sm:px-6 gap-4">
      <button
        onClick={onMenuClick}
        className="lg:hidden text-[#6B7280] hover:text-[#111827] transition-colors"
      >
        <Menu size={22} />
      </button>

      {/* Search */}
      <div className="flex-1 max-w-sm hidden sm:flex">
        {searchOpen ? (
          <input
            autoFocus
            type="text"
            placeholder="Search transactions..."
            className="w-full border border-[#E5E7EB] rounded-[8px] py-2 px-3 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
            onBlur={() => setSearchOpen(false)}
          />
        ) : (
          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 text-[#9CA3AF] hover:text-[#6B7280] transition-colors text-sm"
          >
            <Search size={16} />
            Search…
          </button>
        )}
      </div>

      <div className="ml-auto flex items-center gap-3">
        <button className="relative text-[#6B7280] hover:text-[#111827] transition-colors">
          <Bell size={20} />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4361EE] to-[#7B91F5] flex items-center justify-center text-white text-sm font-bold">
            {(user?.fullName ?? user?.email ?? 'U').charAt(0).toUpperCase()}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-[#111827] leading-tight">
              {user?.fullName ?? 'User'}
            </p>
            <p className="text-xs text-[#9CA3AF]">{user?.email ?? ''}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
