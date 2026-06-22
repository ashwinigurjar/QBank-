export type AdminRole = 'compliance' | 'risk' | 'operations' | 'superadmin';

export interface KycApp {
  id: string;
  identityId?: string;
  name: string;
  type: string;
  submitted: string;
  status: string;
  risk: number;
  email: string;
  dob: string;
  nationality: string;
  phone: string;
  address: string;
  complianceMessage?: string;
  resubmitNote?: string;
  documents?: Array<{
    id: string;
    documentType: string;
    documentNumber?: string;
    issuingCountry?: string;
    expiryDate?: string;
    status: string;
    reviewNotes?: string;
    fileRef?: string;
    createdAt?: string;
  }>;
}

export interface Consumer {
  id: string;
  name: string;
  type: string;
  accountNumber: string;
  balance: string;
  kyc: string;
  joined: string;
  frozen: boolean;
}

export interface FlaggedTxn {
  id: string;
  date: string;
  from: string;
  to: string;
  amount: string;
  reason: string;
  risk: string;
  status: string;
}

export interface AccountRequest {
  id: string;
  customer: string;
  type: string;
  requested: string;
  status: string;
}

export interface AuditEntry {
  id: string;
  ts: string;
  actor: string;
  role: string;
  action: string;
  detail: string;
  ip: string;
}

export interface RiskAlert {
  id: string;
  created: string;
  type: string;
  customer: string;
  amount: string;
  score: number;
  status: string;
}

export interface FraudCase {
  id: string;
  opened: string;
  customer: string;
  type: string;
  amount: string;
  status: string;
  assignee: string;
}

export interface OpsTransaction {
  id: string;
  ts: string;
  customer: string;
  type: string;
  amount: string;
  status: string;
  channel: string;
}

export interface SupportTicket {
  id: string;
  opened: string;
  customer: string;
  issue: string;
  priority: string;
  status: string;
  assignee: string;
}

export interface Escalation {
  id: string;
  raised: string;
  raisedBy: string;
  raisedByRole: string;
  subject: string;
  type: string;
  status: string;
  description: string;
  targetLevel: number;
}

export interface SAR {
  id: string;
  filed: string;
  subject: string;
  type: string;
  amount: string;
  status: string;
  filedBy: string;
}

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  level: number;
  title: string;
  status: string;
  lastLogin: string;
}
