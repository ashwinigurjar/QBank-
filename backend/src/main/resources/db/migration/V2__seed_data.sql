-- ─── Demo Client Bank ─────────────────────────────────────────────────────────
INSERT INTO client_banks (id, legal_name, display_name, jurisdiction, base_currency, supported_currencies, enabled_rails, branding, status)
VALUES (
    '11111111-1111-1111-1111-111111111111',
    'QBank Demo Bank Ltd',
    'QBank',
    'UK',
    'GBP',
    ARRAY['GBP','EUR','USD'],
    ARRAY['FPS','SEPA','SWIFT','CHAPS'],
    '{"logo_url": null, "primary_color": "#0B4FD8", "accent_color": "#F26522", "domain": "demo.qbank.io"}',
    'active'
);

-- ─── Admin Users (password = Admin@1234, BCrypt strength 12) ─────────────────
-- Hash: $2b$12$kySc/U0g2QG96hofx2lMX.0Rdyn9UkW864mRoi9.Go4t1OIgVnOci
INSERT INTO admin_users (id, client_id, email, password_hash, full_name, role, level, title, is_active, totp_secret)
VALUES
    (
        'a1000000-0000-0000-0000-000000000001',
        '11111111-1111-1111-1111-111111111111',
        'admin@demobank.com',
        '$2b$12$kySc/U0g2QG96hofx2lMX.0Rdyn9UkW864mRoi9.Go4t1OIgVnOci',
        'Super Admin',
        'superadmin',
        4,
        'Platform Administrator',
        true,
        'JBSWY3DPEHPK3PXP'
    ),
    (
        'a1000000-0000-0000-0000-000000000002',
        '11111111-1111-1111-1111-111111111111',
        'compliance@demobank.com',
        '$2b$12$kySc/U0g2QG96hofx2lMX.0Rdyn9UkW864mRoi9.Go4t1OIgVnOci',
        'Alice Compliance',
        'compliance',
        1,
        'Compliance Officer',
        true,
        'JBSWY3DPEHPK3PXP'
    ),
    (
        'a1000000-0000-0000-0000-000000000003',
        '11111111-1111-1111-1111-111111111111',
        'risk@demobank.com',
        '$2b$12$kySc/U0g2QG96hofx2lMX.0Rdyn9UkW864mRoi9.Go4t1OIgVnOci',
        'Bob Risk',
        'risk',
        2,
        'Risk Analyst',
        true,
        'JBSWY3DPEHPK3PXP'
    ),
    (
        'a1000000-0000-0000-0000-000000000004',
        '11111111-1111-1111-1111-111111111111',
        'operations@demobank.com',
        '$2b$12$kySc/U0g2QG96hofx2lMX.0Rdyn9UkW864mRoi9.Go4t1OIgVnOci',
        'Carol Operations',
        'operations',
        1,
        'Operations Manager',
        true,
        'JBSWY3DPEHPK3PXP'
    );

-- ─── Individual Account (KYC Approved) ────────────────────────────────────────
INSERT INTO identities (id, client_id, email, password_hash, first_name, last_name, date_of_birth, phone_number, is_email_verified, is_phone_verified, two_factor_enabled)
VALUES (
    'b1000000-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'john.doe@example.com',
    '$2b$12$kySc/U0g2QG96hofx2lMX.0Rdyn9UkW864mRoi9.Go4t1OIgVnOci',
    'John',
    'Doe',
    '1990-05-15',
    '+447700900001',
    true,
    true,
    false
);

INSERT INTO accounts (id, client_id, account_number, account_type, country_of_residence, native_currency, status, customer_id)
VALUES (
    'c1000000-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    '20001001',
    'individual',
    'United Kingdom',
    'GBP',
    'active',
    'QBNK-100001'
);

INSERT INTO account_memberships (id, client_id, identity_id, account_id, role, status, joined_at)
VALUES (
    'd1000000-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'b1000000-0000-0000-0000-000000000001',
    'c1000000-0000-0000-0000-000000000001',
    'owner',
    'active',
    NOW()
);

