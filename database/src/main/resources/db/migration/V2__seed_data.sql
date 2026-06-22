-- ============================================================
-- V2__seed_data.sql
-- QBank — Development Seed Data
-- Flyway migration — runs after V1__init_schema.sql
-- ============================================================
--
-- ┌─────────────────────────────────────────────────────────┐
-- │  DEVELOPER QUICK-REFERENCE — SEED CREDENTIALS           │
-- ├─────────────────────────────────────────────────────────┤
-- │  Admin users (all share same password):                  │
-- │    Password  : Admin@1234                               │
-- │    BCrypt    : $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7  │
-- │               p92ldGxad68LJZdL17lhWy                    │
-- │                                                         │
-- │  Admin TOTP (all admins share this test secret):        │
-- │    Base32 Secret : JBSWY3DPEHPK3PXP                     │
-- │    Issuer        : QBank                                 │
-- │    QR URI:                                               │
-- │    otpauth://totp/QBank:admin@demobank.com               │
-- │    ?secret=JBSWY3DPEHPK3PXP&issuer=QBank                │
-- │    Use Google Authenticator / Authy to scan             │
-- │                                                         │
-- │  Customer users:                                         │
-- │    alice@example.com    / Customer@1234                  │
-- │    bob@example.com      / Customer@1234                  │
-- │    charlie@example.com  / Customer@1234                  │
-- │    diana@example.com    / Customer@1234                  │
-- │                                                         │
-- │  Customer BCrypt hash (strength 10, password            │
-- │  Customer@1234):                                        │
-- │    $2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/     │
-- │    at2.uheWG/igi                                         │
-- └─────────────────────────────────────────────────────────┘

-- ============================================================
-- SECTION 1 — Client Bank
-- ============================================================
INSERT INTO client_banks (
    id,
    legal_name,
    display_name,
    jurisdiction,
    base_currency,
    supported_currencies,
    enabled_rails,
    branding,
    status
) VALUES (
    '11111111-1111-1111-1111-111111111111',
    'Demo Bank Ltd',
    'DemoBank',
    'UK',
    'GBP',
    ARRAY['GBP', 'EUR', 'USD'],
    ARRAY['FPS', 'SEPA', 'SWIFT', 'CHAPS'],
    '{
        "logo_url": "https://cdn.demobank.io/logo.svg",
        "primary_color": "#0B4FD8",
        "accent_color": "#F26522",
        "domain": "demo.qbank.io"
    }'::jsonb,
    'active'
);

-- ============================================================
-- SECTION 2 — Admin Users
-- ============================================================
-- All passwords: Admin@1234
-- BCrypt hash (strength 10): $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
-- TOTP base32 secret: JBSWY3DPEHPK3PXP (use in Google Authenticator)

INSERT INTO admin_users (
    id, client_id, email, password_hash, full_name,
    role, level, title, totp_secret, is_active
) VALUES
-- Superadmin level 4
(
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'admin@demobank.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'Super Admin',
    'superadmin', 4,
    'Platform Administrator',
    'JBSWY3DPEHPK3PXP',
    TRUE
),
-- Compliance officer level 1
(
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000002',
    '11111111-1111-1111-1111-111111111111',
    'compliance@demobank.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'Sarah Compliance',
    'compliance', 1,
    'KYC Analyst',
    'JBSWY3DPEHPK3PXP',
    TRUE
),
-- Risk officer level 2
(
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000003',
    '11111111-1111-1111-1111-111111111111',
    'risk@demobank.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'Robert Risk',
    'risk', 2,
    'Senior Risk Manager',
    'JBSWY3DPEHPK3PXP',
    TRUE
),
-- Operations level 1
(
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000004',
    '11111111-1111-1111-1111-111111111111',
    'ops@demobank.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'Oliver Ops',
    'operations', 1,
    'Operations Analyst',
    'JBSWY3DPEHPK3PXP',
    TRUE
);

-- ============================================================
-- SECTION 3 — Individual Account (Alice) — KYC APPROVED
-- ============================================================

