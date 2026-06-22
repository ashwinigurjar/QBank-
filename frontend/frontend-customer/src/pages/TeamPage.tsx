import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { teamApi } from '../api/teamApi'
import { useAuthStore } from '../store/authStore'
import TeamMemberTable from '../components/team/TeamMemberTable'
import InviteMemberModal from '../components/team/InviteMemberModal'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import Badge from '../components/ui/Badge'

export default function TeamPage() {
  const queryClient = useQueryClient()
  const { user } = useAuthStore()
  const [showInvite, setShowInvite] = useState(false)

  const { data: members, isLoading } = useQuery({
    queryKey: ['team-members'],
    queryFn: async () => {
      const res = await teamApi.getMembers()
      return res.data.members
    },
  })

  const { data: invites } = useQuery({
    queryKey: ['team-invites'],
    queryFn: async () => {
      const res = await teamApi.getInvites()
      return res.data.invites
    },
  })

  const removeMutation = useMutation({
    mutationFn: (membershipId: string) => teamApi.removeMember(membershipId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['team-members'] }),
  })

  const changeRoleMutation = useMutation({
    mutationFn: ({ membershipId, role }: { membershipId: string; role: string }) =>
      teamApi.changeRole(membershipId, role),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['team-members'] }),
  })

  const revokeInviteMutation = useMutation({
    mutationFn: (id: string) => teamApi.revokeInvite(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['team-invites'] }),
  })

  if (isLoading) return <div className="flex justify-center py-16"><Spinner /></div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold text-[#111827]">Team Access</h1>
        <Button onClick={() => setShowInvite(true)}>+ Invite Member</Button>
      </div>

      {/* Members table */}
      <div className="bg-white rounded-card border border-[#E5E7EB] mb-6 overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E7EB]">
          <h2 className="text-sm font-semibold text-[#111827]">Team Members</h2>
        </div>
        {!members?.length ? (
          <div className="p-8 text-center text-sm text-[#6B7280]">No team members yet.</div>
        ) : (
          <TeamMemberTable
            members={members}
            currentIdentityId={user?.identityId}
            onRemove={(id) => removeMutation.mutate(id)}
            onChangeRole={(id, role) => changeRoleMutation.mutate({ membershipId: id, role })}
          />
        )}
      </div>

      {/* Pending invites */}
      {invites && invites.length > 0 && (
        <div className="bg-white rounded-card border border-[#E5E7EB] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E7EB]">
            <h2 className="text-sm font-semibold text-[#111827]">Pending Invites</h2>
          </div>
          <div className="divide-y divide-[#E5E7EB]">
            {invites.map((invite) => (
              <div key={invite.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <div className="text-sm text-[#111827]">{invite.email}</div>
                  <div className="text-xs text-[#6B7280]">
                    Expires: {new Date(invite.tokenExpiry).toLocaleDateString('en-GB')}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="warning">{invite.role}</Badge>
                  <button
                    onClick={() => revokeInviteMutation.mutate(invite.id)}
                    className="text-xs text-[#FF4D4D] hover:underline"
                  >
                    Revoke
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <InviteMemberModal
        open={showInvite}
        onClose={() => setShowInvite(false)}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['team-invites'] })
          queryClient.invalidateQueries({ queryKey: ['team-members'] })
        }}
      />
    </div>
  )
}
