import type { AdminRole } from '../types'

export const ROLE_NAV: Record<AdminRole, { path: string; label: string; icon: string; l2Only?: boolean }[]> = {
  compliance: [
    { path: '/dashboard', label: 'Dashboard', icon: '□' },
    { path: '/onboarding', label: 'Onboarding Queue', icon: '◈' },
    { path: '/customers', label: 'Customers', icon: '◉' },
    { path: '/compliance', label: 'Compliance', icon: '⊞' },
    { path: '/sar', label: 'SAR Filing', icon: '⊟' },
    { path: '/escalations', label: 'Escalations', icon: '↑' },
    { path: '/audit', label: 'Audit Log', icon: '≡', l2Only: true },
  ],
  risk: [
    { path: '/dashboard', label: 'Dashboard', icon: '□' },
    { path: '/alerts', label: 'Alert Queue', icon: '⚠' },
    { path: '/txn-monitor', label: 'Txn Monitor', icon: '◈' },
    { path: '/fraud', label: 'Fraud Cases', icon: '⊗' },
    { path: '/risk-reports', label: 'Risk Reports', icon: '≡' },
    { path: '/escalations', label: 'Escalations', icon: '↑' },
  ],
  operations: [
    { path: '/dashboard', label: 'Dashboard', icon: '□' },
    { path: '/txn-queue', label: 'Txn Queue', icon: '◈' },
    { path: '/support', label: 'Support Queue', icon: '◉' },
    { path: '/customers', label: 'Accounts', icon: '⊞' },
    { path: '/topup', label: 'Top-up Station', icon: '+', l2Only: false },
    { path: '/reconciliation', label: 'Reconciliation', icon: '⊟' },
    { path: '/escalations', label: 'Escalations', icon: '↑' },
    { path: '/audit', label: 'Audit Log', icon: '≡', l2Only: true },
  ],
  superadmin: [
    { path: '/dashboard', label: 'Dashboard', icon: '□' },
    { path: '/user-management', label: 'User Management', icon: '◉' },
    { path: '/system-config', label: 'System Config', icon: '⚙' },
    { path: '/system-health', label: 'System Health', icon: '♥' },
    { path: '/audit', label: 'Audit Log', icon: '≡' },
  ],
}

export const ROLE_COLORS: Record<AdminRole, { badge: string; bg: string }> = {
  compliance: { badge: 'bg-green-100 text-green-700', bg: '#dcfce7' },
  risk: { badge: 'bg-amber-100 text-amber-700', bg: '#fef3c7' },
  operations: { badge: 'bg-blue-100 text-blue-700', bg: '#f0f4ff' },
  superadmin: { badge: 'bg-red-100 text-red-700', bg: '#fee2e2' },
}

export const LEVEL_LABELS: Record<number, string> = {
  1: 'Analyst L1',
  2: 'Officer L2',
  4: 'Super Admin',
}

export function getRoleLabel(role: AdminRole): string {
  return role.charAt(0).toUpperCase() + role.slice(1)
}

export function can(role: AdminRole, level: number, action: string): boolean {
  const l2Actions = ['reject_kyc', 'approve_high_value', 'action_escalation', 'view_audit', 'manage_staff']
  const l4Actions = ['create_staff', 'delete_staff', 'system_config', 'system_health', 'all_audit']
  if (level >= 4) return true
  if (level >= 2 && l2Actions.includes(action)) return true
  if (!l2Actions.includes(action) && !l4Actions.includes(action)) return true
  return false
}