INSERT INTO currency_accounts (id, client_id, account_id, currency, identifiers, balance, status, is_primary)
VALUES (
    'e1000000-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'c1000000-0000-0000-0000-000000000001',
    'GBP',
    '{"sortCode": "20-00-01", "accountNumber": "10010001", "iban": "GB29QBNK20000110010001"}',
    12450.00,
    'active',
    true
);

INSERT INTO kyc_applications (id, client_id, account_id, reviewed_by, reference, status, risk_score, admin_note, is_pep, income_source, submitted_at, decided_at)
VALUES (
    'f1000000-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'c1000000-0000-0000-0000-000000000001',
    'a1000000-0000-0000-0000-000000000002',
    'APP-JD01',
    'approved',
    25,
    NULL,
    false,
    'Employment',
    NOW() - INTERVAL '30 days',
    NOW() - INTERVAL '28 days'
);

-- Transactions for individual account
INSERT INTO transactions (id, client_id, currency_account_id, direction, amount, category, payment_rail, status, description, created_at)
VALUES
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'credit', 3500.00, 'Bills', 'FPS', 'completed', 'Salary payment', NOW() - INTERVAL '25 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',  120.50, 'Groceries', 'FPS', 'completed', 'Tesco Superstore', NOW() - INTERVAL '24 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',   45.00, 'Transport', 'FPS', 'completed', 'TfL Contactless', NOW() - INTERVAL '23 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',   89.99, 'Shopping', 'FPS', 'completed', 'Amazon UK', NOW() - INTERVAL '22 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',   35.00, 'Dining', 'FPS', 'completed', 'Nandos Restaurant', NOW() - INTERVAL '21 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',  800.00, 'Bills', 'FPS', 'completed', 'Rent payment', NOW() - INTERVAL '20 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',   55.00, 'Entertainment', 'FPS', 'completed', 'Spotify & Netflix', NOW() - INTERVAL '19 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',   22.50, 'Dining', 'FPS', 'completed', 'Costa Coffee', NOW() - INTERVAL '18 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'credit', 250.00, 'Other', 'FPS', 'completed', 'Transfer from savings', NOW() - INTERVAL '17 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',   67.00, 'Healthcare', 'FPS', 'completed', 'Boots Pharmacy', NOW() - INTERVAL '16 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',  180.00, 'Shopping', 'FPS', 'completed', 'ASOS Order', NOW() - INTERVAL '15 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',   30.00, 'Transport', 'FPS', 'completed', 'Uber rides', NOW() - INTERVAL '14 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'credit', 3500.00, 'Bills', 'FPS', 'completed', 'Salary payment', NOW() - INTERVAL '10 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',   95.00, 'Groceries', 'FPS', 'completed', 'Waitrose', NOW() - INTERVAL '9 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',  150.00, 'International', 'SWIFT', 'completed', 'EUR transfer', NOW() - INTERVAL '8 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',   42.00, 'Dining', 'FPS', 'completed', 'Dishoom Restaurant', NOW() - INTERVAL '7 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',   18.99, 'Entertainment', 'FPS', 'completed', 'Disney+ subscription', NOW() - INTERVAL '6 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',  200.00, 'Shopping', 'FPS', 'completed', 'John Lewis', NOW() - INTERVAL '5 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'debit',   60.00, 'Groceries', 'FPS', 'completed', 'M&S Food', NOW() - INTERVAL '3 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'e1000000-0000-0000-0000-000000000001', 'credit', 500.00, 'Other', 'FPS', 'completed', 'Friend repayment', NOW() - INTERVAL '1 day');

-- Saved payee for individual
INSERT INTO saved_payees (id, client_id, account_id, display_name, currency, bank_identifiers, is_deleted)
VALUES (
    'f1000000-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'c1000000-0000-0000-0000-000000000001',
    'Jane Smith',
    'GBP',
    '{"sortCode": "30-00-01", "accountNumber": "87654321"}',
    false
);

