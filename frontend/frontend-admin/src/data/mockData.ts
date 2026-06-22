import type { KycApp, Consumer, FlaggedTxn, AccountRequest, AuditEntry, RiskAlert, FraudCase, OpsTransaction, SupportTicket, Escalation, StaffUser, SAR } from '../types'

export const KYC_APPS: KycApp[] = [
  { id: 'APP-001', name: 'Ayaan Khan', type: 'Personal', submitted: '2025-01-15', status: 'pending', risk: 42, email: 'ayaan@example.com', dob: '1990-03-22', nationality: 'Pakistani', phone: '+971 50 123 4567', address: '14 Palm Avenue, Dubai' },
  { id: 'APP-002', name: 'Sofia Andersen', type: 'Personal', submitted: '2025-01-16', status: 'action_required', risk: 71, email: 'sofia@example.com', dob: '1985-07-14', nationality: 'Danish', phone: '+45 20 123 456', address: '7 Nørrebro St, Copenhagen', complianceMessage: 'Please provide proof of address from a utility bill dated within 3 months.' },
  { id: 'APP-003', name: 'Acme Corp Ltd', type: 'Business', submitted: '2025-01-17', status: 'under_review', risk: 55, email: 'legal@acmecorp.com', dob: '2010-01-01', nationality: 'UAE', phone: '+971 4 234 5678', address: 'Business Bay Tower, Dubai' },
  { id: 'APP-004', name: 'James Okafor', type: 'Personal', submitted: '2025-01-18', status: 'flagged', risk: 88, email: 'james@example.com', dob: '1978-11-05', nationality: 'Nigerian', phone: '+234 80 123 4567', address: 'Victoria Island, Lagos' },
  { id: 'APP-005', name: 'Li Wei', type: 'Personal', submitted: '2025-01-19', status: 'approved', risk: 22, email: 'li.wei@example.com', dob: '1995-04-30', nationality: 'Chinese', phone: '+86 139 0000 1234', address: 'Pudong District, Shanghai' },
  { id: 'APP-006', name: 'Global Trade FZE', type: 'Business', submitted: '2025-01-20', status: 'resubmitted', risk: 63, email: 'admin@globaltrade.ae', dob: '2015-06-01', nationality: 'UAE', phone: '+971 4 567 8901', address: 'JAFZA, Dubai', resubmitNote: 'Uploaded updated trade license' },
  { id: 'APP-007', name: 'Maria Santos', type: 'Personal', submitted: '2025-01-21', status: 'pending', risk: 35, email: 'maria@example.com', dob: '1992-08-18', nationality: 'Filipino', phone: '+63 917 123 4567', address: 'Makati City, Manila' },
  { id: 'APP-008', name: 'Ravi Sharma', type: 'Personal', submitted: '2025-01-22', status: 'rejected', risk: 91, email: 'ravi@example.com', dob: '1965-12-25', nationality: 'Indian', phone: '+91 98765 43210', address: 'Bandra West, Mumbai' },
]

export const CONSUMERS: Consumer[] = [
  { id: 'C-001', name: 'Ayaan Khan', type: 'Personal', accountNumber: 'QB-1001-2024', balance: 'AED 12,450.00', kyc: 'Verified', joined: '2024-03-15', frozen: false },
  { id: 'C-002', name: 'Sofia Andersen', type: 'Personal', accountNumber: 'QB-1002-2024', balance: 'AED 3,210.50', kyc: 'Pending', joined: '2024-04-22', frozen: false },
  { id: 'C-003', name: 'Acme Corp Ltd', type: 'Business', accountNumber: 'QB-2001-2024', balance: 'AED 245,000.00', kyc: 'Verified', joined: '2024-01-10', frozen: false },
  { id: 'C-004', name: 'James Okafor', type: 'Personal', accountNumber: 'QB-1003-2024', balance: 'AED 78,900.00', kyc: 'Flagged', joined: '2024-02-28', frozen: true },
  { id: 'C-005', name: 'Li Wei', type: 'Personal', accountNumber: 'QB-1004-2024', balance: 'AED 5,670.00', kyc: 'Verified', joined: '2024-05-01', frozen: false },
  { id: 'C-006', name: 'Maria Santos', type: 'Personal', accountNumber: 'QB-1005-2024', balance: 'AED 1,890.25', kyc: 'Verified', joined: '2024-06-12', frozen: false },
]

