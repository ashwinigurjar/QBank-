import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { teamApi } from '../../api/teamApi'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { format } from 'date-fns'

interface Invite {
  id: string
  email: string
  role: string
  expiresAt: string
}

export default function PendingInvitesList() {
  const queryClient = useQueryClient()
  const { data } = useQuery({
    queryKey: ['team-invites'],
    queryFn: () => teamApi.getInvites().then((r) => r.data),
  })

  const revokeMutation = useMutation({
    mutationFn: (id: string) => teamApi.revokeInvite(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['team-invites'] }),
  })

  const invites = (data as { invites?: Invite[] })?.invites ?? []

  if (invites.length === 0) return null

  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-5">
      <h3 className="text-sm font-semibold text-[#111827] mb-3">Pending Invites</h3>
      <div className="divide-y divide-[#E5E7EB]">
        {invites.map((inv) => (
          <div key={inv.id} className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm text-[#111827]">{inv.email}</p>
              <p className="text-xs text-[#6B7280]">
                <Badge variant="warning">{inv.role}</Badge> · Expires {format(new Date(inv.expiresAt), 'dd MMM')}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => revokeMutation.mutate(inv.id)}
              loading={revokeMutation.isPending}
            >
              Revoke
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}
