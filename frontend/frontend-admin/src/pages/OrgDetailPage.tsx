import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ArrowLeft } from 'lucide-react';
import api from '../lib/api';
import Badge from '../components/ui/Badge';

interface OrgDetail {
  id: string;
  name: string;
  industry: string;
  size: string;
  plan: string;
  status: 'active' | 'suspended';
  members: { id: string; name: string; email: string; role: string }[];
  totalTransactionVolume: number;
  activeLoans: number;
  createdAt: string;
  ownerEmail: string;
}

export default function OrgDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: org, isLoading } = useQuery<OrgDetail>({
    queryKey: ['admin-org', id],
    queryFn: () => api.get(`/api/admin/organizations/${id}`).then((r) => r.data),
  });

  const suspendMutation = useMutation({
    mutationFn: () => api.patch(`/api/admin/organizations/${id}/suspend`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-org', id] }),
  });

  const activateMutation = useMutation({
    mutationFn: () => api.patch(`/api/admin/organizations/${id}/activate`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-org', id] }),
  });

  if (isLoading) {
    return <div className="p-6"><div className="h-48 bg-[#F3F4F6] rounded-xl animate-pulse" /></div>;
  }
  if (!org) return null;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-[#6B7280] hover:text-[#111827]">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-heading text-xl font-bold text-[#111827]">{org.name}</h1>
            <p className="text-sm text-[#6B7280]">{org.industry} · {org.size}</p>
            <div className="flex gap-2 mt-2">
              <Badge variant={org.status === 'active' ? 'success' : 'danger'}>{org.status}</Badge>
              <Badge variant="info">{org.plan}</Badge>
            </div>
          </div>
          <div className="flex gap-2">
            {org.status === 'active' ? (
              <button
                onClick={() => suspendMutation.mutate()}
                className="px-4 py-2 text-sm font-medium text-[#FF4D4D] border border-[#FF4D4D] rounded-lg hover:bg-[#FEE2E2]"
              >
                Suspend Org
              </button>
            ) : (
              <button
                onClick={() => activateMutation.mutate()}
                className="px-4 py-2 text-sm font-medium text-[#22C55E] border border-[#22C55E] rounded-lg hover:bg-[#DCFCE7]"
              >
                Activate Org
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
          <h2 className="font-semibold text-sm text-[#6B7280] mb-3 uppercase tracking-wide">Details</h2>
          <dl className="space-y-2">
            {[
              ['Owner', org.ownerEmail],
              ['Created', format(new Date(org.createdAt), 'MMM d, yyyy')],
              ['Transaction Volume', `$${org.totalTransactionVolume.toLocaleString()}`],
              ['Active Loans', String(org.activeLoans)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm">
                <dt className="text-[#6B7280]">{k}</dt>
                <dd className="font-medium text-[#111827]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
          <h2 className="font-semibold text-sm text-[#6B7280] mb-3 uppercase tracking-wide">
            Members ({org.members.length})
          </h2>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {org.members.map((m) => (
              <div key={m.id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#111827]">{m.name}</p>
                  <p className="text-xs text-[#6B7280]">{m.email}</p>
                </div>
                <Badge variant="default">{m.role}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
