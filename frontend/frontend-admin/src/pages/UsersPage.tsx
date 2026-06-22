import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { type ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import api from '../lib/api'
import DataTable from '../components/DataTable'

interface AdminUser {
  id: string
  email: string
  name: string
  role: string
  status: 'active' | 'suspended'
  createdAt: string
  orgName?: string
}

interface UsersResponse {
  users: AdminUser[]
  total: number
}

export default function UsersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const { data, isLoading } = useQuery<UsersResponse>({
    queryKey: ['admin-users', search, statusFilter],
    queryFn: () =>
      api
        .get('/api/admin/users', { params: { search, status: statusFilter || undefined } })
        .then((r) => r.data),
  })

  const suspendMutation = useMutation({
    mutationFn: (userId: string) => api.post(`/api/admin/users/${userId}/suspend`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  })

  const unsuspendMutation = useMutation({
    mutationFn: (userId: string) => api.post(`/api/admin/users/${userId}/unsuspend`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  })

  const columns: ColumnDef<AdminUser>[] = [
    { header: 'Name', accessorKey: 'name' },
    { header: 'Email', accessorKey: 'email' },
    { header: 'Role', accessorKey: 'role', cell: (c) => (
      <span className="capitalize text-xs bg-[#2A2A2A] px-2 py-0.5 rounded-full">
        {c.getValue() as string}
      </span>
    )},
    { header: 'Organization', accessorKey: 'orgName', cell: (c) => (c.getValue() as string) ?? '—' },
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
      header: 'Joined',
      accessorKey: 'createdAt',
      cell: (c) => format(new Date(c.getValue() as string), 'MMM d, yyyy'),
    },
    {
      header: 'Actions',
      id: 'actions',
      cell: (c) => {
        const user = c.row.original
        return user.status === 'active' ? (
          <button
            onClick={() => suspendMutation.mutate(user.id)}
            className="text-xs text-[#FF4D4D] hover:underline"
          >
            Suspend
          </button>
        ) : (
          <button
            onClick={() => unsuspendMutation.mutate(user.id)}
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
      <h2 className="font-heading text-2xl font-bold text-white mb-6">Users</h2>

      <div className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2 text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#4F46E5]"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#4F46E5]"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      <div className="text-xs text-[#888] mb-3">{data?.total ?? 0} users total</div>

      <DataTable data={data?.users ?? []} columns={columns} isLoading={isLoading} />
    </div>
  )
}
