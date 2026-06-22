import { useState } from 'react'
import { ChevronDown, Check } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { accountApi } from '../../api/accountApi'
import { useQueryClient } from '@tanstack/react-query'

export default function AccountSelector() {
  const [open, setOpen] = useState(false)
  const { memberships, accountId, setAccountId } = useAuthStore()
  const queryClient = useQueryClient()

  const current = memberships.find((m) => m.accountId === accountId)

  const handleSwitch = async (id: string) => {
    if (id === accountId) {
      setOpen(false)
      return
    }
    try {
      await accountApi.switchAccount(id)
      setAccountId(id)
      await queryClient.invalidateQueries()
    } catch {
      // ignore
    }
    setOpen(false)
  }

  if (!memberships || memberships.length <= 1) return null

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F5F5F7] hover:bg-[#E5E7EB] text-sm text-[#111827] transition-colors"
      >
        <span className="font-medium truncate max-w-[120px]">{current?.accountName ?? 'Select Account'}</span>
        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-full mt-1 left-0 bg-white rounded-[12px] border border-[#E5E7EB] shadow-lg w-56 z-50 py-1">
          {memberships.map((m) => (
            <button
              key={m.accountId}
              onClick={() => handleSwitch(m.accountId)}
              className="flex items-center justify-between w-full px-4 py-2.5 text-sm hover:bg-[#F5F5F7] transition-colors"
            >
              <div className="text-left">
                <p className="font-medium text-[#111827] truncate">{m.accountName}</p>
                <p className="text-xs text-[#6B7280] capitalize">{m.role}</p>
              </div>
              {m.accountId === accountId && <Check size={14} className="text-[#0B4FD8]" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
