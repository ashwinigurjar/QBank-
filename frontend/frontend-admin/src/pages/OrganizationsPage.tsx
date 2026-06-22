import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { type ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import api from '../lib/api'
import DataTable from '../components/DataTable'

interface AdminOrg {
  id: string
  name: string
  plan: string
  memberCount: number
  status: 'active' | 'suspended'
  createdAt: string
  ownerEmail: string
}

interface OrgsResponse {
  organizations: AdminOrg[]
  total: number
}

export default function OrganizationsPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')

  const { data, isLoading } = useQuery<OrgsResponse>({
    queryKey: ['admin-orgs', search],
    queryFn: () =>
      api.get('/api/admin/organizations', { params: { search: search || undefined } }).then((r) => r.data),
  })

  const suspendMutation = useMutation({
    mutationFn: (id: string) => api.post(`/api/admin/organizations/${id}/suspend`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-orgs'] }),
  })

  const unsuspendMutation = useMutation({
    mutationFn: (id: string) => api.post(`/api/admin/organizations/${id}/unsuspend`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-orgs'] }),
  })

  const columns: ColumnDef<AdminOrg>[] = [
    { header: 'Name', accessorKey: 'name' },
    { header: 'Owner', accessorKey: 'ownerEmail' },
    {
      header: 'Plan',
      accessorKey: 'plan',
      cell: (c) => (
        <span className="text-xs bg-[#4F46E5]/20 text-[#4F46E5] px-2 py-0.5 rounded-full capitalize">
          {c.getValue() as string}
        </span>
      ),
    },
    { header: 'Members', accessorKey: 'memberCount' },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: (c) => {
        const v = c.getValue() as string
        return (
          <span className={`text-xs px-2 py-0.5 rounded-full ${v === 'active' ? 'bg-[#10B981]/20 text-[#10B981]' : 'bg-[#FF4D4D]/20 text-[#FF4D4D]'}`}>
            {v}
          </span>
        )
      },
    },
    {
      header: 'Created',
      accessorKey: 'createdAt',
      cell: (c) => format(new Date(c.getValue() as string), 'MMM d, yyyy'),
    },
    {
      header: 'Actions',
      id: 'actions',
      cell: (c) => {
        const org = c.row.original
        return org.status === 'active' ? (
          <button
            onClick={() => suspendMutation.mutate(org.id)}
            className="text-xs text-[#FF4D4D] hover:underline"
          >
            Suspend
          </button>
        ) : (
          <button
            onClick={() => unsuspendMutation.mutate(org.id)}
            className="text-xs text-[#10B981] hover:underline"
          >
            Unsuspend
          </button>
        )
      },
    },
  ]

  return (
    <div className="p-8">
      <h2 className="font-heading text-2xl font-bold text-white mb-6">Organizations</h2>

      <div className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder="Search organizations…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2 text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#4F46E5]"
        />
      </div>

      <div className="text-xs text-[#888] mb-3">{data?.total ?? 0} organizations total</div>

      <DataTable data={data?.organizations ?? []} columns={columns} isLoading={isLoading} />
    </div>
  )
}