-- AI Insights cache for individual account
INSERT INTO ai_insights_cache (account_id, client_id, spending_breakdown, recommendations, aria_nudge, generated_at)
VALUES (
    'c1000000-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    '{
        "categories": [
            {"name": "Groceries", "amount": 275.50, "percentage": 18.5},
            {"name": "Shopping",  "amount": 469.99, "percentage": 31.5},
            {"name": "Dining",    "amount": 142.00, "percentage": 9.5},
            {"name": "Bills",     "amount": 800.00, "percentage": 53.7},
            {"name": "Transport", "amount": 75.00,  "percentage": 5.0},
            {"name": "Entertainment", "amount": 73.99, "percentage": 5.0},
            {"name": "Healthcare", "amount": 67.00, "percentage": 4.5},
            {"name": "International", "amount": 150.00, "percentage": 10.1}
        ],
        "totalSpend": 2053.48,
        "periodDays": 30
    }',
    '[
        {"title": "Reduce dining out", "body": "You spent £142 dining out this month. Cooking at home 3 nights a week could save £50/month.", "saving": 50},
        {"title": "Switch energy provider", "body": "Based on your bills, switching energy provider could save up to £200/year.", "saving": 200},
        {"title": "Review subscriptions", "body": "You have 2 active streaming subscriptions totalling £73.99/month. Consider consolidating.", "saving": 18}
    ]',
    'Your shopping spend is 31% above your monthly average — review before end of month!',
    NOW()
);

-- ─── Business Account (KYC Approved) ─────────────────────────────────────────
INSERT INTO identities (id, client_id, email, password_hash, first_name, last_name, date_of_birth, phone_number, is_email_verified, is_phone_verified, two_factor_enabled)
VALUES (
    'b1000000-0000-0000-0000-000000000002',
    '11111111-1111-1111-1111-111111111111',
    'sarah.jones@techcorp.com',
    '$2b$12$kySc/U0g2QG96hofx2lMX.0Rdyn9UkW864mRoi9.Go4t1OIgVnOci',
    'Sarah',
    'Jones',
    '1985-08-22',
    '+447700900002',
    true,
    true,
    false
);

INSERT INTO accounts (id, client_id, account_number, account_type, country_of_residence, native_currency, status, customer_id)
VALUES (
    'c1000000-0000-0000-0000-000000000002',
    '11111111-1111-1111-1111-111111111111',
    '20001002',
    'business',
    'United Kingdom',
    'GBP',
    'active',
    'QBNK-100002'
);

INSERT INTO account_memberships (id, client_id, identity_id, account_id, role, status, joined_at)
VALUES (
    'd1000000-0000-0000-0000-000000000002',
    '11111111-1111-1111-1111-111111111111',
    'b1000000-0000-0000-0000-000000000002',
    'c1000000-0000-0000-0000-000000000002',
    'owner',
    'active',
    NOW()
);

-- Second member (admin)
INSERT INTO identities (id, client_id, email, password_hash, first_name, last_name, date_of_birth, phone_number, is_email_verified, is_phone_verified)
VALUES (
    'b1000000-0000-0000-0000-000000000003',
    '11111111-1111-1111-1111-111111111111',
    'mike.admin@techcorp.com',
    '$2b$12$kySc/U0g2QG96hofx2lMX.0Rdyn9UkW864mRoi9.Go4t1OIgVnOci',
    'Mike',
    'Admin',
    '1988-03-10',
    '+447700900003',
    true,
    true
);

INSERT INTO account_memberships (id, client_id, identity_id, account_id, role, status, joined_at)
VALUES (
    'd1000000-0000-0000-0000-000000000003',
    '11111111-1111-1111-1111-111111111111',
    'b1000000-0000-0000-0000-000000000003',
    'c1000000-0000-0000-0000-000000000002',
    'admin',
    'active',
    NOW()
);

-- Finance member
INSERT INTO identities (id, client_id, email, password_hash, first_name, last_name, date_of_birth, phone_number, is_email_verified, is_phone_verified)
VALUES (
    'b1000000-0000-0000-0000-000000000004',
    '11111111-1111-1111-1111-111111111111',
    'lucy.finance@techcorp.com',
    '$2b$12$kySc/U0g2QG96hofx2lMX.0Rdyn9UkW864mRoi9.Go4t1OIgVnOci',
    'Lucy',
    'Finance',
    '1992-11-05',
    '+447700900004',
    true,
    true
);

