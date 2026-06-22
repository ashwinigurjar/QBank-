import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import api from '../lib/api';
import DataTable from '../components/ui/DataTable';
import SearchInput from '../components/ui/SearchInput';
import Badge from '../components/ui/Badge';

interface Transaction {
  id: string;
  type: string;
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'failed';
  fromAccount: string;
  toAccount: string;
  organizationName: string;
  createdAt: string;
}

interface TxnsResponse {
  transactions: Transaction[];
  total: number;
  pages: number;
}

const statusVariant = (s: Transaction['status']) =>
  s === 'completed' ? 'success' : s === 'failed' ? 'danger' : 'warning';

export default function TransactionsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useQuery<TxnsResponse>({
    queryKey: ['admin-transactions', search, page, statusFilter],
    queryFn: () =>
      api
        .get('/api/admin/transactions', { params: { search, page, limit: 20, status: statusFilter || undefined } })
        .then((r) => r.data),
  });

  const columns: ColumnDef<Transaction>[] = [
    {
      header: 'Transaction',
      cell: ({ row }) => (
        <div>
          <p className="font-mono text-xs text-[#6B7280]">{row.original.id.slice(0, 8)}…</p>
          <p className="text-sm font-medium capitalize">{row.original.type.replace('_', ' ')}</p>
        </div>
      ),
    },
    {
      header: 'Amount',
      cell: ({ row }) => (
        <span className="font-semibold text-[#111827]">
          {row.original.currency} {row.original.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      header: 'From → To',
      cell: ({ row }) => (
        <div className="text-xs text-[#6B7280]">
          <p>{row.original.fromAccount}</p>
          <p>→ {row.original.toAccount}</p>
        </div>
      ),
    },
    { header: 'Organization', cell: ({ row }) => <span className="text-sm">{row.original.organizationName}</span> },
    {
      header: 'Status',
      cell: ({ row }) => <Badge variant={statusVariant(row.original.status)}>{row.original.status}</Badge>,
    },
    {
      header: 'Date',
      cell: ({ row }) => (
        <span className="text-sm text-[#6B7280]">{format(new Date(row.original.createdAt), 'MMM d, yyyy HH:mm')}</span>
      ),
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#111827]">Transactions</h1>
          <p className="text-sm text-[#6B7280]">{data?.total ?? 0} total transactions</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0B4FD8]/30"
          >
            <option value="">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search transactions…" />
        </div>
      </div>
      <DataTable
        data={data?.transactions ?? []}
        columns={columns}
        page={page}
        totalPages={data?.pages ?? 1}
        onPageChange={setPage}
        isLoading={isLoading}
      />
    </div>
  );
}
