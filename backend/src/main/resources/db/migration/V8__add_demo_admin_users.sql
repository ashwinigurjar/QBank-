-- Demo admin users for QBank admin portal
-- Password for all: Demo@1234
-- Hash: $2b$12$SVAqzqjUgG6jB2AKj6LZr.zg/z3uAQqWBV.C.XMt4PltIv2019ygm

INSERT INTO admin_users (id, client_id, email, password_hash, full_name, role, level, title, is_active) VALUES
  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'comp1@qbank.demo', '$2b$12$SVAqzqjUgG6jB2AKj6LZr.zg/z3uAQqWBV.C.XMt4PltIv2019ygm', 'Alice Patel', 'compliance', 1, 'Compliance Analyst L1', true),
  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'comp2@qbank.demo', '$2b$12$SVAqzqjUgG6jB2AKj6LZr.zg/z3uAQqWBV.C.XMt4PltIv2019ygm', 'Brian Osei', 'compliance', 2, 'Compliance Officer L2', true),
  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'risk1@qbank.demo', '$2b$12$SVAqzqjUgG6jB2AKj6LZr.zg/z3uAQqWBV.C.XMt4PltIv2019ygm', 'Carmen Reyes', 'risk', 1, 'Risk Analyst L1', true),
  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'risk2@qbank.demo', '$2b$12$SVAqzqjUgG6jB2AKj6LZr.zg/z3uAQqWBV.C.XMt4PltIv2019ygm', 'David Kim', 'risk', 2, 'Risk Officer L2', true),
  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'ops1@qbank.demo', '$2b$12$SVAqzqjUgG6jB2AKj6LZr.zg/z3uAQqWBV.C.XMt4PltIv2019ygm', 'Emma Nguyen', 'operations', 1, 'Operations Analyst L1', true),
  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'ops2@qbank.demo', '$2b$12$SVAqzqjUgG6jB2AKj6LZr.zg/z3uAQqWBV.C.XMt4PltIv2019ygm', 'Frank Mensah', 'operations', 2, 'Operations Officer L2', true),
  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'super@qbank.demo', '$2b$12$SVAqzqjUgG6jB2AKj6LZr.zg/z3uAQqWBV.C.XMt4PltIv2019ygm', 'Grace Chen', 'superadmin', 4, 'Super Administrator', true)
ON CONFLICT (client_id, email) DO NOTHING;