INSERT INTO account_memberships (id, client_id, identity_id, account_id, role, status, joined_at)
VALUES (
    'd1000000-0000-0000-0000-000000000004',
    '11111111-1111-1111-1111-111111111111',
    'b1000000-0000-0000-0000-000000000004',
    'c1000000-0000-0000-0000-000000000002',
    'finance',
    'active',
    NOW()
);

INSERT INTO currency_accounts (id, client_id, account_id, currency, identifiers, balance, status, is_primary)
VALUES
    (
        'e1000000-0000-0000-0000-000000000002',
        '11111111-1111-1111-1111-111111111111',
        'c1000000-0000-0000-0000-000000000002',
        'GBP',
        '{"sortCode": "20-00-02", "accountNumber": "10020001", "iban": "GB29QBNK20000210020001"}',
        45000.00,
        'active',
        true
    ),
    (
        'e1000000-0000-0000-0000-000000000003',
        '11111111-1111-1111-1111-111111111111',
        'c1000000-0000-0000-0000-000000000002',
        'EUR',
        '{"iban": "DE89370400440532013000", "bic": "DEUTDEDB"}',
        12500.00,
        'active',
        false
    );

INSERT INTO kyc_applications (id, client_id, account_id, reviewed_by, reference, status, risk_score, admin_note, is_pep, income_source, submitted_at, decided_at)
VALUES (
    'f1000000-0000-0000-0000-000000000002',
    '11111111-1111-1111-1111-111111111111',
    'c1000000-0000-0000-0000-000000000002',
    'a1000000-0000-0000-0000-000000000002',
    'APP-SJ02',
    'approved',
    35,
    NULL,
    false,
    'Business Revenue',
    NOW() - INTERVAL '45 days',
    NOW() - INTERVAL '42 days'
);

-- ─── Under Review KYC Identity ────────────────────────────────────────────────
INSERT INTO identities (id, client_id, email, password_hash, first_name, last_name, date_of_birth, phone_number, is_email_verified, is_phone_verified)
VALUES (
    'b1000000-0000-0000-0000-000000000005',
    '11111111-1111-1111-1111-111111111111',
    'pending.user@example.com',
    '$2b$12$kySc/U0g2QG96hofx2lMX.0Rdyn9UkW864mRoi9.Go4t1OIgVnOci',
    'Peter',
    'Pending',
    '1995-01-20',
    '+447700900005',
    true,
    true
);

INSERT INTO accounts (id, client_id, account_number, account_type, country_of_residence, native_currency, status, customer_id)
VALUES (
    'c1000000-0000-0000-0000-000000000003',
    '11111111-1111-1111-1111-111111111111',
    '20001003',
    'individual',
    'United Kingdom',
    'GBP',
    'pending_kyc',
    'QBNK-100003'
);

INSERT INTO account_memberships (id, client_id, identity_id, account_id, role, status, joined_at)
VALUES (
    'd1000000-0000-0000-0000-000000000005',
    '11111111-1111-1111-1111-111111111111',
    'b1000000-0000-0000-0000-000000000005',
    'c1000000-0000-0000-0000-000000000003',
    'owner',
    'active',
    NOW()
);

INSERT INTO kyc_applications (id, client_id, account_id, reference, status, risk_score, is_pep, submitted_at)
VALUES (
    'f1000000-0000-0000-0000-000000000003',
    '11111111-1111-1111-1111-111111111111',
    'c1000000-0000-0000-0000-000000000003',
    'APP-PP03',
    'under_review',
    55,
    false,
    NOW() - INTERVAL '2 days'
);

-- ─── Action Required KYC Identity ─────────────────────────────────────────────
INSERT INTO identities (id, client_id, email, password_hash, first_name, last_name, date_of_birth, phone_number, is_email_verified, is_phone_verified)
VALUES (
    'b1000000-0000-0000-0000-000000000006',
    '11111111-1111-1111-1111-111111111111',
    'action.required@example.com',
    '$2b$12$kySc/U0g2QG96hofx2lMX.0Rdyn9UkW864mRoi9.Go4t1OIgVnOci',
    'Amy',
    'Action',
    '1993-07-14',
    '+447700900006',
    true,
    true
);