export const FLAGGED_TXNS: FlaggedTxn[] = [
  { id: 'TXN-5521', date: '2025-01-15 09:22', from: 'James Okafor (QB-1003)', to: 'External: NG-ACC-9821', amount: 'AED 78,500', reason: 'Large cash-equivalent transfer to unverified external account', risk: 'Critical', status: 'open' },
  { id: 'TXN-5498', date: '2025-01-14 14:45', from: 'Acme Corp Ltd', to: 'Shell Corp LLC', amount: 'AED 320,000', reason: 'High-value transfer to newly created entity', risk: 'High', status: 'open' },
  { id: 'TXN-5467', date: '2025-01-13 11:30', from: 'Unknown External', to: 'Sofia Andersen', amount: 'AED 15,000', reason: 'Structuring pattern detected — 3 deposits just below threshold', risk: 'Medium', status: 'under_review' },
  { id: 'TXN-5441', date: '2025-01-12 16:20', from: 'Ravi Sharma', to: 'Multiple accounts', amount: 'AED 45,000', reason: 'Multiple rapid transfers to different accounts', risk: 'High', status: 'escalated' },
]

export const ACCOUNT_REQUESTS: AccountRequest[] = [
  { id: 'REQ-201', customer: 'Ayaan Khan', type: 'Account Freeze Request', requested: '2025-01-15', status: 'pending' },
  { id: 'REQ-202', customer: 'Acme Corp Ltd', type: 'Credit Limit Increase', requested: '2025-01-14', status: 'under_review' },
  { id: 'REQ-203', customer: 'Li Wei', type: 'Account Closure', requested: '2025-01-13', status: 'pending' },
]

export const AUDIT_LOG: AuditEntry[] = [
  { id: 'AUD-001', ts: '2025-01-15 09:45:12', actor: 'Alice Patel', role: 'compliance L1', action: 'KYC Reviewed', detail: 'Approved APP-005 (Li Wei)', ip: '10.0.1.15' },
  { id: 'AUD-002', ts: '2025-01-15 09:30:05', actor: 'Brian Osei', role: 'compliance L2', action: 'KYC Escalated', detail: 'Flagged APP-004 (James Okafor) for AML review', ip: '10.0.1.22' },
  { id: 'AUD-003', ts: '2025-01-15 08:55:33', actor: 'Carmen Reyes', role: 'risk L1', action: 'Alert Actioned', detail: 'Investigated alert ALT-041, marked false positive', ip: '10.0.1.31' },
  { id: 'AUD-004', ts: '2025-01-15 08:20:17', actor: 'Emma Nguyen', role: 'operations L1', action: 'Topup Processed', detail: 'Topped up QB-1001 with AED 500', ip: '10.0.1.44' },
  { id: 'AUD-005', ts: '2025-01-14 17:10:22', actor: 'Grace Chen', role: 'superadmin L4', action: 'User Created', detail: 'Created new staff user ops2@qbank.demo', ip: '10.0.1.5' },
  { id: 'AUD-006', ts: '2025-01-14 16:45:01', actor: 'Frank Mensah', role: 'operations L2', action: 'Txn Approved', detail: 'Approved multi-level request MLR-007 (AED 250,000)', ip: '10.0.1.45' },
]

export const RISK_ALERTS: RiskAlert[] = [
  { id: 'ALT-041', created: '2025-01-15 09:15', type: 'Velocity Breach', customer: 'James Okafor', amount: 'AED 78,500', score: 92, status: 'open' },
  { id: 'ALT-040', created: '2025-01-15 08:30', type: 'Sanctions Screening', customer: 'Unknown External', amount: 'AED 15,000', score: 78, status: 'open' },
  { id: 'ALT-039', created: '2025-01-14 16:45', type: 'Structuring Pattern', customer: 'Sofia Andersen', amount: 'AED 15,000', score: 65, status: 'under_review' },
  { id: 'ALT-038', created: '2025-01-14 14:20', type: 'High-Value Transfer', customer: 'Acme Corp Ltd', amount: 'AED 320,000', score: 85, status: 'escalated' },
  { id: 'ALT-037', created: '2025-01-13 11:00', type: 'Account Takeover', customer: 'Li Wei', amount: 'AED 5,670', score: 45, status: 'closed' },
]

export const FRAUD_CASES: FraudCase[] = [
  { id: 'FRD-021', opened: '2025-01-14', customer: 'James Okafor', type: 'Money Laundering', amount: 'AED 78,500', status: 'open', assignee: 'Carmen Reyes' },
  { id: 'FRD-020', opened: '2025-01-12', customer: 'Ravi Sharma', type: 'Identity Fraud', amount: 'AED 45,000', status: 'investigating', assignee: 'David Kim' },
  { id: 'FRD-019', opened: '2025-01-10', customer: 'Unknown', type: 'Card Fraud', amount: 'AED 8,200', status: 'closed', assignee: 'Carmen Reyes' },
]

