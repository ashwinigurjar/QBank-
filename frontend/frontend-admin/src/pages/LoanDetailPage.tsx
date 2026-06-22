import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import api from '../lib/api';
import Badge from '../components/ui/Badge';

interface LoanDetail {
  id: string;
  borrowerName: string;
  borrowerEmail: string;
  borrowerId: string;
  organizationName: string;
  amount: number;
  currency: string;
  interestRate: number;
  termMonths: number;
  status: 'pending_approval' | 'active' | 'paid' | 'defaulted' | 'rejected';
  purpose: string;
  monthlyPayment: number;
  totalRepayable: number;
  disbursedAt: string | null;
  createdAt: string;
  repaymentSchedule: { dueDate: string; amount: number; status: string }[];
}

const statusVariant = (s: LoanDetail['status']) => {
  const map: Record<LoanDetail['status'], 'warning' | 'success' | 'info' | 'danger' | 'default'> = {
    pending_approval: 'warning',
    active: 'success',
    paid: 'info',
    defaulted: 'danger',
    rejected: 'default',
  };
  return map[s];
};

export default function LoanDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: loan, isLoading } = useQuery<LoanDetail>({
    queryKey: ['admin-loan', id],
    queryFn: () => api.get(`/api/admin/loans/${id}`).then((r) => r.data),
  });

  const approveMutation = useMutation({
    mutationFn: () => api.patch(`/api/admin/loans/${id}/approve`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-loan', id] }),
  });

  const rejectMutation = useMutation({
    mutationFn: () => api.patch(`/api/admin/loans/${id}/reject`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-loan', id] }),
  });

  if (isLoading) {
    return <div className="p-6"><div className="h-48 bg-[#F3F4F6] rounded-xl animate-pulse" /></div>;
  }
  if (!loan) return null;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-[#6B7280] hover:text-[#111827]">
        <ArrowLeft size={16} /> Back to Loans
      </button>

      <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-heading text-xl font-bold text-[#111827]">
              {loan.currency} {loan.amount.toLocaleString()} Loan
            </h1>
            <p className="text-sm text-[#6B7280]">{loan.borrowerName} · {loan.organizationName}</p>
            <div className="mt-2">
              <Badge variant={statusVariant(loan.status)}>{loan.status.replace('_', ' ')}</Badge>
            </div>
          </div>
          {loan.status === 'pending_approval' && (
            <div className="flex gap-2">
              <button
                onClick={() => approveMutation.mutate()}
                disabled={approveMutation.isPending}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#22C55E] rounded-lg hover:bg-[#16A34A] transition-colors disabled:opacity-60"
              >
                <CheckCircle size={14} /> Approve
              </button>
              <button
                onClick={() => rejectMutation.mutate()}
                disabled={rejectMutation.isPending}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#FF4D4D] rounded-lg hover:bg-[#DC2626] transition-colors disabled:opacity-60"
              >
                <XCircle size={14} /> Reject
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
          <h2 className="font-semibold text-sm text-[#6B7280] mb-3 uppercase tracking-wide">Loan Terms</h2>
          <dl className="space-y-2">
            {[
              ['Principal', `${loan.currency} ${loan.amount.toLocaleString()}`],
              ['Interest Rate', `${loan.interestRate}% p.a.`],
              ['Term', `${loan.termMonths} months`],
              ['Monthly Payment', `${loan.currency} ${loan.monthlyPayment.toLocaleString(undefined, { minimumFractionDigits: 2 })}`],
              ['Total Repayable', `${loan.currency} ${loan.totalRepayable.toLocaleString(undefined, { minimumFractionDigits: 2 })}`],
              ['Purpose', loan.purpose],
              ['Applied', format(new Date(loan.createdAt), 'MMM d, yyyy')],
              ['Disbursed', loan.disbursedAt ? format(new Date(loan.disbursedAt), 'MMM d, yyyy') : '—'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm">
                <dt className="text-[#6B7280]">{k}</dt>
                <dd className="font-medium text-[#111827] text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {loan.repaymentSchedule.length > 0 && (
          <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
            <h2 className="font-semibold text-sm text-[#6B7280] mb-3 uppercase tracking-wide">Repayment Schedule</h2>
            <div className="space-y-1.5 max-h-64 overflow-y-auto">
              {loan.repaymentSchedule.slice(0, 12).map((s, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-[#6B7280]">{format(new Date(s.dueDate), 'MMM d, yyyy')}</span>
                  <span className="font-medium">{loan.currency} {s.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  <Badge variant={s.status === 'paid' ? 'success' : s.status === 'overdue' ? 'danger' : 'default'}>
                    {s.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
