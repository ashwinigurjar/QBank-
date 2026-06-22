import { useState } from 'react'
import { User, Settings, LogOut } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useNavigate } from 'react-router-dom'

export default function ProfilePopover() {
  const [open, setOpen] = useState(false)
  const { logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-9 h-9 rounded-full bg-[#0B4FD8] flex items-center justify-center text-white hover:bg-[#0843b8] transition-colors"
      >
        <User size={16} />
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-1 bg-white rounded-[12px] border border-[#E5E7EB] shadow-lg w-44 z-50 py-1">
          <button
            onClick={() => { navigate('/profile'); setOpen(false) }}
            className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-[#111827] hover:bg-[#F5F5F7]"
          >
            <Settings size={14} />
            Settings
          </button>
          <hr className="my-1 border-[#E5E7EB]" />
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-[#FF4D4D] hover:bg-[#FFF5F5]"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      )}
    </div>
  )
}
