-- =============================================================================
-- V2__seed_data.sql
-- QBank — Realistic seed data for development and testing
--
-- BCrypt hashes computed at cost=12 for 'Admin@1234' and 'Customer@1234':
--   Admin@1234   → $2a$12$wMjqVr2xHJBqkPY4nSgLROGFrXzDMQdIJIHLtopuMIcwE9QNQpVuC
--   Customer@1234→ $2a$12$eG7HnFDaVxwlBuCBqerMzO5XmPBuSbqKg3eR3Z6vIxVCWEXBq6sJa
--
-- Fixed UUIDs are used throughout for deterministic foreign key references.
-- =============================================================================

-- =============================================================================
-- SECTION 1: Demo Client Bank
-- =============================================================================

INSERT INTO client_banks (
    id, legal_name, display_name, jurisdiction, base_currency,
    supported_currencies, enabled_rails, branding, status
) VALUES (
    '11111111-1111-1111-1111-111111111111',
    'Demo Bank Ltd',
    'DemoBank',
    'UK',
    'GBP',
    ARRAY['GBP', 'EUR', 'USD'],
    ARRAY['FPS', 'SEPA', 'SWIFT', 'CHAPS'],
    '{
        "logo_url": "/assets/demobank-logo.svg",
        "primary_color": "#0B4FD8",
        "accent_color": "#F26522",
        "domain": "demo.qbank.io"
    }'::jsonb,
    'active'
);

-- =============================================================================
-- SECTION 2: Admin Users (all for Demo Bank)
-- password = Admin@1234 (BCrypt cost 12)
-- =============================================================================

-- Superadmin (level 4)
INSERT INTO admin_users (
    id, client_id, email, password_hash, full_name,
    role, level, title, is_active, totp_secret
) VALUES (
    'a0000001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'admin@demobank.com',
    '$2a$12$wMjqVr2xHJBqkPY4nSgLROGFrXzDMQdIJIHLtopuMIcwE9QNQpVuC',
    'Super Admin',
    'superadmin',
    4,
    'Chief Operating Officer',
    TRUE,
    'JBSWY3DPEHPK3PXP'   -- test TOTP secret; TOTP code: use authenticator app with this seed
);

-- Compliance Officer (level 1)
INSERT INTO admin_users (
    id, client_id, email, password_hash, full_name,
    role, level, title, is_active, totp_secret
) VALUES (
    'a0000002-0000-0000-0000-000000000002',
    '11111111-1111-1111-1111-111111111111',
    'compliance@demobank.com',
    '$2a$12$wMjqVr2xHJBqkPY4nSgLROGFrXzDMQdIJIHLtopuMIcwE9QNQpVuC',
    'Alice Thornton',
    'compliance',
    1,
    'Compliance Analyst',
    TRUE,
    'JBSWY3DPEHPK3PXP'
);

-- Risk Officer (level 2)
INSERT INTO admin_users (
    id, client_id, email, password_hash, full_name,
    role, level, title, is_active, totp_secret
) VALUES (
    'a0000003-0000-0000-0000-000000000003',
    '11111111-1111-1111-1111-111111111111',
    'risk@demobank.com',
    '$2a$12$wMjqVr2xHJBqkPY4nSgLROGFrXzDMQdIJIHLtopuMIcwE9QNQpVuC',
    'Robert Chen',
    'risk',
    2,
    'Senior Risk Officer',
    TRUE,
    'JBSWY3DPEHPK3PXP'
);

-- Operations (level 1)
INSERT INTO admin_users (
    id, client_id, email, password_hash, full_name,
    role, level, title, is_active, totp_secret
) VALUES (
    'a0000004-0000-0000-0000-000000000004',
    '11111111-1111-1111-1111-111111111111',
    'ops@demobank.com',
    '$2a$12$wMjqVr2xHJBqkPY4nSgLROGFrXzDMQdIJIHLtopuMIcwE9QNQpVuC',
    'Sarah Okafor',
    'operations',
    1,
    'Operations Analyst',
    TRUE,
    'JBSWY3DPEHPK3PXP'
);

-- =============================================================================
-- SECTION 3: Individual Account — KYC Approved, Active
-- Customer: James Hargreaves | james@demo.com | Customer@1234
-- =============================================================================

INSERT INTO identities (
    id, client_id, email, password_hash, first_name, last_name,
    date_of_birth, phone_number, is_email_verified, is_phone_verified,
    two_factor_enabled, totp_secret
) VALUES (
    'c1000001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'james@demo.com',
    '$2a$12$eG7HnFDaVxwlBuCBqerMzO5XmPBuSbqKg3eR3Z6vIxVCWEXBq6sJa',
    'James',
    'Hargreaves',
    '1988-04-12',
    '+447700900001',
    TRUE,
    TRUE,
    FALSE,
    NULL
);

