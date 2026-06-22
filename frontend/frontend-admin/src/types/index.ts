export type AdminRole = 'compliance' | 'risk' | 'operations' | 'superadmin'

export interface AdminUser {
  id: string
  email: string
  fullName: string
  role: AdminRole
  level: number
  clientId: string
}

export interface KycApp {
  id: string
  name: string
  type: 'Personal' | 'Business'
  submitted: string
  status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'flagged' | 'action_required' | 'resubmitted'
  risk: number
  email: string
  dob: string
  nationality: string
  phone: string
  address: string
  complianceMessage?: string
  complianceMessageBy?: string
  complianceMessageTs?: string
  resubmitNote?: string
  forwarded?: boolean
}

export interface Consumer {
  id: string
  name: string
  type: 'Personal' | 'Business'
  accountNumber: string
  balance: string
  kyc: 'Verified' | 'Pending' | 'Flagged' | 'Rejected'
  joined: string
  frozen: boolean
}

export interface Account {
  number: string
  type: string
  currency: string
  balance: string
  status: string
  opened: string
}

export interface Transaction {
  id: string
  date: string
  description: string
  amount: string
  type: 'credit' | 'debit'
  status: string
}

export interface FlaggedTxn {
  id: string
  date: string
  from: string
  to: string
  amount: string
  reason: string
  risk: string
  status: string
}

export interface AccountRequest {
  id: string
  customer: string
  type: string
  requested: string
  status: string
}

export interface AuditEntry {
  id: string
  ts: string
  actor: string
  role: string
  action: string
  detail: string
  ip: string
}

export interface RiskAlert {
  id: string
  created: string
  type: string
  customer: string
  amount: string
  score: number
  status: string
}

export interface FraudCase {
  id: string
  opened: string
  customer: string
  type: string
  amount: string
  status: string
  assignee: string
}

export interface OpsTransaction {
  id: string
  ts: string
  customer: string
  type: string
  amount: string
  status: string
  channel: string
}

export interface SupportTicket {
  id: string
  opened: string
  customer: string
  issue: string
  priority: string
  status: string
  assignee: string
}

export interface Escalation {
  id: string
  raised: string
  raisedBy: string
  raisedByRole: string
  subject: string
  type: string
  status: 'open' | 'actioned' | 'returned'
  description: string
  targetLevel: number
}

export interface StaffUser {
  id: string
  name: string
  email: string
  role: AdminRole
  level: number
  title: string
  status: 'active' | 'inactive'
  lastLogin: string
}

export interface SAR {
  id: string
  filed: string
  subject: string
  type: string
  amount: string
  status: string
  filedBy: string
}
