import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  color?: string;
}

export default function StatCard({ title, value, subtitle, icon: Icon, color = '#0B4FD8' }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl p-5 border border-[#E5E7EB]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#6B7280]">{title}</p>
          <p className="text-2xl font-heading font-bold text-[#111827] mt-1">{value}</p>
          {subtitle && <p className="text-xs text-[#6B7280] mt-1">{subtitle}</p>}
        </div>
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
          <Icon size={20} style={{ color }} />
        </div>
      </div>
    </div>
  );
}
