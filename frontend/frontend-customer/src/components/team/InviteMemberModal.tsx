import { useState } from 'react'
import { teamApi } from '../../api/teamApi'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Input from '../ui/Input'

interface Props {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function InviteMemberModal({ open, onClose, onSuccess }: Props) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('viewer')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleInvite = async () => {
    setLoading(true)
    setError(null)
    try {
      await teamApi.invite({ email, role })
      onSuccess()
      onClose()
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } }
      if (axiosErr.response?.data?.error === 'INDIVIDUAL_ACCOUNT_NO_TEAM') {
        setError('Team features are only available for business accounts.')
      } else {
        setError('Failed to send invite.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Invite Team Member">
      <div className="space-y-4 mb-6">
        <Input
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="colleague@company.com"
        />
        <div>
          <label className="block text-sm font-medium text-[#111827] mb-1">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full py-2 px-4 border border-[#E5E7EB] rounded-lg text-sm bg-white"
          >
            <option value="admin">Admin</option>
            <option value="finance">Finance</option>
            <option value="viewer">Viewer</option>
          </select>
        </div>
      </div>

      {error && <p className="text-sm text-[#FF4D4D] mb-4">{error}</p>}

      <div className="flex gap-3">
        <Button variant="ghost" onClick={onClose} className="flex-1">Cancel</Button>
        <Button loading={loading} onClick={handleInvite} disabled={!email} className="flex-1">
          Send Invite
        </Button>
      </div>
    </Modal>
  )
}
