import api from './axios'

export interface TeamMember {
  membershipId: string
  identityId: string
  fullName: string
  email: string
  role: string
  status: string
  joinedAt: string | null
}

export interface Invite {
  id: string
  email: string
  role: string
  tokenExpiry: string
}

export const teamApi = {
  getMembers: () =>
    api.get<{ members: TeamMember[] }>('/api/v1/team'),

  invite: (payload: { email: string; role: string }) =>
    api.post<{ inviteId: string; tokenExpiry: string }>('/api/v1/team/invite', payload),

  changeRole: (membershipId: string, role: string) =>
    api.put<{ membership: TeamMember }>(`/api/v1/team/${membershipId}/role`, { role }),

  removeMember: (membershipId: string) =>
    api.delete<{ message: string }>(`/api/v1/team/${membershipId}`),

  getInvites: () =>
    api.get<{ invites: Invite[] }>('/api/v1/team/invites'),

  revokeInvite: (id: string) =>
    api.delete<{ message: string }>(`/api/v1/team/invites/${id}`),
}