export const OPS_TRANSACTIONS: OpsTransaction[] = [
  { id: 'TXN-6001', ts: '2025-01-15 09:55', customer: 'Ayaan Khan', type: 'Transfer Out', amount: 'AED 2,000', status: 'pending', channel: 'Mobile App' },
  { id: 'TXN-6002', ts: '2025-01-15 09:40', customer: 'Li Wei', type: 'Top-up', amount: 'AED 500', status: 'completed', channel: 'Branch' },
  { id: 'TXN-6003', ts: '2025-01-15 09:20', customer: 'Maria Santos', type: 'Transfer In', amount: 'AED 1,200', status: 'pending', channel: 'Web' },
  { id: 'TXN-6004', ts: '2025-01-15 08:55', customer: 'Acme Corp Ltd', type: 'Bulk Transfer', amount: 'AED 250,000', status: 'requires_approval', channel: 'API' },
  { id: 'TXN-6005', ts: '2025-01-15 08:30', customer: 'Sofia Andersen', type: 'Transfer Out', amount: 'AED 800', status: 'failed', channel: 'Mobile App' },
]

export const SUPPORT_TICKETS: SupportTicket[] = [
  { id: 'TKT-301', opened: '2025-01-15', customer: 'Ayaan Khan', issue: 'Cannot log into mobile app', priority: 'High', status: 'open', assignee: 'Emma Nguyen' },
  { id: 'TKT-302', opened: '2025-01-15', customer: 'Maria Santos', issue: 'Transaction not reflecting in balance', priority: 'Medium', status: 'in_progress', assignee: 'Frank Mensah' },
  { id: 'TKT-303', opened: '2025-01-14', customer: 'Li Wei', issue: 'KYC document upload failing', priority: 'High', status: 'open', assignee: 'Unassigned' },
  { id: 'TKT-304', opened: '2025-01-14', customer: 'Acme Corp Ltd', issue: 'API integration not working', priority: 'Critical', status: 'escalated', assignee: 'Frank Mensah' },
]

export const ESCALATIONS: Escalation[] = [
  { id: 'ESC-101', raised: '2025-01-15 10:00', raisedBy: 'Alice Patel', raisedByRole: 'compliance L1', subject: 'APP-004 James Okafor — Reject decision locked', type: 'KYC Action', status: 'open', description: 'I believe this application should be rejected due to high risk score (88) and sanctions screening hit. Requesting L2 sign-off to proceed with rejection.', targetLevel: 2 },
  { id: 'ESC-102', raised: '2025-01-15 08:45', raisedBy: 'Carmen Reyes', raisedByRole: 'risk L1', subject: 'ALT-038 Acme Corp — Transfer requires investigation', type: 'Alert Investigation', status: 'open', description: 'AED 320,000 transfer to newly created entity shows laundering patterns. Requesting L2 to approve full freeze.', targetLevel: 2 },
  { id: 'ESC-103', raised: '2025-01-14 16:30', raisedBy: 'Emma Nguyen', raisedByRole: 'operations L1', subject: 'TXN-6004 Bulk transfer AED 250,000 approval', type: 'High-Value Txn', status: 'actioned', description: 'Customer requests bulk transfer exceeding L1 threshold. Forwarded for L2 approval.', targetLevel: 2 },
]

export const SARS: SAR[] = [
  { id: 'SAR-2025-001', filed: '2025-01-12', subject: 'James Okafor', type: 'Money Laundering', amount: 'AED 78,500', status: 'submitted', filedBy: 'Brian Osei' },
  { id: 'SAR-2025-002', filed: '2025-01-10', subject: 'Ravi Sharma', type: 'Fraud', amount: 'AED 45,000', status: 'draft', filedBy: 'Alice Patel' },
]

export const STAFF_USERS: StaffUser[] = [
  { id: 'S-01', name: 'Alice Patel', email: 'comp1@qbank.demo', role: 'compliance', level: 1, title: 'Compliance Analyst L1', status: 'active', lastLogin: '2025-01-15 09:30' },
  { id: 'S-02', name: 'Brian Osei', email: 'comp2@qbank.demo', role: 'compliance', level: 2, title: 'Compliance Officer L2', status: 'active', lastLogin: '2025-01-15 09:45' },
  { id: 'S-03', name: 'Carmen Reyes', email: 'risk1@qbank.demo', role: 'risk', level: 1, title: 'Risk Analyst L1', status: 'active', lastLogin: '2025-01-15 08:55' },
  { id: 'S-04', name: 'David Kim', email: 'risk2@qbank.demo', role: 'risk', level: 2, title: 'Risk Officer L2', status: 'active', lastLogin: '2025-01-14 17:20' },
  { id: 'S-05', name: 'Emma Nguyen', email: 'ops1@qbank.demo', role: 'operations', level: 1, title: 'Operations Analyst L1', status: 'active', lastLogin: '2025-01-15 08:20' },
  { id: 'S-06', name: 'Frank Mensah', email: 'ops2@qbank.demo', role: 'operations', level: 2, title: 'Operations Officer L2', status: 'active', lastLogin: '2025-01-15 08:40' },
  { id: 'S-07', name: 'Grace Chen', email: 'super@qbank.demo', role: 'superadmin', level: 4, title: 'Super Administrator', status: 'active', lastLogin: '2025-01-15 07:00' },
]
