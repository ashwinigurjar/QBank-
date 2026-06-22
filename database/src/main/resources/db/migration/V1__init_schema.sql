-- ============================================================
-- V1__init_schema.sql
-- QBank — Full Schema Initialisation
-- PostgreSQL 16 | Flyway 10
-- All 33 tables, PKs, FKs, CHECK constraints, UNIQUE constraints,
-- and indexes defined in Architecture Document v2.1 Section 6.
-- ============================================================

-- --------------------------------------------------------
-- Extensions
-- --------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";   -- gen_random_uuid() fallback

-- ============================================================
-- TABLE: client_banks
-- ============================================================
CREATE TABLE client_banks (
    id                   UUID         NOT NULL DEFAULT gen_random_uuid(),
    legal_name           VARCHAR(255) NOT NULL,
    display_name         VARCHAR(255) NOT NULL,
    jurisdiction         VARCHAR(100) NOT NULL,
    base_currency        VARCHAR(3)   NOT NULL,
    supported_currencies TEXT[]       NOT NULL,
    enabled_rails        TEXT[]       NOT NULL,
    branding             JSONB        NOT NULL,
    status               VARCHAR(20)  NOT NULL,

    CONSTRAINT pk_client_banks          PRIMARY KEY (id),
    CONSTRAINT chk_client_banks_status  CHECK (status IN ('active', 'suspended'))
);

-- ============================================================
-- TABLE: identities
-- ============================================================
CREATE TABLE identities (
    id                  UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id           UUID         NOT NULL,
    email               VARCHAR(255) NOT NULL,
    password_hash       VARCHAR(255) NOT NULL,
    first_name          VARCHAR(100) NOT NULL,
    last_name           VARCHAR(100) NOT NULL,
    date_of_birth       DATE         NOT NULL,
    phone_number        VARCHAR(30)  NOT NULL,
    is_email_verified   BOOLEAN      NOT NULL DEFAULT FALSE,
    is_phone_verified   BOOLEAN      NOT NULL DEFAULT FALSE,
    two_factor_enabled  BOOLEAN      NOT NULL DEFAULT FALSE,
    totp_secret         VARCHAR(255),
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_identities              PRIMARY KEY (id),
    CONSTRAINT fk_identities_client       FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT uq_identities_client_email UNIQUE (client_id, email)
);

CREATE INDEX IF NOT EXISTS idx_identities_client_email
    ON identities (client_id, email);

-- ============================================================
-- TABLE: accounts
-- ============================================================
CREATE TABLE accounts (
    id                   UUID        NOT NULL DEFAULT gen_random_uuid(),
    client_id            UUID        NOT NULL,
    account_number       VARCHAR(20) NOT NULL,
    account_type         VARCHAR(20) NOT NULL,
    country_of_residence VARCHAR(100) NOT NULL,
    native_currency      VARCHAR(3)  NOT NULL,
    status               VARCHAR(30) NOT NULL,
    customer_id          VARCHAR(20) NOT NULL,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_accounts                     PRIMARY KEY (id),
    CONSTRAINT fk_accounts_client              FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT uq_accounts_client_number       UNIQUE (client_id, account_number),
    CONSTRAINT uq_accounts_client_customer_id  UNIQUE (client_id, customer_id),
    CONSTRAINT chk_accounts_type   CHECK (account_type IN ('individual', 'business')),
    CONSTRAINT chk_accounts_status CHECK (status IN ('pending_kyc', 'active', 'frozen', 'closed'))
);

CREATE INDEX IF NOT EXISTS idx_accounts_client_status
    ON accounts (client_id, status);

-- ============================================================
-- TABLE: admin_users
-- (declared early — referenced by kyc_applications, fraud_cases, etc.)
-- ============================================================
CREATE TABLE admin_users (
    id              UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id       UUID         NOT NULL,
    email           VARCHAR(255) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(255) NOT NULL,
    role            VARCHAR(20)  NOT NULL,
    level           SMALLINT     NOT NULL,
    title           VARCHAR(100),
    totp_secret     VARCHAR(255),
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    last_login_ip   VARCHAR(50),
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_admin_users              PRIMARY KEY (id),
    CONSTRAINT fk_admin_users_client       FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT uq_admin_users_client_email UNIQUE (client_id, email),
    CONSTRAINT chk_admin_users_role  CHECK (role IN ('compliance', 'risk', 'operations', 'superadmin')),
    CONSTRAINT chk_admin_users_level CHECK (level BETWEEN 1 AND 4)
);

CREATE INDEX IF NOT EXISTS idx_admin_users_client
    ON admin_users (client_id);