INSERT INTO accounts (
    id, client_id, account_number, account_type,
    country_of_residence, native_currency, status, customer_id
) VALUES (
    'acc00001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    '10000001',
    'individual',
    'United Kingdom',
    'GBP',
    'active',
    'QBNK-000001'
);

INSERT INTO account_memberships (
    id, client_id, identity_id, account_id, role, status, joined_at
) VALUES (
    'mem00001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'c1000001-0000-0000-0000-000000000001',
    'acc00001-0000-0000-0000-000000000001',
    'owner',
    'active',
    NOW() - INTERVAL '60 days'
);

-- KYC Application — Approved
INSERT INTO kyc_applications (
    id, client_id, account_id, reviewed_by, reference,
    status, risk_score, admin_note, is_pep, income_source,
    is_sanctioned, submitted_at, decided_at
) VALUES (
    'kyc00001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'acc00001-0000-0000-0000-000000000001',
    'a0000002-0000-0000-0000-000000000002',
    'APP-A001',
    'approved',
    22,
    'All documents verified. Low risk profile.',
    FALSE,
    'employment',
    FALSE,
    NOW() - INTERVAL '62 days',
    NOW() - INTERVAL '60 days'
);

-- GBP currency account (primary)
INSERT INTO currency_accounts (
    id, client_id, account_id, currency, identifiers, balance, status, is_primary
) VALUES (
    'ca000001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'acc00001-0000-0000-0000-000000000001',
    'GBP',
    '{
        "sort_code": "20-00-01",
        "account_number": "10000001",
        "iban": "GB29DEMO20000110000001"
    }'::jsonb,
    8452.75,
    'active',
    TRUE
);

-- EUR currency account
INSERT INTO currency_accounts (
    id, client_id, account_id, currency, identifiers, balance, status, is_primary
) VALUES (
    'ca000002-0000-0000-0000-000000000002',
    '11111111-1111-1111-1111-111111111111',
    'acc00001-0000-0000-0000-000000000001',
    'EUR',
    '{
        "iban": "GB29DEMO20000120000001",
        "bic": "DEMOBANK"
    }'::jsonb,
    2310.00,
    'active',
    FALSE
);