-- Identity
INSERT INTO identities (
    id, client_id, email, password_hash,
    first_name, last_name, date_of_birth, phone_number,
    is_email_verified, is_phone_verified, two_factor_enabled
) VALUES (
    'bbbbbbbb-bbbb-bbbb-bbbb-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'alice@example.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'Alice', 'Johnson',
    '1990-06-15', '+447700900001',
    TRUE, TRUE, FALSE
);

-- Account
INSERT INTO accounts (
    id, client_id, account_number, account_type,
    country_of_residence, native_currency, status, customer_id
) VALUES (
    'cccccccc-cccc-cccc-cccc-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'GB29QBNK10000001',
    'individual',
    'United Kingdom', 'GBP', 'active',
    'QBNK-100001'
);

-- Account Membership (owner)
INSERT INTO account_memberships (
    id, client_id, identity_id, account_id,
    role, status, joined_at
) VALUES (
    'dddddddd-dddd-dddd-dddd-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'bbbbbbbb-bbbb-bbbb-bbbb-000000000001',
    'cccccccc-cccc-cccc-cccc-000000000001',
    'owner', 'active',
    NOW() - INTERVAL '60 days'
);

-- KYC Application (approved)
INSERT INTO kyc_applications (
    id, client_id, account_id, reviewed_by,
    reference, status, risk_score,
    admin_note, is_pep, income_source, is_sanctioned,
    submitted_at, decided_at
) VALUES (
    'eeeeeeee-eeee-eeee-eeee-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000001',
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000002',
    'APP-A001',
    'approved', 22,
    'Standard verification passed. Low risk profile.',
    FALSE, 'Employment', FALSE,
    NOW() - INTERVAL '59 days',
    NOW() - INTERVAL '58 days'
);

-- KYC Document
INSERT INTO kyc_documents (
    id, client_id, application_id, document_type,
    file_ref, selfie_match_passed
) VALUES (
    'ffffffff-ffff-ffff-ffff-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'eeeeeeee-eeee-eeee-eeee-000000000001',
    'passport',
    'kyc/11111111-1111-1111-1111-111111111111/APP-A001/passport.jpg',
    TRUE
);

-- Currency Account — GBP (primary)
INSERT INTO currency_accounts (
    id, client_id, account_id, currency,
    identifiers, balance, status, is_primary
) VALUES (
    'gggggggg-gggg-gggg-gggg-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000001',
    'GBP',
    '{
        "sortCode": "10-00-01",
        "accountNumber": "10000001",
        "iban": "GB29QBNK10000001"
    }'::jsonb,
    4823.56, 'active', TRUE
);

-- ============================================================
-- SECTION 4 — Transactions for Alice (20 varied)
-- ============================================================

