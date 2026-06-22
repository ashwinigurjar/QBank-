import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import api from '../lib/api';
import DataTable from '../components/ui/DataTable';
import SearchInput from '../components/ui/SearchInput';
import Badge from '../components/ui/Badge';

interface Loan {
  id: string;
  borrowerName: string;
  borrowerEmail: string;
  amount: number;
  currency: string;
  status: 'pending_approval' | 'active' | 'paid' | 'defaulted' | 'rejected';
  interestRate: number;
  termMonths: number;
  organizationName: string;
  createdAt: string;
}

interface LoansResponse {
  loans: Loan[];
  total: number;
  pages: number;
}

const statusVariant = (s: Loan['status']) => {
  const map: Record<Loan['status'], 'warning' | 'success' | 'info' | 'danger' | 'default'> = {
    pending_approval: 'warning',
    active: 'success',
    paid: 'info',
    defaulted: 'danger',
    rejected: 'default',
  };
  return map[s];
};

export default function LoansPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const navigate = useNavigate();

  const { data, isLoading } = useQuery<LoansResponse>({
    queryKey: ['admin-loans', search, page, statusFilter],
    queryFn: () =>
      api
        .get('/api/admin/loans', { params: { search, page, limit: 20, status: statusFilter || undefined } })
        .then((r) => r.data),
  });

  const columns: ColumnDef<Loan>[] = [
    {
      header: 'Borrower',
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-[#111827]">{row.original.borrowerName}</p>
          <p className="text-xs text-[#6B7280]">{row.original.borrowerEmail}</p>
        </div>
      ),
    },
    {
      header: 'Amount',
      cell: ({ row }) => (
        <span className="font-semibold">
          {row.original.currency} {row.original.amount.toLocaleString()}
        </span>
      ),
    },
    { header: 'Rate', cell: ({ row }) => <span>{row.original.interestRate}%</span> },
    { header: 'Term', cell: ({ row }) => <span>{row.original.termMonths} mo</span> },
    { header: 'Organization', cell: ({ row }) => <span className="text-sm">{row.original.organizationName}</span> },
    {
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant={statusVariant(row.original.status)}>
          {row.original.status.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      header: 'Applied',
      cell: ({ row }) => (
        <span className="text-sm text-[#6B7280]">{format(new Date(row.original.createdAt), 'MMM d, yyyy')}</span>
      ),
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <button
          onClick={() => navigate(`/loans/${row.original.id}`)}
          className="text-sm text-[#0B4FD8] hover:underline"
        >
          View
        </button>
      ),
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#111827]">Loans</h1>
          <p className="text-sm text-[#6B7280]">{data?.total ?? 0} total loans</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0B4FD8]/30"
          >
            <option value="">All Statuses</option>
            <option value="pending_approval">Pending Approval</option>
            <option value="active">Active</option>
            <option value="paid">Paid</option>
            <option value="defaulted">Defaulted</option>
            <option value="rejected">Rejected</option>
          </select>
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search loans…" />
        </div>
      </div>
      <DataTable
        data={data?.loans ?? []}
        columns={columns}
        page={page}
        totalPages={data?.pages ?? 1}
        onPageChange={setPage}
        isLoading={isLoading}
      />
    </div>
  );
}
