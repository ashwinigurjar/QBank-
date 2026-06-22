import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import api from '../lib/api';

interface PlatformSettings {
  maintenanceMode: boolean;
  maxLoanAmount: number;
  defaultInterestRate: number;
  kycRequired: boolean;
  registrationOpen: boolean;
  supportEmail: string;
}

export default function SettingsPage() {
  const { data: settings, isLoading } = useQuery<PlatformSettings>({
    queryKey: ['admin-settings'],
    queryFn: () => api.get('/api/admin/settings').then((r) => r.data),
  });

  const [form, setForm] = useState<Partial<PlatformSettings>>({});
  const [saved, setSaved] = useState(false);

  const saveMutation = useMutation({
    mutationFn: () => api.patch('/api/admin/settings', form),
    onSuccess: () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const current = { ...settings, ...form };

  if (isLoading) {
    return <div className="p-6"><div className="h-64 bg-[#F3F4F6] rounded-xl animate-pulse" /></div>;
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#111827]">Platform Settings</h1>
        <p className="text-sm text-[#6B7280]">Configure global platform behaviour</p>
      </div>

      <div className="bg-white rounded-xl border border-[#E5E7EB] divide-y divide-[#F3F4F6]">
        {/* Toggles */}
        {[
          { key: 'maintenanceMode', label: 'Maintenance Mode', description: 'Prevent user logins while performing maintenance' },
          { key: 'kycRequired', label: 'KYC Required', description: 'Require KYC verification before account access' },
          { key: 'registrationOpen', label: 'Registration Open', description: 'Allow new user sign-ups' },
        ].map(({ key, label, description }) => (
          <div key={key} className="flex items-center justify-between px-5 py-4">
            <div>
              <p className="text-sm font-medium text-[#111827]">{label}</p>
              <p className="text-xs text-[#6B7280]">{description}</p>
            </div>
            <button
              onClick={() => setForm((f) => ({ ...f, [key]: !current[key as keyof PlatformSettings] }))}
              className={`relative inline-flex h-6 w-11 rounded-full transition-colors ${
                current[key as keyof PlatformSettings] ? 'bg-[#0B4FD8]' : 'bg-[#D1D5DB]'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                  current[key as keyof PlatformSettings] ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        ))}

        {/* Number inputs */}
        {[
          { key: 'maxLoanAmount', label: 'Max Loan Amount ($)', type: 'number' },
          { key: 'defaultInterestRate', label: 'Default Interest Rate (%)', type: 'number' },
        ].map(({ key, label, type }) => (
          <div key={key} className="flex items-center justify-between px-5 py-4">
            <label className="text-sm font-medium text-[#111827]">{label}</label>
            <input
              type={type}
              value={String(current[key as keyof PlatformSettings] ?? '')}
              onChange={(e) => setForm((f) => ({ ...f, [key]: Number(e.target.value) }))}
              className="w-40 px-3 py-1.5 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4FD8]/30 text-right"
            />
          </div>
        ))}

        {/* Support email */}
        <div className="flex items-center justify-between px-5 py-4">
          <label className="text-sm font-medium text-[#111827]">Support Email</label>
          <input
            type="email"
            value={String(current.supportEmail ?? '')}
            onChange={(e) => setForm((f) => ({ ...f, supportEmail: e.target.value }))}
            className="w-56 px-3 py-1.5 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4FD8]/30"
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        {saved && <p className="text-sm text-[#22C55E] font-medium">Settings saved successfully!</p>}
        <div className="ml-auto">
          <button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending || Object.keys(form).length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-[#0B4FD8] text-white text-sm font-semibold rounded-lg hover:bg-[#0B4FD8]/90 transition-colors disabled:opacity-60"
          >
            <Save size={14} />
            {saveMutation.isPending ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