INSERT INTO accounts (id, client_id, account_number, account_type, country_of_residence, native_currency, status, customer_id)
VALUES (
    'c1000000-0000-0000-0000-000000000004',
    '11111111-1111-1111-1111-111111111111',
    '20001004',
    'individual',
    'United Kingdom',
    'GBP',
    'pending_kyc',
    'QBNK-100004'
);

INSERT INTO account_memberships (id, client_id, identity_id, account_id, role, status, joined_at)
VALUES (
    'd1000000-0000-0000-0000-000000000006',
    '11111111-1111-1111-1111-111111111111',
    'b1000000-0000-0000-0000-000000000006',
    'c1000000-0000-0000-0000-000000000004',
    'owner',
    'active',
    NOW()
);

INSERT INTO kyc_applications (id, client_id, account_id, reference, status, risk_score, admin_note, is_pep, submitted_at)
VALUES (
    'f1000000-0000-0000-0000-000000000004',
    '11111111-1111-1111-1111-111111111111',
    'c1000000-0000-0000-0000-000000000004',
    'APP-AA04',
    'action_required',
    45,
    'Please provide a clearer photo of your passport — the document was partially obscured.',
    false,
    NOW() - INTERVAL '5 days'
);

-- ─── AML Alerts ───────────────────────────────────────────────────────────────
INSERT INTO aml_alerts (id, client_id, account_id, rule_triggered, severity, status, assigned_to, created_at)
VALUES
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'c1000000-0000-0000-0000-000000000001', 'large_outbound_transfer', 'critical', 'open', NULL, NOW() - INTERVAL '1 day'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'c1000000-0000-0000-0000-000000000002', 'velocity_breach', 'high', 'open', 'a1000000-0000-0000-0000-000000000003', NOW() - INTERVAL '2 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'c1000000-0000-0000-0000-000000000001', 'velocity_breach', 'high', 'under_review', 'a1000000-0000-0000-0000-000000000003', NOW() - INTERVAL '3 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'c1000000-0000-0000-0000-000000000002', 'unusual_pattern', 'medium', 'open', NULL, NOW() - INTERVAL '4 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'c1000000-0000-0000-0000-000000000001', 'round_amount_pattern', 'low', 'closed', 'a1000000-0000-0000-0000-000000000002', NOW() - INTERVAL '7 days');

-- ─── Fraud Cases ──────────────────────────────────────────────────────────────
INSERT INTO fraud_cases (id, client_id, account_id, reference, case_type, status, assigned_to, opened_at)
VALUES
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'c1000000-0000-0000-0000-000000000001', 'FRD-001', 'card_fraud', 'open', NULL, NOW() - INTERVAL '3 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'c1000000-0000-0000-0000-000000000002', 'FRD-002', 'account_takeover', 'investigating', 'a1000000-0000-0000-0000-000000000003', NOW() - INTERVAL '5 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'c1000000-0000-0000-0000-000000000001', 'FRD-003', 'identity_theft', 'escalated', 'a1000000-0000-0000-0000-000000000003', NOW() - INTERVAL '10 days');

-- ─── Account Requests ─────────────────────────────────────────────────────────
INSERT INTO account_requests (id, client_id, account_id, requested_currency, reason, status, requested_at)
VALUES
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'c1000000-0000-0000-0000-000000000001', 'EUR', 'I frequently travel to Europe for business', 'pending', NOW() - INTERVAL '2 days'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'c1000000-0000-0000-0000-000000000001', 'USD', 'I have clients in the US and need to receive USD payments', 'pending', NOW() - INTERVAL '1 day');

-- ─── Draft SAR ────────────────────────────────────────────────────────────────
INSERT INTO sars (id, client_id, account_id, reference, activity_type, narrative, status, filed_by, filed_at)
VALUES (
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'c1000000-0000-0000-0000-000000000001',
    'SAR-2024-001',
    'Structuring',
    'Customer made multiple transactions just below the reporting threshold over a 48-hour period, suggesting possible structuring activity.',
    'draft',
    'a1000000-0000-0000-0000-000000000002',
    NOW() - INTERVAL '1 day'
);