-- 20 transactions with varied categories for James
INSERT INTO transactions (
    id, client_id, currency_account_id, direction, amount,
    category, payment_rail, status, description, created_at
) VALUES
    ('tx000001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'credit', 3500.00, 'Bills',        'FPS',   'completed', 'Monthly Salary',                 NOW() - INTERVAL '30 days'),
    ('tx000002-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  85.40,  'Groceries',    'BACS',  'completed', 'Tesco Superstore',               NOW() - INTERVAL '29 days'),
    ('tx000003-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  1200.00,'Bills',        'FPS',   'completed', 'Monthly Rent',                   NOW() - INTERVAL '29 days'),
    ('tx000004-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  45.00,  'Transport',    'BACS',  'completed', 'TfL Monthly Travelcard',         NOW() - INTERVAL '28 days'),
    ('tx000005-0000-0000-0000-000000000005', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  62.30,  'Dining',       'BACS',  'completed', 'Dishoom King''s Cross',          NOW() - INTERVAL '27 days'),
    ('tx000006-0000-0000-0000-000000000006', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  15.99,  'Entertainment','BACS',  'completed', 'Netflix Subscription',           NOW() - INTERVAL '26 days'),
    ('tx000007-0000-0000-0000-000000000007', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  120.00, 'Shopping',     'BACS',  'completed', 'ASOS Online Order',              NOW() - INTERVAL '25 days'),
    ('tx000008-0000-0000-0000-000000000008', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  78.50,  'Groceries',    'BACS',  'completed', 'Waitrose & Partners',            NOW() - INTERVAL '23 days'),
    ('tx000009-0000-0000-0000-000000000009', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  35.00,  'Healthcare',   'BACS',  'completed', 'Boots Pharmacy',                 NOW() - INTERVAL '22 days'),
    ('tx000010-0000-0000-0000-000000000010', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'credit', 250.00, 'Other',        'FPS',   'completed', 'Freelance Invoice Payment',      NOW() - INTERVAL '21 days'),
    ('tx000011-0000-0000-0000-000000000011', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  9.99,   'Entertainment','BACS',  'completed', 'Spotify Premium',                NOW() - INTERVAL '20 days'),
    ('tx000012-0000-0000-0000-000000000012', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  55.20,  'Dining',       'BACS',  'completed', 'The Ivy Chelsea Garden',         NOW() - INTERVAL '18 days'),
    ('tx000013-0000-0000-0000-000000000013', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  200.00, 'International','SWIFT', 'completed', 'Wire Transfer — EU Supplier',    NOW() - INTERVAL '16 days'),
    ('tx000014-0000-0000-0000-000000000014', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  22.00,  'Transport',    'BACS',  'completed', 'Uber Rides',                     NOW() - INTERVAL '14 days'),
    ('tx000015-0000-0000-0000-000000000015', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  145.00, 'Bills',        'BACS',  'completed', 'British Gas — Energy Bill',      NOW() - INTERVAL '13 days'),
    ('tx000016-0000-0000-0000-000000000016', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  67.80,  'Groceries',    'BACS',  'completed', 'Sainsbury''s',                   NOW() - INTERVAL '11 days'),
    ('tx000017-0000-0000-0000-000000000017', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  310.00, 'Shopping',     'BACS',  'completed', 'John Lewis — Home Appliances',   NOW() - INTERVAL '9 days'),
    ('tx000018-0000-0000-0000-000000000018', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'credit', 500.00, 'Other',        'FPS',   'completed', 'Bank Transfer from Partner',     NOW() - INTERVAL '7 days'),
    ('tx000019-0000-0000-0000-000000000019', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  42.50,  'Dining',       'BACS',  'completed', 'Wagamama — Lunch',               NOW() - INTERVAL '4 days'),
    ('tx000020-0000-0000-0000-000000000020', '11111111-1111-1111-1111-111111111111', 'ca000001-0000-0000-0000-000000000001', 'debit',  30.00,  'Transport',    'FPS',   'completed', 'CrossCountry Rail',              NOW() - INTERVAL '2 days');

-- Saved Payee for James
INSERT INTO saved_payees (
    id, client_id, account_id, display_name, currency, bank_identifiers, is_deleted
) VALUES (
    'sp000001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'acc00001-0000-0000-0000-000000000001',
    'Emma Hartley',
    'GBP',
    '{
        "sort_code": "30-00-02",
        "account_number": "87654321"
    }'::jsonb,
    FALSE
);

-- Virtual Card for James
INSERT INTO cards (
    id, client_id, account_id, currency_account_id,
    pan_token, last_four, network, card_type, status, limits
) VALUES (
    'card0001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'acc00001-0000-0000-0000-000000000001',
    'ca000001-0000-0000-0000-000000000001',
    'ptok_visa_' || gen_random_uuid()::text,
    '4242',
    'visa',
    'virtual',
    'active',
    '{
        "daily_spend": 2000.00,
        "single_transaction": 500.00,
        "atm_withdrawal": 300.00
    }'::jsonb
);

-- Budget rows for James
INSERT INTO budgets (id, client_id, account_id, category, limit_amount, period) VALUES
    ('bud00001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'acc00001-0000-0000-0000-000000000001', 'Groceries',     300.00, 'monthly'),
    ('bud00002-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'acc00001-0000-0000-0000-000000000001', 'Dining',        200.00, 'monthly'),
    ('bud00003-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'acc00001-0000-0000-0000-000000000001', 'Entertainment', 100.00, 'monthly'),
    ('bud00004-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'acc00001-0000-0000-0000-000000000001', 'Shopping',      400.00, 'monthly');

-- AI Insights Cache for James (realistic spending breakdown)
INSERT INTO ai_insights_cache (
    account_id, client_id, spending_breakdown, recommendations, aria_nudge, generated_at
) VALUES (
    'acc00001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    '{
        "categories": [
            {"name": "Bills",         "amount": 1345.00, "percentage": 41.2},
            {"name": "Shopping",      "amount": 430.00,  "percentage": 13.2},
            {"name": "Groceries",     "amount": 231.70,  "percentage": 7.1},
            {"name": "Dining",        "amount": 160.00,  "percentage": 4.9},
            {"name": "Transport",     "amount": 97.00,   "percentage": 3.0},
            {"name": "International", "amount": 200.00,  "percentage": 6.1},
            {"name": "Healthcare",    "amount": 35.00,   "percentage": 1.1},
            {"name": "Entertainment", "amount": 25.98,   "percentage": 0.8},
            {"name": "Other",         "amount": 750.00,  "percentage": 23.0}
        ],
        "total_spend": 3274.68,
        "period": "last_30_days",
        "currency": "GBP"
    }'::jsonb,
    '[
        {
            "id": "rec001",
            "type": "savings",
            "title": "Reduce dining spend",
            "body": "You spent £160 on dining this month — 20% over your £200 budget. Consider cooking at home 2 more nights per week to save ~£40.",
            "priority": "medium"
        },
        {
            "id": "rec002",
            "type": "fx",
            "title": "Convert GBP to EUR now",
            "body": "GBP/EUR is at a 3-month high of 1.172. If you plan European travel, now is a good time to convert.",
            "priority": "low"
        },
        {
            "id": "rec003",
            "type": "budget",
            "title": "Shopping budget on track",
            "body": "You have used £430 of your £400 shopping budget — slightly over. Review your ASOS and John Lewis spending.",
            "priority": "high"
        }
    ]'::jsonb,
    'You''re 8% under last month''s total spend — great progress! Watch your shopping budget.',
    NOW() - INTERVAL '2 hours'
);

-- Statement for James (GBP, last month)
INSERT INTO statements (
    id, client_id, currency_account_id, period,
    opening_balance, closing_balance, transaction_count, status
) VALUES (
    'stmt0001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'ca000001-0000-0000-0000-000000000001',
    TO_CHAR(NOW() - INTERVAL '1 month', 'YYYY-MM'),
    10000.00,
    8452.75,
    18,
    'closed'
);

-- Notification for James
INSERT INTO notifications (
    id, client_id, account_id, identity_id, type, title, body, is_read
) VALUES
    (
        'not00001-0000-0000-0000-000000000001',
        '11111111-1111-1111-1111-111111111111',
        'acc00001-0000-0000-0000-000000000001',
        'c1000001-0000-0000-0000-000000000001',
        'payment_completed',
        'Payment confirmed',
        'Your payment of £200.00 to EU Supplier has been completed via SWIFT.',
        FALSE
    ),
    (
        'not00002-0000-0000-0000-000000000002',
        '11111111-1111-1111-1111-111111111111',
        'acc00001-0000-0000-0000-000000000001',
        'c1000001-0000-0000-0000-000000000001',
        'budget_alert',
        'Shopping budget exceeded',
        'You have exceeded your Shopping budget of £400.00 this month.',
        FALSE
    );

-- =============================================================================
-- SECTION 4: Business Account — KYC Approved, Multiple Members
-- Owner: Priya Patel | priya@acmecorp.com | Customer@1234
-- =============================================================================

INSERT INTO identities (
    id, client_id, email, password_hash, first_name, last_name,
    date_of_birth, phone_number, is_email_verified, is_phone_verified,
    two_factor_enabled
) VALUES (
    'c1000002-0000-0000-0000-000000000002',
    '11111111-1111-1111-1111-111111111111',
    'priya@acmecorp.com',
    '$2a$12$eG7HnFDaVxwlBuCBqerMzO5XmPBuSbqKg3eR3Z6vIxVCWEXBq6sJa',
    'Priya',
    'Patel',
    '1985-09-22',
    '+447700900002',
    TRUE,
    TRUE,
    FALSE
);

-- Admin member
INSERT INTO identities (
    id, client_id, email, password_hash, first_name, last_name,
    date_of_birth, phone_number, is_email_verified, is_phone_verified,
    two_factor_enabled
) VALUES (
    'c1000003-0000-0000-0000-000000000003',
    '11111111-1111-1111-1111-111111111111',
    'finance@acmecorp.com',
    '$2a$12$eG7HnFDaVxwlBuCBqerMzO5XmPBuSbqKg3eR3Z6vIxVCWEXBq6sJa',
    'David',
    'Osei',
    '1990-03-15',
    '+447700900003',
    TRUE,
    TRUE,
    FALSE
);

-- Viewer member
INSERT INTO identities (
    id, client_id, email, password_hash, first_name, last_name,
    date_of_birth, phone_number, is_email_verified, is_phone_verified,
    two_factor_enabled
) VALUES (
    'c1000004-0000-0000-0000-000000000004',
    '11111111-1111-1111-1111-111111111111',
    'viewer@acmecorp.com',
    '$2a$12$eG7HnFDaVxwlBuCBqerMzO5XmPBuSbqKg3eR3Z6vIxVCWEXBq6sJa',
    'Sophie',
    'Laurent',
    '1993-07-08',
    '+447700900004',
    TRUE,
    FALSE,
    FALSE
);

INSERT INTO accounts (
    id, client_id, account_number, account_type,
    country_of_residence, native_currency, status, customer_id
) VALUES (
    'acc00002-0000-0000-0000-000000000002',
    '11111111-1111-1111-1111-111111111111',
    '10000002',
    'business',
    'United Kingdom',
    'GBP',
    'active',
    'QBNK-000002'
);

-- Three memberships: owner, finance, viewer
INSERT INTO account_memberships (
    id, client_id, identity_id, account_id, role, status, joined_at
) VALUES
    (
        'mem00002-0000-0000-0000-000000000002',
        '11111111-1111-1111-1111-111111111111',
        'c1000002-0000-0000-0000-000000000002',
        'acc00002-0000-0000-0000-000000000002',
        'owner',
        'active',
        NOW() - INTERVAL '45 days'
    ),
    (
        'mem00003-0000-0000-0000-000000000003',
        '11111111-1111-1111-1111-111111111111',
        'c1000003-0000-0000-0000-000000000003',
        'acc00002-0000-0000-0000-000000000002',
        'finance',
        'active',
        NOW() - INTERVAL '40 days'
    ),
    (
        'mem00004-0000-0000-0000-000000000004',
        '11111111-1111-1111-1111-111111111111',
        'c1000004-0000-0000-0000-000000000004',
        'acc00002-0000-0000-0000-000000000002',
        'viewer',
        'active',
        NOW() - INTERVAL '35 days'
    );

-- KYC approved for business account
INSERT INTO kyc_applications (
    id, client_id, account_id, reviewed_by, reference,
    status, risk_score, admin_note, is_pep, income_source,
    is_sanctioned, submitted_at, decided_at
) VALUES (
    'kyc00002-0000-0000-0000-000000000002',
    '11111111-1111-1111-1111-111111111111',
    'acc00002-0000-0000-0000-000000000002',
    'a0000002-0000-0000-0000-000000000002',
    'APP-B001',
    'approved',
    35,
    'Business documentation complete. Medium-low risk.',
    FALSE,
    'business_revenue',
    FALSE,
    NOW() - INTERVAL '47 days',
    NOW() - INTERVAL '45 days'
);

-- GBP currency account (primary)
INSERT INTO currency_accounts (
    id, client_id, account_id, currency, identifiers, balance, status, is_primary
) VALUES (
    'ca000003-0000-0000-0000-000000000003',
    '11111111-1111-1111-1111-111111111111',
    'acc00002-0000-0000-0000-000000000002',
    'GBP',
    '{
        "sort_code": "20-00-02",
        "account_number": "10000002",
        "iban": "GB29DEMO20000210000002"
    }'::jsonb,
    52340.00,
    'active',
    TRUE
);

-- EUR currency account
INSERT INTO currency_accounts (
    id, client_id, account_id, currency, identifiers, balance, status, is_primary
) VALUES (
    'ca000004-0000-0000-0000-000000000004',
    '11111111-1111-1111-1111-111111111111',
    'acc00002-0000-0000-0000-000000000002',
    'EUR',
    '{
        "iban": "GB29DEMO20000220000002",
        "bic": "DEMOBANK"
    }'::jsonb,
    18750.00,
    'active',
    FALSE
);

-- Saved payee for business account
INSERT INTO saved_payees (
    id, client_id, account_id, display_name, currency, bank_identifiers, is_deleted
) VALUES
    (
        'sp000002-0000-0000-0000-000000000002',
        '11111111-1111-1111-1111-111111111111',
        'acc00002-0000-0000-0000-000000000002',
        'Acme Supplies GmbH',
        'EUR',
        '{
            "iban": "DE89370400440532013000",
            "bic": "COBADEFFXXX"
        }'::jsonb,
        FALSE
    ),
    (
        'sp000003-0000-0000-0000-000000000003',
        '11111111-1111-1111-1111-111111111111',
        'acc00002-0000-0000-0000-000000000002',
        'Cloud Hosting Ltd',
        'GBP',
        '{
            "sort_code": "40-00-01",
            "account_number": "99887766"
        }'::jsonb,
        FALSE
    );

-- Standing order for business account
INSERT INTO standing_orders (
    id, client_id, account_id, currency_account_id,
    saved_payee_id, amount, frequency, next_execution_at, status
) VALUES (
    'so000001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'acc00002-0000-0000-0000-000000000002',
    'ca000003-0000-0000-0000-000000000003',
    'sp000003-0000-0000-0000-000000000003',
    450.00,
    'monthly',
    DATE_TRUNC('month', NOW() + INTERVAL '1 month'),
    'active'
);

-- FX Transaction for business
INSERT INTO fx_transactions (
    id, client_id, account_id, from_currency_account_id,
    to_currency_account_id, rate, from_amount, to_amount, executed_at
) VALUES (
    'fx000001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'acc00002-0000-0000-0000-000000000002',
    'ca000003-0000-0000-0000-000000000003',
    'ca000004-0000-0000-0000-000000000004',
    1.1720,
    10000.00,
    11720.00,
    NOW() - INTERVAL '10 days'
);

-- 2 Pending account requests for business (USD)
INSERT INTO account_requests (
    id, client_id, account_id, requested_currency, reason, status
) VALUES
    (
        'ar000001-0000-0000-0000-000000000001',
        '11111111-1111-1111-1111-111111111111',
        'acc00002-0000-0000-0000-000000000002',
        'USD',
        'We have US-based clients and need to receive USD payments directly without currency conversion costs.',
        'pending'
    ),
    (
        'ar000002-0000-0000-0000-000000000002',
        '11111111-1111-1111-1111-111111111111',
        'acc00001-0000-0000-0000-000000000001',
        'USD',
        'Planning a business trip to New York and need USD account for expenses.',
        'pending'
    );

-- =============================================================================
-- SECTION 5: Identity under_review (KYC pending)
-- Customer: Marcus Webb | marcus@demo.com
-- =============================================================================

INSERT INTO identities (
    id, client_id, email, password_hash, first_name, last_name,
    date_of_birth, phone_number, is_email_verified, is_phone_verified,
    two_factor_enabled
) VALUES (
    'c1000005-0000-0000-0000-000000000005',
    '11111111-1111-1111-1111-111111111111',
    'marcus@demo.com',
    '$2a$12$eG7HnFDaVxwlBuCBqerMzO5XmPBuSbqKg3eR3Z6vIxVCWEXBq6sJa',
    'Marcus',
    'Webb',
    '1992-11-30',
    '+447700900005',
    TRUE,
    TRUE,
    FALSE
);

INSERT INTO accounts (
    id, client_id, account_number, account_type,
    country_of_residence, native_currency, status, customer_id
) VALUES (
    'acc00005-0000-0000-0000-000000000005',
    '11111111-1111-1111-1111-111111111111',
    '10000005',
    'individual',
    'United Kingdom',
    'GBP',
    'pending_kyc',
    'QBNK-000005'
);

INSERT INTO account_memberships (
    id, client_id, identity_id, account_id, role, status
) VALUES (
    'mem00005-0000-0000-0000-000000000005',
    '11111111-1111-1111-1111-111111111111',
    'c1000005-0000-0000-0000-000000000005',
    'acc00005-0000-0000-0000-000000000005',
    'owner',
    'active'
);

INSERT INTO kyc_applications (
    id, client_id, account_id, reference, status, risk_score,
    is_pep, is_sanctioned, submitted_at
) VALUES (
    'kyc00005-0000-0000-0000-000000000005',
    '11111111-1111-1111-1111-111111111111',
    'acc00005-0000-0000-0000-000000000005',
    'APP-C001',
    'under_review',
    58,
    FALSE,
    FALSE,
    NOW() - INTERVAL '3 days'
);

-- =============================================================================
-- SECTION 6: Identity action_required (KYC)
-- Customer: Yuki Tanaka | yuki@demo.com
-- =============================================================================

INSERT INTO identities (
    id, client_id, email, password_hash, first_name, last_name,
    date_of_birth, phone_number, is_email_verified, is_phone_verified,
    two_factor_enabled
) VALUES (
    'c1000006-0000-0000-0000-000000000006',
    '11111111-1111-1111-1111-111111111111',
    'yuki@demo.com',
    '$2a$12$eG7HnFDaVxwlBuCBqerMzO5XmPBuSbqKg3eR3Z6vIxVCWEXBq6sJa',
    'Yuki',
    'Tanaka',
    '1995-06-14',
    '+447700900006',
    TRUE,
    FALSE,
    FALSE
);

INSERT INTO accounts (
    id, client_id, account_number, account_type,
    country_of_residence, native_currency, status, customer_id
) VALUES (
    'acc00006-0000-0000-0000-000000000006',
    '11111111-1111-1111-1111-111111111111',
    '10000006',
    'individual',
    'United Kingdom',
    'GBP',
    'pending_kyc',
    'QBNK-000006'
);

INSERT INTO account_memberships (
    id, client_id, identity_id, account_id, role, status
) VALUES (
    'mem00006-0000-0000-0000-000000000006',
    '11111111-1111-1111-1111-111111111111',
    'c1000006-0000-0000-0000-000000000006',
    'acc00006-0000-0000-0000-000000000006',
    'owner',
    'active'
);

INSERT INTO kyc_applications (
    id, client_id, account_id, reviewed_by, reference, status, risk_score,
    admin_note, is_pep, is_sanctioned, submitted_at, decided_at
) VALUES (
    'kyc00006-0000-0000-0000-000000000006',
    '11111111-1111-1111-1111-111111111111',
    'acc00006-0000-0000-0000-000000000006',
    'a0000002-0000-0000-0000-000000000002',
    'APP-D001',
    'action_required',
    72,
    'Passport image is blurry and unreadable. Please re-upload a clear, well-lit photo of the data page.',
    FALSE,
    FALSE,
    NOW() - INTERVAL '7 days',
    NOW() - INTERVAL '5 days'
);

-- =============================================================================
-- SECTION 7: AML Alerts (5 — mix of severities)
-- =============================================================================

INSERT INTO aml_alerts (
    id, client_id, account_id, transaction_id,
    rule_triggered, severity, status, assigned_to, created_at
) VALUES
    (
        'aml00001-0000-0000-0000-000000000001',
        '11111111-1111-1111-1111-111111111111',
        'acc00002-0000-0000-0000-000000000002',
        NULL,
        'LARGE_OUTBOUND_TRANSFER',
        'critical',
        'open',
        'a0000003-0000-0000-0000-000000000003',
        NOW() - INTERVAL '2 days'
    ),
    (
        'aml00002-0000-0000-0000-000000000002',
        '11111111-1111-1111-1111-111111111111',
        'acc00001-0000-0000-0000-000000000001',
        'tx000013-0000-0000-0000-000000000013',
        'INTERNATIONAL_WIRE_THRESHOLD',
        'high',
        'under_review',
        'a0000003-0000-0000-0000-000000000003',
        NOW() - INTERVAL '16 days'
    ),
    (
        'aml00003-0000-0000-0000-000000000003',
        '11111111-1111-1111-1111-111111111111',
        'acc00002-0000-0000-0000-000000000002',
        NULL,
        'VELOCITY_BREACH',
        'high',
        'open',
        NULL,
        NOW() - INTERVAL '1 day'
    ),
    (
        'aml00004-0000-0000-0000-000000000004',
        '11111111-1111-1111-1111-111111111111',
        'acc00005-0000-0000-0000-000000000005',
        NULL,
        'UNUSUAL_PATTERN',
        'medium',
        'open',
        NULL,
        NOW() - INTERVAL '4 days'
    ),
    (
        'aml00005-0000-0000-0000-000000000005',
        '11111111-1111-1111-1111-111111111111',
        'acc00001-0000-0000-0000-000000000001',
        NULL,
        'STRUCTURING_SUSPICION',
        'low',
        'closed',
        'a0000002-0000-0000-0000-000000000002',
        NOW() - INTERVAL '20 days'
    );

-- =============================================================================
-- SECTION 8: Fraud Cases (3)
-- =============================================================================

INSERT INTO fraud_cases (
    id, client_id, account_id, reference,
    case_type, status, assigned_to, opened_at
) VALUES
    (
        'fc000001-0000-0000-0000-000000000001',
        '11111111-1111-1111-1111-111111111111',
        'acc00001-0000-0000-0000-000000000001',
        'FRD-0001',
        'Suspected Account Takeover',
        'investigating',
        'a0000003-0000-0000-0000-000000000003',
        NOW() - INTERVAL '5 days'
    ),
    (
        'fc000002-0000-0000-0000-000000000002',
        '11111111-1111-1111-1111-111111111111',
        'acc00002-0000-0000-0000-000000000002',
        'FRD-0002',
        'Authorised Push Payment Fraud',
        'open',
        NULL,
        NOW() - INTERVAL '2 days'
    ),
    (
        'fc000003-0000-0000-0000-000000000003',
        '11111111-1111-1111-1111-111111111111',
        'acc00006-0000-0000-0000-000000000006',
        'FRD-0003',
        'Identity Verification Anomaly',
        'escalated',
        'a0000003-0000-0000-0000-000000000003',
        NOW() - INTERVAL '8 days'
    );

-- =============================================================================
-- SECTION 9: SAR — Draft
-- =============================================================================

INSERT INTO sars (
    id, client_id, account_id, reference,
    activity_type, narrative, status, filed_by, filed_at
) VALUES (
    'sar00001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'acc00002-0000-0000-0000-000000000002',
    'SAR-2024-001',
    'Suspected Money Laundering via International Transfers',
    'The account has made a series of large outbound SWIFT transfers totalling £85,000 over 14 days to three distinct beneficiaries in high-risk jurisdictions. The stated business purpose (import of goods) is inconsistent with the frequency and round-number amounts observed. Further investigation recommended.',
    'draft',
    'a0000002-0000-0000-0000-000000000002',
    NOW() - INTERVAL '3 days'
);

-- =============================================================================
-- SECTION 10: Escalation (1 sample)
-- =============================================================================

INSERT INTO escalations (
    id, client_id, reference, raised_by,
    target_role, target_level, action_requested,
    target_entity_id, reason, status, raised_at
) VALUES (
    'esc00001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'ESC-0001',
    'a0000002-0000-0000-0000-000000000002',
    'risk',
    2,
    'Review and approve KYC override for high-risk applicant',
    'kyc00005-0000-0000-0000-000000000005',
    'Risk score of 58 exceeds L1 threshold. Requires L2 risk officer review before approval can proceed.',
    'pending',
    NOW() - INTERVAL '1 day'
);

INSERT INTO escalation_trail_items (
    id, client_id, escalation_id, actor_id, action, note, created_at
) VALUES (
    'eti00001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'esc00001-0000-0000-0000-000000000001',
    'a0000002-0000-0000-0000-000000000002',
    'raised',
    'Escalating for L2 risk review — applicant risk score 58, borderline high.',
    NOW() - INTERVAL '1 day'
);

-- =============================================================================
-- SECTION 11: Approval Chain Request (1 sample)
-- =============================================================================

INSERT INTO approval_chain_requests (
    id, client_id, reference, type, chain,
    current_stage, raised_by, target_entity_id, status, raised_at
) VALUES (
    'acr00001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'APR-0001',
    'high_value_wire',
    ARRAY[1, 2, 3]::smallint[],
    1,
    'a0000002-0000-0000-0000-000000000002',
    'tx000013-0000-0000-0000-000000000013',
    'in_progress',
    NOW() - INTERVAL '12 hours'
);

-- =============================================================================
-- SECTION 12: Support Tickets (3)
-- =============================================================================

INSERT INTO support_tickets (
    id, client_id, account_id, ticket_type,
    detail, priority, status, assigned_to
) VALUES
    (
        'st000001-0000-0000-0000-000000000001',
        '11111111-1111-1111-1111-111111111111',
        'acc00001-0000-0000-0000-000000000001',
        'payment_issue',
        'My SEPA payment from 3 days ago shows as "processing" but has not arrived at the beneficiary. Transaction ID: tx000013.',
        'high',
        'in_progress',
        'a0000004-0000-0000-0000-000000000004'
    ),
    (
        'st000002-0000-0000-0000-000000000002',
        '11111111-1111-1111-1111-111111111111',
        'acc00002-0000-0000-0000-000000000002',
        'account_access',
        'One of our finance team members (David Osei) is unable to log in after a password reset. Please investigate.',
        'medium',
        'open',
        NULL
    ),
    (
        'st000003-0000-0000-0000-000000000003',
        '11111111-1111-1111-1111-111111111111',
        'acc00001-0000-0000-0000-000000000001',
        'statement_request',
        'I need a detailed statement for the period Jan-Mar 2024 for tax purposes. The standard statement does not include enough detail.',
        'low',
        'open',
        NULL
    );

-- =============================================================================
-- SECTION 13: Audit Log entries (system actions)
-- =============================================================================

INSERT INTO audit_logs (
    id, client_id, admin_id, action_type,
    target_type, target_id, detail, ip_address, created_at
) VALUES
    (
        'al000001-0000-0000-0000-000000000001',
        '11111111-1111-1111-1111-111111111111',
        'a0000002-0000-0000-0000-000000000002',
        'KYC_APPROVED',
        'kyc_application',
        'kyc00001-0000-0000-0000-000000000001',
        '{"risk_score": 22, "account_activated": true}'::jsonb,
        '10.0.0.5',
        NOW() - INTERVAL '60 days'
    ),
    (
        'al000002-0000-0000-0000-000000000002',
        '11111111-1111-1111-1111-111111111111',
        'a0000002-0000-0000-0000-000000000002',
        'KYC_APPROVED',
        'kyc_application',
        'kyc00002-0000-0000-0000-000000000002',
        '{"risk_score": 35, "account_activated": true}'::jsonb,
        '10.0.0.5',
        NOW() - INTERVAL '45 days'
    ),
    (
        'al000003-0000-0000-0000-000000000003',
        '11111111-1111-1111-1111-111111111111',
        'a0000002-0000-0000-0000-000000000002',
        'KYC_ACTION_REQUIRED',
        'kyc_application',
        'kyc00006-0000-0000-0000-000000000006',
        '{"note": "Passport image blurry"}'::jsonb,
        '10.0.0.5',
        NOW() - INTERVAL '5 days'
    ),
    (
        'al000004-0000-0000-0000-000000000004',
        '11111111-1111-1111-1111-111111111111',
        'a0000003-0000-0000-0000-000000000003',
        'AML_ALERT_ASSIGNED',
        'aml_alert',
        'aml00002-0000-0000-0000-000000000002',
        '{"assigned_to": "a0000003-0000-0000-0000-000000000003"}'::jsonb,
        '10.0.0.6',
        NOW() - INTERVAL '15 days'
    ),
    (
        'al000005-0000-0000-0000-000000000005',
        '11111111-1111-1111-1111-111111111111',
        'a0000001-0000-0000-0000-000000000001',
        'ADMIN_USER_CREATED',
        'admin_user',
        'a0000004-0000-0000-0000-000000000004',
        '{"role": "operations", "level": 1}'::jsonb,
        '10.0.0.1',
        NOW() - INTERVAL '90 days'
    );

-- =============================================================================
-- SECTION 14: PEP / Sanctions Hit sample
-- =============================================================================

INSERT INTO pep_sanctions_hits (
    id, client_id, account_id, application_id, hit_type,
    detail, confidence, status, detected_at
) VALUES (
    'pep00001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'acc00006-0000-0000-0000-000000000006',
    'kyc00006-0000-0000-0000-000000000006',
    'adverse_media',
    'Applicant name matched 2 adverse media articles related to a civil dispute in 2021. Low confidence match — may be a different individual.',
    34.50,
    'reviewing',
    NOW() - INTERVAL '5 days'
);

-- =============================================================================
-- END V2__seed_data.sql
-- =============================================================================
