import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import api from '../lib/api';
import Badge from '../components/ui/Badge';

interface UserDetail {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  status: 'active' | 'suspended' | 'pending';
  kycStatus: 'verified' | 'pending' | 'rejected' | 'not_started';
  kycDocuments: { type: string; url: string; uploadedAt: string }[];
  organizationName: string;
  organizationId: string;
  role: string;
  createdAt: string;
  lastLoginAt: string;
  totalTransactions: number;
  totalLoans: number;
}

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: user, isLoading } = useQuery<UserDetail>({
    queryKey: ['admin-user', id],
    queryFn: () => api.get(`/api/admin/users/${id}`).then((r) => r.data),
  });

  const verifyKycMutation = useMutation({
    mutationFn: () => api.patch(`/api/admin/users/${id}/kyc/verify`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-user', id] }),
  });

  const rejectKycMutation = useMutation({
    mutationFn: () => api.patch(`/api/admin/users/${id}/kyc/reject`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-user', id] }),
  });

  const suspendMutation = useMutation({
    mutationFn: () => api.patch(`/api/admin/users/${id}/suspend`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-user', id] }),
  });

  const activateMutation = useMutation({
    mutationFn: () => api.patch(`/api/admin/users/${id}/activate`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-user', id] }),
  });

  if (isLoading) {
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 bg-[#F3F4F6] rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-[#6B7280] hover:text-[#111827] transition-colors">
        <ArrowLeft size={16} /> Back to Users
      </button>

      <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#EEF2FF] flex items-center justify-center text-[#0B4FD8] font-bold text-xl">
              {user.firstName.charAt(0)}
            </div>
            <div>
              <h1 className="font-heading text-xl font-bold text-[#111827]">{user.firstName} {user.lastName}</h1>
              <p className="text-sm text-[#6B7280]">{user.email}</p>
              <div className="flex gap-2 mt-2">
                <Badge variant={user.status === 'active' ? 'success' : user.status === 'suspended' ? 'danger' : 'warning'}>
                  {user.status}
                </Badge>
                <Badge variant={user.kycStatus === 'verified' ? 'success' : user.kycStatus === 'rejected' ? 'danger' : 'warning'}>
                  KYC: {user.kycStatus.replace('_', ' ')}
                </Badge>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {user.status === 'active' ? (
              <button
                onClick={() => suspendMutation.mutate()}
                className="px-4 py-2 text-sm font-medium text-[#FF4D4D] border border-[#FF4D4D] rounded-lg hover:bg-[#FEE2E2] transition-colors"
              >
                Suspend
              </button>
            ) : (
              <button
                onClick={() => activateMutation.mutate()}
                className="px-4 py-2 text-sm font-medium text-[#22C55E] border border-[#22C55E] rounded-lg hover:bg-[#DCFCE7] transition-colors"
              >
                Activate
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
          <h2 className="font-semibold text-sm text-[#6B7280] mb-3 uppercase tracking-wide">Account Details</h2>
          <dl className="space-y-2">
            {[
              ['Phone', user.phone || '—'],
              ['Organization', user.organizationName || '—'],
              ['Role', user.role],
              ['Joined', format(new Date(user.createdAt), 'MMM d, yyyy')],
              ['Last Login', user.lastLoginAt ? format(new Date(user.lastLoginAt), 'MMM d, yyyy HH:mm') : '—'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm">
                <dt className="text-[#6B7280]">{k}</dt>
                <dd className="font-medium text-[#111827]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
          <h2 className="font-semibold text-sm text-[#6B7280] mb-3 uppercase tracking-wide">Activity</h2>
          <dl className="space-y-2">
            {[
              ['Total Transactions', user.totalTransactions],
              ['Total Loans', user.totalLoans],
            ].map(([k, v]) => (
              <div key={String(k)} className="flex justify-between text-sm">
                <dt className="text-[#6B7280]">{k}</dt>
                <dd className="font-medium text-[#111827]">{String(v)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* KYC Documents */}
      {user.kycStatus === 'pending' && user.kycDocuments.length > 0 && (
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[#111827]">KYC Documents</h2>
            <div className="flex gap-2">
              <button
                onClick={() => verifyKycMutation.mutate()}
                disabled={verifyKycMutation.isPending}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-[#22C55E] rounded-lg hover:bg-[#16A34A] transition-colors disabled:opacity-60"
              >
                <CheckCircle size={14} /> Verify KYC
              </button>
              <button
                onClick={() => rejectKycMutation.mutate()}
                disabled={rejectKycMutation.isPending}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-[#FF4D4D] rounded-lg hover:bg-[#DC2626] transition-colors disabled:opacity-60"
              >
                <XCircle size={14} /> Reject KYC
              </button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {user.kycDocuments.map((doc) => (
              <div key={doc.url} className="border border-[#E5E7EB] rounded-lg p-3">
                <p className="text-xs font-medium text-[#374151] mb-1 capitalize">{doc.type.replace('_', ' ')}</p>
                <a href={doc.url} target="_blank" rel="noreferrer" className="text-xs text-[#0B4FD8] hover:underline">
                  View Document
                </a>
                <p className="text-xs text-[#9CA3AF] mt-1">{format(new Date(doc.uploadedAt), 'MMM d, yyyy')}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