INSERT INTO transactions (
    id, client_id, currency_account_id,
    direction, amount, category, description, payment_rail, status, created_at
) VALUES
-- Salary credit
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'credit', 3500.00, 'Other',
    'ACME CORP SALARY', 'FPS', 'completed',
    NOW() - INTERVAL '30 days'
),
-- Groceries
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 87.34, 'Groceries',
    'TESCO SUPERSTORE', 'FPS', 'completed',
    NOW() - INTERVAL '29 days'
),
-- Transport
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 42.50, 'Transport',
    'TFL OYSTER TOP UP', 'FPS', 'completed',
    NOW() - INTERVAL '28 days'
),
-- Dining
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 63.20, 'Dining',
    'DISHOOM RESTAURANT', 'FPS', 'completed',
    NOW() - INTERVAL '27 days'
),
-- Bills
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 120.00, 'Bills',
    'BRITISH GAS UTILITY', 'FPS', 'completed',
    NOW() - INTERVAL '26 days'
),
-- Entertainment
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 14.99, 'Entertainment',
    'NETFLIX SUBSCRIPTION', 'FPS', 'completed',
    NOW() - INTERVAL '25 days'
),
-- Shopping
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 219.00, 'Shopping',
    'JOHN LEWIS ONLINE', 'FPS', 'completed',
    NOW() - INTERVAL '24 days'
),
-- Groceries
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 54.78, 'Groceries',
    'SAINSBURYS LOCAL', 'FPS', 'completed',
    NOW() - INTERVAL '22 days'
),
-- Healthcare
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 35.00, 'Healthcare',
    'BOOTS PHARMACY', 'FPS', 'completed',
    NOW() - INTERVAL '21 days'
),
-- International
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 450.00, 'International',
    'AIRBNB EUR BOOKING', 'SWIFT', 'completed',
    NOW() - INTERVAL '20 days'
),
-- Salary credit month 2
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'credit', 3500.00, 'Other',
    'ACME CORP SALARY', 'FPS', 'completed',
    NOW() - INTERVAL '0 days' - INTERVAL '1 second'
),
-- Groceries
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 112.45, 'Groceries',
    'WAITROSE SUPERMARKET', 'FPS', 'completed',
    NOW() - INTERVAL '15 days'
),
-- Transport
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 28.00, 'Transport',
    'UBER TRIP', 'FPS', 'completed',
    NOW() - INTERVAL '14 days'
),
-- Dining
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 45.60, 'Dining',
    'PRET A MANGER', 'FPS', 'completed',
    NOW() - INTERVAL '13 days'
),
-- Bills
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 55.00, 'Bills',
    'SKY TV SUBSCRIPTION', 'FPS', 'completed',
    NOW() - INTERVAL '12 days'
),
-- Entertainment
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 12.99, 'Entertainment',
    'SPOTIFY PREMIUM', 'FPS', 'completed',
    NOW() - INTERVAL '11 days'
),
-- Shopping
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 89.99, 'Shopping',
    'ZARA CLOTHING', 'FPS', 'completed',
    NOW() - INTERVAL '9 days'
),
-- Incoming transfer
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'credit', 200.00, 'Other',
    'RENT CONTRIBUTION FROM FLATMATE', 'FPS', 'completed',
    NOW() - INTERVAL '7 days'
),
-- Healthcare
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 80.00, 'Healthcare',
    'BUPA DENTAL CHECKUP', 'FPS', 'completed',
    NOW() - INTERVAL '5 days'
),
-- Groceries
(
    gen_random_uuid(), '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'debit', 67.22, 'Groceries',
    'MARKS AND SPENCER FOOD', 'FPS', 'completed',
    NOW() - INTERVAL '2 days'
);

-- ============================================================
-- SECTION 5 — Saved Payee for Alice
-- ============================================================
INSERT INTO saved_payees (
    id, client_id, account_id, display_name, currency, bank_identifiers, is_deleted
) VALUES (
    'hhhhhhhh-hhhh-hhhh-hhhh-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000001',
    'James Smith',
    'GBP',
    '{"sortCode": "20-00-01", "accountNumber": "87654321"}'::jsonb,
    FALSE
);

-- ============================================================
-- SECTION 6 — AI Insights Cache for Alice
-- ============================================================
INSERT INTO ai_insights_cache (
    account_id, client_id,
    spending_breakdown, recommendations, aria_nudge, generated_at
) VALUES (
    'cccccccc-cccc-cccc-cccc-000000000001',
    '11111111-1111-1111-1111-111111111111',
    '{
        "Groceries":     {"amount": 321.79, "percentage": 29.4,  "color": "#00C48C"},
        "Shopping":      {"amount": 308.99, "percentage": 28.2,  "color": "#0B4FD8"},
        "International": {"amount": 450.00, "percentage": 41.1,  "color": "#F26522"},
        "Bills":         {"amount": 175.00, "percentage": 16.0,  "color": "#6B7280"},
        "Transport":     {"amount":  70.50, "percentage":  6.4,  "color": "#8B5CF6"},
        "Dining":        {"amount": 108.80, "percentage":  9.9,  "color": "#EC4899"},
        "Entertainment": {"amount":  27.98, "percentage":  2.6,  "color": "#F59E0B"},
        "Healthcare":    {"amount": 115.00, "percentage": 10.5,  "color": "#10B981"},
        "Other":         {"amount":   0.00, "percentage":  0.0,  "color": "#E5E7EB"}
    }'::jsonb,
    '[
        {
            "id": "rec-001",
            "title": "Reduce International Transfer Fees",
            "body": "Your EUR booking cost £450. Using your EUR currency account could save up to £18 in conversion fees on similar transactions.",
            "icon": "globe",
            "priority": "high"
        },
        {
            "id": "rec-002",
            "title": "Grocery Spend Above Budget",
            "body": "You have spent £321.79 on groceries this month — 7% above your £300 budget. Consider meal planning to stay on track.",
            "icon": "shopping-cart",
            "priority": "medium"
        },
        {
            "id": "rec-003",
            "title": "Set Up a Savings Sweep",
            "body": "You received two salary payments totalling £7,000 and spent £1,577. A standing order to a savings account could grow your wealth automatically.",
            "icon": "trending-up",
            "priority": "low"
        }
    ]'::jsonb,
    'Your grocery spend is up 7% — meal planning this week could save you £22.',
    NOW() - INTERVAL '1 hour'
);