-- ============================================================
-- TABLE: account_memberships
-- ============================================================
CREATE TABLE account_memberships (
    id           UUID        NOT NULL DEFAULT gen_random_uuid(),
    client_id    UUID        NOT NULL,
    identity_id  UUID        NOT NULL,
    account_id   UUID        NOT NULL,
    role         VARCHAR(20) NOT NULL,
    status       VARCHAR(30) NOT NULL,
    invited_by   UUID,
    invited_at   TIMESTAMPTZ,
    joined_at    TIMESTAMPTZ,

    CONSTRAINT pk_account_memberships         PRIMARY KEY (id),
    CONSTRAINT fk_memberships_client          FOREIGN KEY (client_id)   REFERENCES client_banks (id),
    CONSTRAINT fk_memberships_identity        FOREIGN KEY (identity_id) REFERENCES identities (id),
    CONSTRAINT fk_memberships_account         FOREIGN KEY (account_id)  REFERENCES accounts (id),
    CONSTRAINT fk_memberships_invited_by      FOREIGN KEY (invited_by)  REFERENCES identities (id),
    CONSTRAINT chk_memberships_role   CHECK (role   IN ('owner', 'admin', 'finance', 'viewer')),
    CONSTRAINT chk_memberships_status CHECK (status IN ('active', 'pending_invite', 'pending_approval'))
);

CREATE INDEX IF NOT EXISTS idx_membership_identity
    ON account_memberships (client_id, identity_id);

CREATE INDEX IF NOT EXISTS idx_membership_account
    ON account_memberships (client_id, account_id);

-- ============================================================
-- TABLE: invitation_tokens
-- ============================================================
CREATE TABLE invitation_tokens (
    id          UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id   UUID         NOT NULL,
    account_id  UUID         NOT NULL,
    email       VARCHAR(255) NOT NULL,
    role        VARCHAR(20)  NOT NULL,
    token_hash  VARCHAR(255) NOT NULL,
    invited_by  UUID         NOT NULL,
    expires_at  TIMESTAMPTZ  NOT NULL,
    used_at     TIMESTAMPTZ,

    CONSTRAINT pk_invitation_tokens            PRIMARY KEY (id),
    CONSTRAINT fk_invitation_tokens_client     FOREIGN KEY (client_id)  REFERENCES client_banks (id),
    CONSTRAINT fk_invitation_tokens_account    FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_invitation_tokens_invited_by FOREIGN KEY (invited_by) REFERENCES identities (id),
    CONSTRAINT uq_invitation_tokens_hash       UNIQUE (token_hash)
);

CREATE INDEX IF NOT EXISTS idx_invitation_tokens_client
    ON invitation_tokens (client_id);

