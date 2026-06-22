import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import api from '../lib/api';
import DataTable from '../components/ui/DataTable';
import SearchInput from '../components/ui/SearchInput';

interface AuditLog {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId: string;
  ipAddress: string;
  createdAt: string;
}

interface AuditLogsResponse {
  logs: AuditLog[];
  total: number;
  pages: number;
}

export default function AuditLogsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery<AuditLogsResponse>({
    queryKey: ['admin-audit-logs', search, page],
    queryFn: () =>
      api.get('/api/admin/audit-logs', { params: { search, page, limit: 25 } }).then((r) => r.data),
  });

  const columns: ColumnDef<AuditLog>[] = [
    {
      header: 'Timestamp',
      cell: ({ row }) => (
        <span className="text-sm font-mono text-[#6B7280]">
          {format(new Date(row.original.createdAt), 'MMM d HH:mm:ss')}
        </span>
      ),
    },
    {
      header: 'Actor',
      cell: ({ row }) => (
        <div>
          <p className="text-sm font-medium text-[#111827]">{row.original.actorEmail}</p>
          <p className="text-xs text-[#6B7280]">{row.original.actorRole}</p>
        </div>
      ),
    },
    {
      header: 'Action',
      cell: ({ row }) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[#EEF2FF] text-[#0B4FD8] font-mono">
          {row.original.action}
        </span>
      ),
    },
    {
      header: 'Resource',
      cell: ({ row }) => (
        <div className="text-sm">
          <span className="font-medium">{row.original.resourceType}</span>
          <span className="text-[#9CA3AF] ml-1 font-mono text-xs">{row.original.resourceId.slice(0, 8)}…</span>
        </div>
      ),
    },
    {
      header: 'IP Address',
      cell: ({ row }) => (
        <span className="text-sm font-mono text-[#6B7280]">{row.original.ipAddress}</span>
      ),
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#111827]">Audit Logs</h1>
          <p className="text-sm text-[#6B7280]">{data?.total ?? 0} total events</p>
        </div>
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search logs…" />
      </div>
      <DataTable
        data={data?.logs ?? []}
        columns={columns}
        page={page}
        totalPages={data?.pages ?? 1}
        onPageChange={setPage}
        isLoading={isLoading}
      />
    </div>
  );
}