-- ============================================================
-- SECTION 7 — Budgets for Alice
-- ============================================================
INSERT INTO budgets (id, client_id, account_id, category, limit_amount, period)
VALUES
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'cccccccc-cccc-cccc-cccc-000000000001', 'Groceries',     300.00, 'monthly'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'cccccccc-cccc-cccc-cccc-000000000001', 'Dining',        150.00, 'monthly'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'cccccccc-cccc-cccc-cccc-000000000001', 'Entertainment', 50.00,  'monthly'),
    (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'cccccccc-cccc-cccc-cccc-000000000001', 'Shopping',      250.00, 'monthly');

-- ============================================================
-- SECTION 8 — Business Account (Bob's Company) — KYC APPROVED
-- ============================================================

-- Owner identity
INSERT INTO identities (
    id, client_id, email, password_hash,
    first_name, last_name, date_of_birth, phone_number,
    is_email_verified, is_phone_verified, two_factor_enabled
) VALUES (
    'bbbbbbbb-bbbb-bbbb-bbbb-000000000002',
    '11111111-1111-1111-1111-111111111111',
    'bob@example.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'Bob', 'Williams',
    '1985-03-22', '+447700900002',
    TRUE, TRUE, FALSE
);

-- Finance team member identity
INSERT INTO identities (
    id, client_id, email, password_hash,
    first_name, last_name, date_of_birth, phone_number,
    is_email_verified, is_phone_verified, two_factor_enabled
) VALUES (
    'bbbbbbbb-bbbb-bbbb-bbbb-000000000005',
    '11111111-1111-1111-1111-111111111111',
    'finance@example.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'Fiona', 'Finance',
    '1992-11-05', '+447700900005',
    TRUE, TRUE, FALSE
);

-- Admin team member identity
INSERT INTO identities (
    id, client_id, email, password_hash,
    first_name, last_name, date_of_birth, phone_number,
    is_email_verified, is_phone_verified, two_factor_enabled
) VALUES (
    'bbbbbbbb-bbbb-bbbb-bbbb-000000000006',
    '11111111-1111-1111-1111-111111111111',
    'admin_member@example.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'Adam', 'Admin',
    '1988-07-14', '+447700900006',
    TRUE, TRUE, FALSE
);

-- Business Account
INSERT INTO accounts (
    id, client_id, account_number, account_type,
    country_of_residence, native_currency, status, customer_id
) VALUES (
    'cccccccc-cccc-cccc-cccc-000000000002',
    '11111111-1111-1111-1111-111111111111',
    'GB29QBNK10000002',
    'business',
    'United Kingdom', 'GBP', 'active',
    'QBNK-100002'
);

-- Memberships: owner, admin, finance
INSERT INTO account_memberships (
    id, client_id, identity_id, account_id, role, status, joined_at
) VALUES
(
    'dddddddd-dddd-dddd-dddd-000000000002',
    '11111111-1111-1111-1111-111111111111',
    'bbbbbbbb-bbbb-bbbb-bbbb-000000000002',
    'cccccccc-cccc-cccc-cccc-000000000002',
    'owner', 'active', NOW() - INTERVAL '90 days'
),
(
    'dddddddd-dddd-dddd-dddd-000000000005',
    '11111111-1111-1111-1111-111111111111',
    'bbbbbbbb-bbbb-bbbb-bbbb-000000000006',
    'cccccccc-cccc-cccc-cccc-000000000002',
    'admin', 'active', NOW() - INTERVAL '85 days'
),
(
    'dddddddd-dddd-dddd-dddd-000000000006',
    '11111111-1111-1111-1111-111111111111',
    'bbbbbbbb-bbbb-bbbb-bbbb-000000000005',
    'cccccccc-cccc-cccc-cccc-000000000002',
    'finance', 'active', NOW() - INTERVAL '80 days'
);

-- KYC Application (approved)
INSERT INTO kyc_applications (
    id, client_id, account_id, reviewed_by,
    reference, status, risk_score,
    admin_note, is_pep, income_source, is_sanctioned,
    submitted_at, decided_at
) VALUES (
    'eeeeeeee-eeee-eeee-eeee-000000000002',
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000002',
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000002',
    'APP-B001',
    'approved', 35,
    'Business KYC verified. Director confirmed.',
    FALSE, 'Business Revenue', FALSE,
    NOW() - INTERVAL '89 days',
    NOW() - INTERVAL '87 days'
);

-- Currency Accounts: GBP (primary) + EUR
INSERT INTO currency_accounts (
    id, client_id, account_id, currency,
    identifiers, balance, status, is_primary
) VALUES
(
    'gggggggg-gggg-gggg-gggg-000000000002',
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000002',
    'GBP',
    '{"sortCode": "10-00-02", "accountNumber": "10000002", "iban": "GB29QBNK10000002"}'::jsonb,
    28450.00, 'active', TRUE
),
(
    'gggggggg-gggg-gggg-gggg-000000000003',
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000002',
    'EUR',
    '{"iban": "DE89370400440532013000", "bic": "DEUTDEDB"}'::jsonb,
    12300.00, 'active', FALSE
);

-- ============================================================
-- SECTION 9 — KYC Under Review (Charlie)
-- ============================================================
INSERT INTO identities (
    id, client_id, email, password_hash,
    first_name, last_name, date_of_birth, phone_number,
    is_email_verified, is_phone_verified
) VALUES (
    'bbbbbbbb-bbbb-bbbb-bbbb-000000000003',
    '11111111-1111-1111-1111-111111111111',
    'charlie@example.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'Charlie', 'Brown',
    '1995-09-10', '+447700900003',
    TRUE, FALSE
);

INSERT INTO accounts (
    id, client_id, account_number, account_type,
    country_of_residence, native_currency, status, customer_id
) VALUES (
    'cccccccc-cccc-cccc-cccc-000000000003',
    '11111111-1111-1111-1111-111111111111',
    'GB29QBNK10000003',
    'individual',
    'United Kingdom', 'GBP', 'pending_kyc',
    'QBNK-100003'
);

INSERT INTO account_memberships (
    id, client_id, identity_id, account_id, role, status, joined_at
) VALUES (
    'dddddddd-dddd-dddd-dddd-000000000003',
    '11111111-1111-1111-1111-111111111111',
    'bbbbbbbb-bbbb-bbbb-bbbb-000000000003',
    'cccccccc-cccc-cccc-cccc-000000000003',
    'owner', 'active', NOW() - INTERVAL '5 days'
);

INSERT INTO kyc_applications (
    id, client_id, account_id,
    reference, status, risk_score,
    is_pep, is_sanctioned, submitted_at
) VALUES (
    'eeeeeeee-eeee-eeee-eeee-000000000003',
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000003',
    'APP-C001',
    'under_review', 55,
    FALSE, FALSE,
    NOW() - INTERVAL '4 days'
);

-- ============================================================
-- SECTION 10 — KYC Action Required (Diana)
-- ============================================================
INSERT INTO identities (
    id, client_id, email, password_hash,
    first_name, last_name, date_of_birth, phone_number,
    is_email_verified, is_phone_verified
) VALUES (
    'bbbbbbbb-bbbb-bbbb-bbbb-000000000004',
    '11111111-1111-1111-1111-111111111111',
    'diana@example.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'Diana', 'Prince',
    '1993-12-01', '+447700900004',
    TRUE, TRUE
);

INSERT INTO accounts (
    id, client_id, account_number, account_type,
    country_of_residence, native_currency, status, customer_id
) VALUES (
    'cccccccc-cccc-cccc-cccc-000000000004',
    '11111111-1111-1111-1111-111111111111',
    'GB29QBNK10000004',
    'individual',
    'United Kingdom', 'GBP', 'pending_kyc',
    'QBNK-100004'
);

INSERT INTO account_memberships (
    id, client_id, identity_id, account_id, role, status, joined_at
) VALUES (
    'dddddddd-dddd-dddd-dddd-000000000004',
    '11111111-1111-1111-1111-111111111111',
    'bbbbbbbb-bbbb-bbbb-bbbb-000000000004',
    'cccccccc-cccc-cccc-cccc-000000000004',
    'owner', 'active', NOW() - INTERVAL '8 days'
);

INSERT INTO kyc_applications (
    id, client_id, account_id, reviewed_by,
    reference, status, risk_score,
    admin_note, is_pep, is_sanctioned, submitted_at
) VALUES (
    'eeeeeeee-eeee-eeee-eeee-000000000004',
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000004',
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000002',
    'APP-D001',
    'action_required', 68,
    'Passport image is blurred. Please resubmit a clear photograph of the photo page.',
    FALSE, FALSE,
    NOW() - INTERVAL '7 days'
);

-- ============================================================
-- SECTION 11 — AML Alerts (5, mixed severity)
-- ============================================================
INSERT INTO aml_alerts (
    id, client_id, account_id, transaction_id,
    rule_triggered, severity, status, assigned_to, created_at
) VALUES
-- 1 critical — unassigned
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000001',
    NULL,
    'VELOCITY_5_IN_1HR',
    'critical', 'open',
    NULL,
    NOW() - INTERVAL '2 hours'
),
-- 2 high — assigned to risk officer
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000002',
    NULL,
    'LARGE_OUTBOUND_GT_10K',
    'high', 'under_review',
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000003',
    NOW() - INTERVAL '6 hours'
),
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000002',
    NULL,
    'STRUCTURING_PATTERN',
    'high', 'open',
    NULL,
    NOW() - INTERVAL '1 day'
),
-- 1 medium
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000003',
    NULL,
    'UNUSUAL_COUNTRY_TRANSFER',
    'medium', 'open',
    NULL,
    NOW() - INTERVAL '2 days'
),
-- 1 low
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000001',
    NULL,
    'ROUND_AMOUNT_PATTERN',
    'low', 'open',
    NULL,
    NOW() - INTERVAL '3 days'
);