-- ============================================================
-- TABLE: refresh_tokens
-- ============================================================
CREATE TABLE refresh_tokens (
    id           UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id    UUID         NOT NULL,
    identity_id  UUID         NOT NULL,
    token_hash   VARCHAR(255) NOT NULL,
    device_info  JSONB,
    expires_at   TIMESTAMPTZ  NOT NULL,
    revoked_at   TIMESTAMPTZ,

    CONSTRAINT pk_refresh_tokens            PRIMARY KEY (id),
    CONSTRAINT fk_refresh_tokens_client     FOREIGN KEY (client_id)   REFERENCES client_banks (id),
    CONSTRAINT fk_refresh_tokens_identity   FOREIGN KEY (identity_id) REFERENCES identities (id),
    CONSTRAINT uq_refresh_tokens_hash       UNIQUE (token_hash)
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_identity
    ON refresh_tokens (client_id, identity_id);

-- ============================================================
-- TABLE: password_reset_tokens
-- ============================================================
CREATE TABLE password_reset_tokens (
    id           UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id    UUID         NOT NULL,
    identity_id  UUID         NOT NULL,
    token_hash   VARCHAR(255) NOT NULL,
    expires_at   TIMESTAMPTZ  NOT NULL,
    used_at      TIMESTAMPTZ,

    CONSTRAINT pk_password_reset_tokens          PRIMARY KEY (id),
    CONSTRAINT fk_password_reset_client          FOREIGN KEY (client_id)   REFERENCES client_banks (id),
    CONSTRAINT fk_password_reset_identity        FOREIGN KEY (identity_id) REFERENCES identities (id),
    CONSTRAINT uq_password_reset_tokens_hash     UNIQUE (token_hash)
);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_identity
    ON password_reset_tokens (client_id, identity_id);

-- ============================================================
-- TABLE: kyc_applications
-- ============================================================
CREATE TABLE kyc_applications (
    id           UUID        NOT NULL DEFAULT gen_random_uuid(),
    client_id    UUID        NOT NULL,
    account_id   UUID        NOT NULL,
    reviewed_by  UUID,
    reference    VARCHAR(20) NOT NULL,
    status       VARCHAR(30) NOT NULL DEFAULT 'pending',
    risk_score   SMALLINT,
    admin_note   TEXT,
    is_pep       BOOLEAN     NOT NULL DEFAULT FALSE,
    income_source VARCHAR(100),
    is_sanctioned BOOLEAN    NOT NULL DEFAULT FALSE,
    submitted_at TIMESTAMPTZ NOT NULL,
    decided_at   TIMESTAMPTZ,

    CONSTRAINT pk_kyc_applications              PRIMARY KEY (id),
    CONSTRAINT fk_kyc_applications_client       FOREIGN KEY (client_id)   REFERENCES client_banks (id),
    CONSTRAINT fk_kyc_applications_account      FOREIGN KEY (account_id)  REFERENCES accounts (id),
    CONSTRAINT fk_kyc_applications_reviewed_by  FOREIGN KEY (reviewed_by) REFERENCES admin_users (id),
    CONSTRAINT uq_kyc_app_client_reference      UNIQUE (client_id, reference),
    CONSTRAINT chk_kyc_app_status CHECK (status IN (
        'pending', 'under_review', 'action_required',
        'flagged', 'resubmitted', 'approved', 'rejected'
    )),
    CONSTRAINT chk_kyc_app_risk_score CHECK (risk_score IS NULL OR risk_score BETWEEN 0 AND 100)
);

CREATE INDEX IF NOT EXISTS idx_kyc_app_client_status
    ON kyc_applications (client_id, status);

CREATE INDEX IF NOT EXISTS idx_kyc_app_account
    ON kyc_applications (account_id);

-- ============================================================
-- TABLE: kyc_documents
-- ============================================================
CREATE TABLE kyc_documents (
    id                   UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id            UUID         NOT NULL,
    application_id       UUID         NOT NULL,
    document_type        VARCHAR(40)  NOT NULL,
    file_ref             VARCHAR(500) NOT NULL,
    ai_parsed_data       JSONB,
    selfie_match_passed  BOOLEAN,
    uploaded_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_kyc_documents              PRIMARY KEY (id),
    CONSTRAINT fk_kyc_documents_client       FOREIGN KEY (client_id)      REFERENCES client_banks (id),
    CONSTRAINT fk_kyc_documents_application  FOREIGN KEY (application_id) REFERENCES kyc_applications (id)
);

CREATE INDEX IF NOT EXISTS idx_kyc_documents_application
    ON kyc_documents (application_id);

-- ============================================================
-- TABLE: currency_accounts
-- ============================================================
CREATE TABLE currency_accounts (
    id          UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id   UUID          NOT NULL,
    account_id  UUID          NOT NULL,
    currency    VARCHAR(3)    NOT NULL,
    identifiers JSONB         NOT NULL,
    balance     NUMERIC(18,4) NOT NULL DEFAULT 0,
    status      VARCHAR(30)   NOT NULL DEFAULT 'pending_activation',
    is_primary  BOOLEAN       NOT NULL DEFAULT FALSE,

    CONSTRAINT pk_currency_accounts              PRIMARY KEY (id),
    CONSTRAINT fk_currency_accounts_client       FOREIGN KEY (client_id)  REFERENCES client_banks (id),
    CONSTRAINT fk_currency_accounts_account      FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT uq_currency_accounts_account_curr UNIQUE (account_id, currency),
    CONSTRAINT chk_currency_accounts_currency CHECK (currency IN ('GBP', 'EUR', 'USD')),
    CONSTRAINT chk_currency_accounts_status   CHECK (status IN (
        'pending_activation', 'active', 'frozen', 'closed'
    ))
);

CREATE INDEX IF NOT EXISTS idx_currency_accounts_account
    ON currency_accounts (client_id, account_id);

-- ============================================================
-- TABLE: account_requests
-- ============================================================
CREATE TABLE account_requests (
    id                  UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id           UUID         NOT NULL,
    account_id          UUID         NOT NULL,
    reviewed_by         UUID,
    requested_currency  VARCHAR(3)   NOT NULL,
    reason              TEXT         NOT NULL,
    status              VARCHAR(20)  NOT NULL DEFAULT 'pending',
    requested_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    resolved_at         TIMESTAMPTZ,

    CONSTRAINT pk_account_requests              PRIMARY KEY (id),
    CONSTRAINT fk_account_requests_client       FOREIGN KEY (client_id)   REFERENCES client_banks (id),
    CONSTRAINT fk_account_requests_account      FOREIGN KEY (account_id)  REFERENCES accounts (id),
    CONSTRAINT fk_account_requests_reviewed_by  FOREIGN KEY (reviewed_by) REFERENCES admin_users (id),
    CONSTRAINT chk_account_requests_status CHECK (status IN ('pending', 'approved', 'rejected'))
);

CREATE INDEX IF NOT EXISTS idx_account_requests_client_status
    ON account_requests (client_id, status);

-- ============================================================
-- TABLE: transactions  (append-only)
-- ============================================================
CREATE TABLE transactions (
    id                  UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id           UUID          NOT NULL,
    currency_account_id UUID          NOT NULL,
    direction           VARCHAR(10)   NOT NULL,
    amount              NUMERIC(18,4) NOT NULL,
    category            VARCHAR(50),
    description         TEXT,
    payment_rail        VARCHAR(20),
    status              VARCHAR(30)   NOT NULL,
    created_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_transactions                    PRIMARY KEY (id),
    CONSTRAINT fk_transactions_client             FOREIGN KEY (client_id)           REFERENCES client_banks (id),
    CONSTRAINT fk_transactions_currency_account   FOREIGN KEY (currency_account_id) REFERENCES currency_accounts (id),
    CONSTRAINT chk_transactions_direction CHECK (direction IN ('credit', 'debit'))
);

CREATE INDEX IF NOT EXISTS idx_tx_currency_account_created
    ON transactions (currency_account_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_tx_client_created
    ON transactions (client_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_tx_category
    ON transactions (client_id, category);

-- ============================================================
-- TABLE: saved_payees
-- ============================================================
CREATE TABLE saved_payees (
    id               UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id        UUID         NOT NULL,
    account_id       UUID         NOT NULL,
    display_name     VARCHAR(255) NOT NULL,
    currency         VARCHAR(3)   NOT NULL,
    bank_identifiers JSONB        NOT NULL,
    is_deleted       BOOLEAN      NOT NULL DEFAULT FALSE,

    CONSTRAINT pk_saved_payees         PRIMARY KEY (id),
    CONSTRAINT fk_saved_payees_client  FOREIGN KEY (client_id)  REFERENCES client_banks (id),
    CONSTRAINT fk_saved_payees_account FOREIGN KEY (account_id) REFERENCES accounts (id)
);

CREATE INDEX IF NOT EXISTS idx_saved_payees_account
    ON saved_payees (client_id, account_id);

-- ============================================================
-- TABLE: payments
-- ============================================================
CREATE TABLE payments (
    id                      UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id               UUID          NOT NULL,
    account_id              UUID          NOT NULL,
    from_currency_account_id UUID         NOT NULL,
    saved_payee_id          UUID,
    amount                  NUMERIC(18,4) NOT NULL,
    recipient_currency      VARCHAR(3)    NOT NULL,
    payment_rail            VARCHAR(20)   NOT NULL,
    reference               VARCHAR(255),
    status                  VARCHAR(20)   NOT NULL DEFAULT 'intent',
    initiated_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_payments                         PRIMARY KEY (id),
    CONSTRAINT fk_payments_client                  FOREIGN KEY (client_id)               REFERENCES client_banks (id),
    CONSTRAINT fk_payments_account                 FOREIGN KEY (account_id)              REFERENCES accounts (id),
    CONSTRAINT fk_payments_from_currency_account   FOREIGN KEY (from_currency_account_id) REFERENCES currency_accounts (id),
    CONSTRAINT fk_payments_saved_payee             FOREIGN KEY (saved_payee_id)          REFERENCES saved_payees (id),
    CONSTRAINT chk_payments_status CHECK (status IN (
        'intent', 'confirmed', 'processing', 'completed', 'failed'
    ))
);

CREATE INDEX IF NOT EXISTS idx_payments_account
    ON payments (client_id, account_id);

-- ============================================================
-- TABLE: standing_orders
-- ============================================================
CREATE TABLE standing_orders (
    id                  UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id           UUID          NOT NULL,
    account_id          UUID          NOT NULL,
    currency_account_id UUID          NOT NULL,
    saved_payee_id      UUID          NOT NULL,
    amount              NUMERIC(18,4) NOT NULL,
    frequency           VARCHAR(10)   NOT NULL,
    next_execution_at   TIMESTAMPTZ   NOT NULL,
    status              VARCHAR(20)   NOT NULL DEFAULT 'active',

    CONSTRAINT pk_standing_orders                       PRIMARY KEY (id),
    CONSTRAINT fk_standing_orders_client                FOREIGN KEY (client_id)           REFERENCES client_banks (id),
    CONSTRAINT fk_standing_orders_account               FOREIGN KEY (account_id)          REFERENCES accounts (id),
    CONSTRAINT fk_standing_orders_currency_account      FOREIGN KEY (currency_account_id) REFERENCES currency_accounts (id),
    CONSTRAINT fk_standing_orders_saved_payee           FOREIGN KEY (saved_payee_id)      REFERENCES saved_payees (id),
    CONSTRAINT chk_standing_orders_frequency CHECK (frequency IN ('weekly', 'monthly')),
    CONSTRAINT chk_standing_orders_status    CHECK (status IN ('active', 'paused', 'cancelled'))
);

CREATE INDEX IF NOT EXISTS idx_standing_orders_account
    ON standing_orders (client_id, account_id);

CREATE INDEX IF NOT EXISTS idx_standing_orders_next_exec
    ON standing_orders (next_execution_at, status);

-- ============================================================
-- TABLE: payment_links
-- ============================================================
CREATE TABLE payment_links (
    id          UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id   UUID          NOT NULL,
    account_id  UUID          NOT NULL,
    token       VARCHAR(100)  NOT NULL,
    amount      NUMERIC(18,4) NOT NULL,
    currency    VARCHAR(3)    NOT NULL,
    expires_at  TIMESTAMPTZ   NOT NULL,
    status      VARCHAR(20)   NOT NULL DEFAULT 'active',

    CONSTRAINT pk_payment_links         PRIMARY KEY (id),
    CONSTRAINT fk_payment_links_client  FOREIGN KEY (client_id)  REFERENCES client_banks (id),
    CONSTRAINT fk_payment_links_account FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT uq_payment_links_token   UNIQUE (token),
    CONSTRAINT chk_payment_links_status CHECK (status IN ('active', 'paid', 'expired', 'cancelled'))
);

CREATE INDEX IF NOT EXISTS idx_payment_links_account
    ON payment_links (client_id, account_id);

-- ============================================================
-- TABLE: fx_transactions
-- ============================================================
CREATE TABLE fx_transactions (
    id                      UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id               UUID          NOT NULL,
    account_id              UUID          NOT NULL,
    from_currency_account_id UUID         NOT NULL,
    to_currency_account_id   UUID         NOT NULL,
    rate                    NUMERIC(12,6) NOT NULL,
    from_amount             NUMERIC(18,4) NOT NULL,
    to_amount               NUMERIC(18,4) NOT NULL,
    executed_at             TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_fx_transactions                          PRIMARY KEY (id),
    CONSTRAINT fk_fx_transactions_client                   FOREIGN KEY (client_id)               REFERENCES client_banks (id),
    CONSTRAINT fk_fx_transactions_account                  FOREIGN KEY (account_id)              REFERENCES accounts (id),
    CONSTRAINT fk_fx_transactions_from_currency_account    FOREIGN KEY (from_currency_account_id) REFERENCES currency_accounts (id),
    CONSTRAINT fk_fx_transactions_to_currency_account      FOREIGN KEY (to_currency_account_id)   REFERENCES currency_accounts (id)
);

CREATE INDEX IF NOT EXISTS idx_fx_transactions_account
    ON fx_transactions (client_id, account_id);

-- ============================================================
-- TABLE: cards
-- ============================================================
CREATE TABLE cards (
    id                  UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id           UUID         NOT NULL,
    account_id          UUID         NOT NULL,
    currency_account_id UUID         NOT NULL,
    pan_token           VARCHAR(255) NOT NULL,
    last_four           VARCHAR(4)   NOT NULL,
    network             VARCHAR(20)  NOT NULL,
    card_type           VARCHAR(20)  NOT NULL,
    status              VARCHAR(20)  NOT NULL DEFAULT 'active',
    limits              JSONB        NOT NULL,

    CONSTRAINT pk_cards                       PRIMARY KEY (id),
    CONSTRAINT fk_cards_client                FOREIGN KEY (client_id)           REFERENCES client_banks (id),
    CONSTRAINT fk_cards_account               FOREIGN KEY (account_id)          REFERENCES accounts (id),
    CONSTRAINT fk_cards_currency_account      FOREIGN KEY (currency_account_id) REFERENCES currency_accounts (id),
    CONSTRAINT chk_cards_network    CHECK (network    IN ('visa', 'mastercard')),
    CONSTRAINT chk_cards_card_type  CHECK (card_type  IN ('virtual', 'physical')),
    CONSTRAINT chk_cards_status     CHECK (status     IN ('active', 'frozen', 'cancelled'))
);

CREATE INDEX IF NOT EXISTS idx_cards_account
    ON cards (client_id, account_id);

-- ============================================================
-- TABLE: statements
-- ============================================================
CREATE TABLE statements (
    id                  UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id           UUID          NOT NULL,
    currency_account_id UUID          NOT NULL,
    period              VARCHAR(7)    NOT NULL,
    opening_balance     NUMERIC(18,4) NOT NULL,
    closing_balance     NUMERIC(18,4) NOT NULL,
    transaction_count   INT           NOT NULL,
    status              VARCHAR(20)   NOT NULL,
    pdf_ref             VARCHAR(500),

    CONSTRAINT pk_statements                       PRIMARY KEY (id),
    CONSTRAINT fk_statements_client                FOREIGN KEY (client_id)           REFERENCES client_banks (id),
    CONSTRAINT fk_statements_currency_account      FOREIGN KEY (currency_account_id) REFERENCES currency_accounts (id),
    CONSTRAINT uq_statements_account_period        UNIQUE (currency_account_id, period),
    CONSTRAINT chk_statements_status CHECK (status IN ('current', 'closed'))
);

CREATE INDEX IF NOT EXISTS idx_statements_currency_account
    ON statements (client_id, currency_account_id);

-- ============================================================
-- TABLE: statement_requests
-- ============================================================
CREATE TABLE statement_requests (
    id                  UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id           UUID         NOT NULL,
    currency_account_id UUID         NOT NULL,
    period_start        DATE         NOT NULL,
    period_end          DATE         NOT NULL,
    status              VARCHAR(20)  NOT NULL DEFAULT 'queued',
    pdf_ref             VARCHAR(500),
    requested_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    ready_at            TIMESTAMPTZ,
    expires_at          TIMESTAMPTZ,

    CONSTRAINT pk_statement_requests                      PRIMARY KEY (id),
    CONSTRAINT fk_statement_requests_client               FOREIGN KEY (client_id)           REFERENCES client_banks (id),
    CONSTRAINT fk_statement_requests_currency_account     FOREIGN KEY (currency_account_id) REFERENCES currency_accounts (id),
    CONSTRAINT chk_statement_requests_status CHECK (status IN ('queued', 'ready', 'expired'))
);

CREATE INDEX IF NOT EXISTS idx_statement_requests_currency_account
    ON statement_requests (client_id, currency_account_id);

-- ============================================================
-- TABLE: budgets
-- ============================================================
CREATE TABLE budgets (
    id            UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id     UUID          NOT NULL,
    account_id    UUID          NOT NULL,
    category      VARCHAR(50)   NOT NULL,
    limit_amount  NUMERIC(18,4) NOT NULL,
    period        VARCHAR(20)   NOT NULL DEFAULT 'monthly',

    CONSTRAINT pk_budgets                  PRIMARY KEY (id),
    CONSTRAINT fk_budgets_client           FOREIGN KEY (client_id)  REFERENCES client_banks (id),
    CONSTRAINT fk_budgets_account          FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT uq_budgets_account_cat_per  UNIQUE (account_id, category, period)
);

CREATE INDEX IF NOT EXISTS idx_budgets_account
    ON budgets (client_id, account_id);

-- ============================================================
-- TABLE: ai_insights_cache
-- ============================================================
CREATE TABLE ai_insights_cache (
    account_id         UUID        NOT NULL,
    client_id          UUID        NOT NULL,
    spending_breakdown JSONB,
    recommendations    JSONB,
    aria_nudge         TEXT,
    generated_at       TIMESTAMPTZ NOT NULL,

    CONSTRAINT pk_ai_insights_cache       PRIMARY KEY (account_id),
    CONSTRAINT fk_ai_insights_account     FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_ai_insights_client      FOREIGN KEY (client_id)  REFERENCES client_banks (id)
);

-- ============================================================
-- TABLE: notifications
-- ============================================================
CREATE TABLE notifications (
    id          UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id   UUID         NOT NULL,
    account_id  UUID         NOT NULL,
    identity_id UUID         NOT NULL,
    type        VARCHAR(50)  NOT NULL,
    title       VARCHAR(255) NOT NULL,
    is_read     BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_notifications         PRIMARY KEY (id),
    CONSTRAINT fk_notifications_client  FOREIGN KEY (client_id)   REFERENCES client_banks (id),
    CONSTRAINT fk_notifications_account FOREIGN KEY (account_id)  REFERENCES accounts (id),
    CONSTRAINT fk_notifications_identity FOREIGN KEY (identity_id) REFERENCES identities (id)
);

CREATE INDEX IF NOT EXISTS idx_notifications_identity
    ON notifications (client_id, identity_id, is_read);

CREATE INDEX IF NOT EXISTS idx_notifications_account
    ON notifications (client_id, account_id);

-- ============================================================
-- TABLE: fraud_cases
-- ============================================================
CREATE TABLE fraud_cases (
    id           UUID        NOT NULL DEFAULT gen_random_uuid(),
    client_id    UUID        NOT NULL,
    account_id   UUID        NOT NULL,
    reference    VARCHAR(20) NOT NULL,
    case_type    VARCHAR(100) NOT NULL,
    status       VARCHAR(20) NOT NULL,
    assigned_to  UUID,
    opened_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at  TIMESTAMPTZ,

    CONSTRAINT pk_fraud_cases                  PRIMARY KEY (id),
    CONSTRAINT fk_fraud_cases_client           FOREIGN KEY (client_id)   REFERENCES client_banks (id),
    CONSTRAINT fk_fraud_cases_account          FOREIGN KEY (account_id)  REFERENCES accounts (id),
    CONSTRAINT fk_fraud_cases_assigned_to      FOREIGN KEY (assigned_to) REFERENCES admin_users (id),
    CONSTRAINT uq_fraud_cases_client_reference UNIQUE (client_id, reference),
    CONSTRAINT chk_fraud_cases_status CHECK (status IN (
        'open', 'investigating', 'escalated', 'resolved'
    ))
);

CREATE INDEX IF NOT EXISTS idx_fraud_cases_client_status
    ON fraud_cases (client_id, status);

-- ============================================================
-- TABLE: pep_sanctions_hits
-- ============================================================
CREATE TABLE pep_sanctions_hits (
    id              UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id       UUID          NOT NULL,
    account_id      UUID,                    -- NULLABLE per architecture inferred req #9
    application_id  UUID,
    hit_type        VARCHAR(30)   NOT NULL,
    detail          TEXT          NOT NULL,
    confidence      NUMERIC(5,2)  NOT NULL,
    status          VARCHAR(20)   NOT NULL,
    cleared_by      UUID,
    detected_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_pep_sanctions_hits           PRIMARY KEY (id),
    CONSTRAINT fk_pep_hits_client              FOREIGN KEY (client_id)      REFERENCES client_banks (id),
    CONSTRAINT fk_pep_hits_account             FOREIGN KEY (account_id)     REFERENCES accounts (id),
    CONSTRAINT fk_pep_hits_application         FOREIGN KEY (application_id) REFERENCES kyc_applications (id),
    CONSTRAINT fk_pep_hits_cleared_by          FOREIGN KEY (cleared_by)     REFERENCES admin_users (id),
    CONSTRAINT chk_pep_hits_hit_type CHECK (hit_type IN ('pep', 'sanctions', 'adverse_media')),
    CONSTRAINT chk_pep_hits_status   CHECK (status   IN ('reviewing', 'cleared', 'escalated'))
);

CREATE INDEX IF NOT EXISTS idx_pep_hits_client_status
    ON pep_sanctions_hits (client_id, status);

-- ============================================================
-- TABLE: aml_alerts
-- ============================================================
CREATE TABLE aml_alerts (
    id              UUID        NOT NULL DEFAULT gen_random_uuid(),
    client_id       UUID        NOT NULL,
    account_id      UUID        NOT NULL,
    transaction_id  UUID,
    rule_triggered  VARCHAR(100) NOT NULL,
    severity        VARCHAR(20) NOT NULL,
    status          VARCHAR(20) NOT NULL,
    assigned_to     UUID,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_aml_alerts                PRIMARY KEY (id),
    CONSTRAINT fk_aml_alerts_client         FOREIGN KEY (client_id)      REFERENCES client_banks (id),
    CONSTRAINT fk_aml_alerts_account        FOREIGN KEY (account_id)     REFERENCES accounts (id),
    CONSTRAINT fk_aml_alerts_transaction    FOREIGN KEY (transaction_id) REFERENCES transactions (id),
    CONSTRAINT fk_aml_alerts_assigned_to    FOREIGN KEY (assigned_to)    REFERENCES admin_users (id),
    CONSTRAINT chk_aml_alerts_severity CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    CONSTRAINT chk_aml_alerts_status   CHECK (status   IN ('open', 'under_review', 'closed', 'escalated'))
);

CREATE INDEX IF NOT EXISTS idx_aml_alerts_client_status
    ON aml_alerts (client_id, status);

CREATE INDEX IF NOT EXISTS idx_aml_alerts_client_severity
    ON aml_alerts (client_id, severity);

-- ============================================================
-- TABLE: sars  (Suspicious Activity Reports)
-- ============================================================
CREATE TABLE sars (
    id             UUID        NOT NULL DEFAULT gen_random_uuid(),
    client_id      UUID        NOT NULL,
    account_id     UUID        NOT NULL,
    reference      VARCHAR(30) NOT NULL,
    activity_type  VARCHAR(100) NOT NULL,
    narrative      TEXT        NOT NULL,
    status         VARCHAR(30) NOT NULL,
    filed_by       UUID        NOT NULL,
    filed_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_sars                    PRIMARY KEY (id),
    CONSTRAINT fk_sars_client             FOREIGN KEY (client_id)  REFERENCES client_banks (id),
    CONSTRAINT fk_sars_account            FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_sars_filed_by           FOREIGN KEY (filed_by)   REFERENCES admin_users (id),
    CONSTRAINT uq_sars_client_reference   UNIQUE (client_id, reference),
    CONSTRAINT chk_sars_status CHECK (status IN (
        'draft', 'under_review', 'pending_l3_approval', 'submitted', 'closed'
    ))
);

CREATE INDEX IF NOT EXISTS idx_sars_client_status
    ON sars (client_id, status);

-- ============================================================
-- TABLE: escalations
-- ============================================================
CREATE TABLE escalations (
    id               UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id        UUID         NOT NULL,
    reference        VARCHAR(20)  NOT NULL,
    raised_by        UUID         NOT NULL,
    target_role      VARCHAR(20)  NOT NULL,
    target_level     SMALLINT     NOT NULL,
    action_requested VARCHAR(200) NOT NULL,
    target_entity_id VARCHAR(255) NOT NULL,
    reason           TEXT         NOT NULL,
    status           VARCHAR(20)  NOT NULL,
    raised_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_escalations                  PRIMARY KEY (id),
    CONSTRAINT fk_escalations_client           FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_escalations_raised_by        FOREIGN KEY (raised_by) REFERENCES admin_users (id),
    CONSTRAINT uq_escalations_client_reference UNIQUE (client_id, reference),
    CONSTRAINT chk_escalations_status CHECK (status IN (
        'pending', 'actioned', 'returned', 'forwarded'
    ))
);

CREATE INDEX IF NOT EXISTS idx_escalations_client_status
    ON escalations (client_id, status);

-- ============================================================
-- TABLE: escalation_trail_items
-- ============================================================
CREATE TABLE escalation_trail_items (
    id             UUID        NOT NULL DEFAULT gen_random_uuid(),
    client_id      UUID        NOT NULL,
    escalation_id  UUID        NOT NULL,
    actor_id       UUID        NOT NULL,
    action         VARCHAR(20) NOT NULL,
    note           TEXT,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_escalation_trail_items          PRIMARY KEY (id),
    CONSTRAINT fk_escalation_trail_client         FOREIGN KEY (client_id)     REFERENCES client_banks (id),
    CONSTRAINT fk_escalation_trail_escalation      FOREIGN KEY (escalation_id) REFERENCES escalations (id),
    CONSTRAINT fk_escalation_trail_actor          FOREIGN KEY (actor_id)      REFERENCES admin_users (id),
    CONSTRAINT chk_escalation_trail_action CHECK (action IN (
        'raised', 'approved', 'rejected', 'returned', 'forwarded'
    ))
);

CREATE INDEX IF NOT EXISTS idx_escalation_trail_escalation
    ON escalation_trail_items (escalation_id);

-- ============================================================
-- TABLE: approval_chain_requests
-- ============================================================
CREATE TABLE approval_chain_requests (
    id               UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id        UUID         NOT NULL,
    reference        VARCHAR(20)  NOT NULL,
    type             VARCHAR(50)  NOT NULL,
    chain            SMALLINT[]   NOT NULL,
    current_stage    SMALLINT     NOT NULL,
    raised_by        UUID         NOT NULL,
    target_entity_id VARCHAR(255) NOT NULL,
    status           VARCHAR(20)  NOT NULL,
    raised_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_approval_chain_requests                   PRIMARY KEY (id),
    CONSTRAINT fk_approval_chain_requests_client            FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_approval_chain_requests_raised_by         FOREIGN KEY (raised_by) REFERENCES admin_users (id),
    CONSTRAINT uq_approval_chain_requests_client_reference  UNIQUE (client_id, reference),
    CONSTRAINT chk_approval_chain_requests_type CHECK (type IN (
        'high_value_wire', 'account_closure', 'kyc_override',
        'aml_override', 'sar_submission'
    )),
    CONSTRAINT chk_approval_chain_requests_status CHECK (status IN (
        'in_progress', 'approved', 'rejected'
    ))
);

CREATE INDEX IF NOT EXISTS idx_approval_chain_requests_client
    ON approval_chain_requests (client_id, status);

-- ============================================================
-- TABLE: approval_chain_steps
-- ============================================================
CREATE TABLE approval_chain_steps (
    id          UUID        NOT NULL DEFAULT gen_random_uuid(),
    client_id   UUID        NOT NULL,
    request_id  UUID        NOT NULL,
    level       SMALLINT    NOT NULL,
    actor_id    UUID        NOT NULL,
    decision    VARCHAR(20) NOT NULL,
    note        TEXT,
    decided_at  TIMESTAMPTZ NOT NULL,

    CONSTRAINT pk_approval_chain_steps            PRIMARY KEY (id),
    CONSTRAINT fk_approval_chain_steps_client     FOREIGN KEY (client_id)  REFERENCES client_banks (id),
    CONSTRAINT fk_approval_chain_steps_request    FOREIGN KEY (request_id) REFERENCES approval_chain_requests (id),
    CONSTRAINT fk_approval_chain_steps_actor      FOREIGN KEY (actor_id)   REFERENCES admin_users (id),
    CONSTRAINT chk_approval_chain_steps_decision CHECK (decision IN ('approved', 'rejected'))
);

CREATE INDEX IF NOT EXISTS idx_approval_chain_steps_request
    ON approval_chain_steps (request_id);

-- ============================================================
-- TABLE: support_tickets
-- ============================================================
CREATE TABLE support_tickets (
    id           UUID        NOT NULL DEFAULT gen_random_uuid(),
    client_id    UUID        NOT NULL,
    account_id   UUID        NOT NULL,
    ticket_type  VARCHAR(50) NOT NULL,
    detail       TEXT        NOT NULL,
    priority     VARCHAR(10) NOT NULL,
    status       VARCHAR(20) NOT NULL DEFAULT 'open',
    assigned_to  UUID,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_support_tickets              PRIMARY KEY (id),
    CONSTRAINT fk_support_tickets_client       FOREIGN KEY (client_id)   REFERENCES client_banks (id),
    CONSTRAINT fk_support_tickets_account      FOREIGN KEY (account_id)  REFERENCES accounts (id),
    CONSTRAINT fk_support_tickets_assigned_to  FOREIGN KEY (assigned_to) REFERENCES admin_users (id),
    CONSTRAINT chk_support_tickets_type CHECK (ticket_type IN (
        'payment_issue', 'beneficiary_issue', 'account_access',
        'kyc_update', 'statement_request'
    )),
    CONSTRAINT chk_support_tickets_priority CHECK (priority IN ('low', 'medium', 'high')),
    CONSTRAINT chk_support_tickets_status   CHECK (status   IN ('open', 'in_progress', 'resolved'))
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_client_status
    ON support_tickets (client_id, status);

-- ============================================================
-- TABLE: audit_logs  (write-heavy, append-only)
-- ============================================================
CREATE TABLE audit_logs (
    id           UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id    UUID         NOT NULL,
    admin_id     UUID,                   -- NULL = system action
    action_type  VARCHAR(100) NOT NULL,
    target_type  VARCHAR(100) NOT NULL,
    target_id    VARCHAR(255) NOT NULL,
    detail       JSONB,
    ip_address   VARCHAR(50),
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_audit_logs           PRIMARY KEY (id),
    CONSTRAINT fk_audit_logs_client    FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_audit_logs_admin     FOREIGN KEY (admin_id)  REFERENCES admin_users (id)
);

CREATE INDEX IF NOT EXISTS idx_audit_client_created
    ON audit_logs (client_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_admin
    ON audit_logs (client_id, admin_id);

-- ============================================================
-- End of V1__init_schema.sql
-- Total tables: 33
-- ============================================================
