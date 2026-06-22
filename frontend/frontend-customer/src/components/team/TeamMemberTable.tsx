import type { TeamMember } from '../../api/teamApi'
import Badge from '../ui/Badge'
import Button from '../ui/Button'

interface Props {
  members: TeamMember[]
  onRemove: (membershipId: string) => void
  onChangeRole: (membershipId: string, role: string) => void
  currentIdentityId?: string
}

export default function TeamMemberTable({ members, onRemove, onChangeRole, currentIdentityId }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#E5E7EB]">
            <th className="text-left py-3 px-4 text-[#6B7280] font-medium">Member</th>
            <th className="text-left py-3 px-4 text-[#6B7280] font-medium">Role</th>
            <th className="text-left py-3 px-4 text-[#6B7280] font-medium">Status</th>
            <th className="text-left py-3 px-4 text-[#6B7280] font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E5E7EB]">
          {members.map((member) => {
            const isCurrentUser = member.identityId === currentIdentityId
            return (
              <tr key={member.membershipId} className="hover:bg-[#F5F5F7]">
                <td className="py-3 px-4">
                  <div className="font-medium text-[#111827]">{member.fullName}</div>
                  <div className="text-xs text-[#6B7280]">{member.email}</div>
                </td>
                <td className="py-3 px-4">
                  {isCurrentUser ? (
                    <Badge variant="info">{member.role}</Badge>
                  ) : (
                    <select
                      value={member.role}
                      onChange={(e) => onChangeRole(member.membershipId, e.target.value)}
                      className="text-xs border border-[#E5E7EB] rounded-lg px-2 py-1 bg-white"
                    >
                      <option value="admin">Admin</option>
                      <option value="finance">Finance</option>
                      <option value="viewer">Viewer</option>
                    </select>
                  )}
                </td>
                <td className="py-3 px-4">
                  <Badge variant={member.status === 'active' ? 'success' : 'warning'}>
                    {member.status}
                  </Badge>
                </td>
                <td className="py-3 px-4">
                  {!isCurrentUser && member.role !== 'owner' && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => onRemove(member.membershipId)}
                    >
                      Remove
                    </Button>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