-- ============================================================
-- SECTION 12 — Fraud Cases (3)
-- ============================================================
INSERT INTO fraud_cases (
    id, client_id, account_id, reference,
    case_type, status, assigned_to, opened_at
) VALUES
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000001',
    'FRD-001',
    'Disputed Transaction — Unauthorised card use',
    'open', NULL,
    NOW() - INTERVAL '3 days'
),
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000002',
    'FRD-002',
    'APP Fraud — Business email compromise',
    'investigating',
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000003',
    NOW() - INTERVAL '5 days'
),
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000001',
    'FRD-003',
    'Identity Fraud — Account takeover attempt',
    'escalated',
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000003',
    NOW() - INTERVAL '10 days'
);

-- ============================================================
-- SECTION 13 — Account Requests (2 pending)
-- ============================================================
INSERT INTO account_requests (
    id, client_id, account_id, requested_currency,
    reason, status
) VALUES
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000001',
    'EUR',
    'I frequently travel to Europe for work and want to avoid conversion fees.',
    'pending'
),
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000002',
    'USD',
    'Our business invoices US-based clients in USD and we want to hold USD balances.',
    'pending'
);

-- ============================================================
-- SECTION 14 — SAR (1 draft)
-- ============================================================
INSERT INTO sars (
    id, client_id, account_id, reference,
    activity_type, narrative, status, filed_by
) VALUES (
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000002',
    'SAR-2024-001',
    'Structuring / Layering',
    'Account holder has made 12 transactions just below the £10,000 reporting threshold over 30 days. Pattern is consistent with structuring. Multiple beneficiary accounts across different banks observed. Recommend filing with NCA.',
    'draft',
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000003'
);

-- ============================================================
-- SECTION 15 — PEP / Sanctions Hit
-- ============================================================
INSERT INTO pep_sanctions_hits (
    id, client_id, account_id, application_id,
    hit_type, detail, confidence, status
) VALUES (
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000002',
    'eeeeeeee-eeee-eeee-eeee-000000000002',
    'adverse_media',
    'Name match found in UK adverse media database. Article from 2019 references a company directorship dispute. Confidence is moderate — manual review recommended.',
    72.50,
    'reviewing'
);

-- ============================================================
-- SECTION 16 — Card for Alice
-- ============================================================
INSERT INTO cards (
    id, client_id, account_id, currency_account_id,
    pan_token, last_four, network, card_type, status, limits
) VALUES (
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000001',
    'gggggggg-gggg-gggg-gggg-000000000001',
    'ptk_' || replace(gen_random_uuid()::text, '-', ''),
    '4242',
    'visa', 'virtual', 'active',
    '{"daily_spend": 2000.00, "single_transaction": 500.00, "atm_withdrawal": 300.00}'::jsonb
);

-- ============================================================
-- SECTION 17 — Statement for Alice (GBP — last month)
-- ============================================================
INSERT INTO statements (
    id, client_id, currency_account_id,
    period, opening_balance, closing_balance,
    transaction_count, status
) VALUES (
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'gggggggg-gggg-gggg-gggg-000000000001',
    TO_CHAR(NOW() - INTERVAL '1 month', 'YYYY-MM'),
    2100.00, 4823.56,
    20, 'closed'
);

-- ============================================================
-- SECTION 18 — Notifications for Alice
-- ============================================================
INSERT INTO notifications (
    id, client_id, account_id, identity_id,
    type, title, is_read, created_at
) VALUES
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000001',
    'bbbbbbbb-bbbb-bbbb-bbbb-000000000001',
    'PAYMENT_RECEIVED',
    'You received £3,500.00 from ACME CORP',
    FALSE,
    NOW() - INTERVAL '30 minutes'
),
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000001',
    'bbbbbbbb-bbbb-bbbb-bbbb-000000000001',
    'BUDGET_ALERT',
    'Grocery budget is at 107% — £21.79 over limit',
    FALSE,
    NOW() - INTERVAL '2 hours'
),
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'cccccccc-cccc-cccc-cccc-000000000001',
    'bbbbbbbb-bbbb-bbbb-bbbb-000000000001',
    'KYC_APPROVED',
    'Your identity verification was approved',
    TRUE,
    NOW() - INTERVAL '58 days'
);

-- ============================================================
-- SECTION 19 — Audit Log entries
-- ============================================================
INSERT INTO audit_logs (
    id, client_id, admin_id, action_type,
    target_type, target_id, detail, ip_address
) VALUES
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000002',
    'KYC_APPROVED',
    'kyc_application',
    'eeeeeeee-eeee-eeee-eeee-000000000001',
    '{"reason": "Standard verification passed", "riskScore": 22}'::jsonb,
    '192.168.1.10'
),
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000002',
    'KYC_APPROVED',
    'kyc_application',
    'eeeeeeee-eeee-eeee-eeee-000000000002',
    '{"reason": "Business KYC verified", "riskScore": 35}'::jsonb,
    '192.168.1.10'
),
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000002',
    'KYC_ACTION_REQUIRED',
    'kyc_application',
    'eeeeeeee-eeee-eeee-eeee-000000000004',
    '{"reason": "Passport image blurred"}'::jsonb,
    '192.168.1.10'
),
(
    gen_random_uuid(),
    '11111111-1111-1111-1111-111111111111',
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000001',
    'ADMIN_USER_CREATED',
    'admin_user',
    'aaaaaaaa-aaaa-aaaa-aaaa-000000000002',
    '{"email": "compliance@demobank.com", "role": "compliance"}'::jsonb,
    '10.0.0.1'
);

-- ============================================================
-- End of V2__seed_data.sql
-- ============================================================
