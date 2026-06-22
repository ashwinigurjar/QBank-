-- =============================================================================
-- V1__init_schema.sql
-- QBank — Full schema initialisation for PostgreSQL 16
-- All 33 tables, FK constraints, CHECK constraints, UNIQUE constraints, indexes
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. EXTENSION
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "pgcrypto";  -- gen_random_uuid() fallback

-- ---------------------------------------------------------------------------
-- 2. client_banks
-- ---------------------------------------------------------------------------
CREATE TABLE client_banks (
    id                   UUID          NOT NULL DEFAULT gen_random_uuid(),
    legal_name           VARCHAR(255)  NOT NULL,
    display_name         VARCHAR(255)  NOT NULL,
    jurisdiction         VARCHAR(100)  NOT NULL,
    base_currency        VARCHAR(3)    NOT NULL,
    supported_currencies TEXT[]        NOT NULL,
    enabled_rails        TEXT[]        NOT NULL,
    branding             JSONB         NOT NULL,
    status               VARCHAR(20)   NOT NULL,

    CONSTRAINT pk_client_banks PRIMARY KEY (id),
    CONSTRAINT chk_client_banks_status
        CHECK (status IN ('active', 'suspended'))
);

-- ---------------------------------------------------------------------------
-- 3. identities
-- ---------------------------------------------------------------------------
CREATE TABLE identities (
    id                  UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id           UUID          NOT NULL,
    email               VARCHAR(255)  NOT NULL,
    password_hash       VARCHAR(255)  NOT NULL,
    first_name          VARCHAR(100)  NOT NULL,
    last_name           VARCHAR(100)  NOT NULL,
    date_of_birth       DATE          NOT NULL,
    phone_number        VARCHAR(30)   NOT NULL,
    is_email_verified   BOOLEAN       NOT NULL DEFAULT FALSE,
    is_phone_verified   BOOLEAN       NOT NULL DEFAULT FALSE,
    two_factor_enabled  BOOLEAN       NOT NULL DEFAULT FALSE,
    totp_secret         VARCHAR(255)  NULL,
    created_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_identities PRIMARY KEY (id),
    CONSTRAINT fk_identities_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT uq_identities_client_email
        UNIQUE (client_id, email)
);

CREATE INDEX IF NOT EXISTS idx_identities_client_email
    ON identities (client_id, email);

-- ---------------------------------------------------------------------------
-- 4. accounts
-- ---------------------------------------------------------------------------
CREATE TABLE accounts (
    id                    UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id             UUID         NOT NULL,
    account_number        VARCHAR(20)  NOT NULL,
    account_type          VARCHAR(20)  NOT NULL,
    country_of_residence  VARCHAR(100) NOT NULL,
    native_currency       VARCHAR(3)   NOT NULL,
    status                VARCHAR(30)  NOT NULL,
    customer_id           VARCHAR(20)  NOT NULL,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_accounts PRIMARY KEY (id),
    CONSTRAINT fk_accounts_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT uq_accounts_client_account_number
        UNIQUE (client_id, account_number),
    CONSTRAINT uq_accounts_client_customer_id
        UNIQUE (client_id, customer_id),
    CONSTRAINT chk_accounts_type
        CHECK (account_type IN ('individual', 'business')),
    CONSTRAINT chk_accounts_status
        CHECK (status IN ('pending_kyc', 'active', 'frozen', 'closed'))
);

CREATE INDEX IF NOT EXISTS idx_accounts_client_id
    ON accounts (client_id);

-- ---------------------------------------------------------------------------
-- 5. account_memberships
-- ---------------------------------------------------------------------------
CREATE TABLE account_memberships (
    id           UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id    UUID         NOT NULL,
    identity_id  UUID         NOT NULL,
    account_id   UUID         NOT NULL,
    role         VARCHAR(20)  NOT NULL,
    status       VARCHAR(30)  NOT NULL,
    invited_by   UUID         NULL,
    invited_at   TIMESTAMPTZ  NULL,
    joined_at    TIMESTAMPTZ  NULL,

    CONSTRAINT pk_account_memberships PRIMARY KEY (id),
    CONSTRAINT fk_membership_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_membership_identity
        FOREIGN KEY (identity_id) REFERENCES identities (id),
    CONSTRAINT fk_membership_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_membership_invited_by
        FOREIGN KEY (invited_by) REFERENCES identities (id),
    CONSTRAINT chk_membership_role
        CHECK (role IN ('owner', 'admin', 'finance', 'viewer')),
    CONSTRAINT chk_membership_status
        CHECK (status IN ('active', 'pending_invite', 'pending_approval'))
);

CREATE INDEX IF NOT EXISTS idx_membership_identity
    ON account_memberships (client_id, identity_id);

CREATE INDEX IF NOT EXISTS idx_membership_account
    ON account_memberships (client_id, account_id);

-- ---------------------------------------------------------------------------
-- 6. invitation_tokens
-- ---------------------------------------------------------------------------
CREATE TABLE invitation_tokens (
    id          UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id   UUID         NOT NULL,
    account_id  UUID         NOT NULL,
    email       VARCHAR(255) NOT NULL,
    role        VARCHAR(20)  NOT NULL,
    token_hash  VARCHAR(255) NOT NULL,
    invited_by  UUID         NOT NULL,
    expires_at  TIMESTAMPTZ  NOT NULL,
    used_at     TIMESTAMPTZ  NULL,

    CONSTRAINT pk_invitation_tokens PRIMARY KEY (id),
    CONSTRAINT fk_invitation_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_invitation_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_invitation_invited_by
        FOREIGN KEY (invited_by) REFERENCES identities (id),
    CONSTRAINT uq_invitation_token_hash
        UNIQUE (token_hash)
);

CREATE INDEX IF NOT EXISTS idx_invitation_tokens_client_email
    ON invitation_tokens (client_id, email);

CREATE INDEX IF NOT EXISTS idx_invitation_tokens_expires_at
    ON invitation_tokens (expires_at);

-- ---------------------------------------------------------------------------
-- 7. refresh_tokens
-- ---------------------------------------------------------------------------
CREATE TABLE refresh_tokens (
    id           UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id    UUID         NOT NULL,
    identity_id  UUID         NOT NULL,
    token_hash   VARCHAR(255) NOT NULL,
    device_info  JSONB        NULL,
    expires_at   TIMESTAMPTZ  NOT NULL,
    revoked_at   TIMESTAMPTZ  NULL,

    CONSTRAINT pk_refresh_tokens PRIMARY KEY (id),
    CONSTRAINT fk_refresh_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_refresh_identity
        FOREIGN KEY (identity_id) REFERENCES identities (id),
    CONSTRAINT uq_refresh_token_hash
        UNIQUE (token_hash)
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_identity
    ON refresh_tokens (client_id, identity_id);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at
    ON refresh_tokens (expires_at);

-- ---------------------------------------------------------------------------
-- 8. password_reset_tokens
-- ---------------------------------------------------------------------------
CREATE TABLE password_reset_tokens (
    id           UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id    UUID         NOT NULL,
    identity_id  UUID         NOT NULL,
    token_hash   VARCHAR(255) NOT NULL,
    expires_at   TIMESTAMPTZ  NOT NULL,
    used_at      TIMESTAMPTZ  NULL,

    CONSTRAINT pk_password_reset_tokens PRIMARY KEY (id),
    CONSTRAINT fk_prt_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_prt_identity
        FOREIGN KEY (identity_id) REFERENCES identities (id),
    CONSTRAINT uq_prt_token_hash
        UNIQUE (token_hash)
);

CREATE INDEX IF NOT EXISTS idx_prt_identity
    ON password_reset_tokens (client_id, identity_id);

CREATE INDEX IF NOT EXISTS idx_prt_expires_at
    ON password_reset_tokens (expires_at);

-- ---------------------------------------------------------------------------
-- 9. admin_users  (defined before kyc_applications which FK → this table)
-- ---------------------------------------------------------------------------
CREATE TABLE admin_users (
    id              UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id       UUID         NOT NULL,
    email           VARCHAR(255) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(255) NOT NULL,
    role            VARCHAR(20)  NOT NULL,
    level           SMALLINT     NOT NULL,
    title           VARCHAR(100) NULL,
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    last_login_ip   VARCHAR(50)  NULL,
    totp_secret     VARCHAR(255) NULL,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_admin_users PRIMARY KEY (id),
    CONSTRAINT fk_admin_users_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT uq_admin_users_client_email
        UNIQUE (client_id, email),
    CONSTRAINT chk_admin_users_role
        CHECK (role IN ('compliance', 'risk', 'operations', 'superadmin')),
    CONSTRAINT chk_admin_users_level
        CHECK (level BETWEEN 1 AND 4)
);

CREATE INDEX IF NOT EXISTS idx_admin_users_client_id
    ON admin_users (client_id);

-- ---------------------------------------------------------------------------
-- 10. kyc_applications
-- ---------------------------------------------------------------------------
CREATE TABLE kyc_applications (
    id           UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id    UUID         NOT NULL,
    account_id   UUID         NOT NULL,
    reviewed_by  UUID         NULL,
    reference    VARCHAR(20)  NOT NULL,
    status       VARCHAR(30)  NOT NULL DEFAULT 'pending',
    risk_score   SMALLINT     NULL,
    admin_note   TEXT         NULL,
    is_pep       BOOLEAN      NOT NULL DEFAULT FALSE,
    income_source VARCHAR(100) NULL,
    is_sanctioned BOOLEAN     NOT NULL DEFAULT FALSE,
    submitted_at TIMESTAMPTZ  NOT NULL,
    decided_at   TIMESTAMPTZ  NULL,

    CONSTRAINT pk_kyc_applications PRIMARY KEY (id),
    CONSTRAINT fk_kyc_app_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_kyc_app_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_kyc_app_reviewed_by
        FOREIGN KEY (reviewed_by) REFERENCES admin_users (id),
    CONSTRAINT uq_kyc_app_client_reference
        UNIQUE (client_id, reference),
    CONSTRAINT chk_kyc_app_status
        CHECK (status IN (
            'pending', 'under_review', 'action_required',
            'flagged', 'resubmitted', 'approved', 'rejected'
        )),
    CONSTRAINT chk_kyc_app_risk_score
        CHECK (risk_score IS NULL OR (risk_score >= 0 AND risk_score <= 100))
);

CREATE INDEX IF NOT EXISTS idx_kyc_app_client_status
    ON kyc_applications (client_id, status);

CREATE INDEX IF NOT EXISTS idx_kyc_app_account_id
    ON kyc_applications (account_id);

-- ---------------------------------------------------------------------------
-- 11. kyc_documents
-- ---------------------------------------------------------------------------
CREATE TABLE kyc_documents (
    id                  UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id           UUID         NOT NULL,
    application_id      UUID         NOT NULL,
    document_type       VARCHAR(40)  NOT NULL,
    file_ref            VARCHAR(500) NOT NULL,
    ai_parsed_data      JSONB        NULL,
    selfie_match_passed BOOLEAN      NULL,
    uploaded_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_kyc_documents PRIMARY KEY (id),
    CONSTRAINT fk_kyc_doc_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_kyc_doc_application
        FOREIGN KEY (application_id) REFERENCES kyc_applications (id)
);

CREATE INDEX IF NOT EXISTS idx_kyc_documents_application_id
    ON kyc_documents (application_id);

-- ---------------------------------------------------------------------------
-- 12. currency_accounts
-- ---------------------------------------------------------------------------
CREATE TABLE currency_accounts (
    id          UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id   UUID          NOT NULL,
    account_id  UUID          NOT NULL,
    currency    VARCHAR(3)    NOT NULL,
    identifiers JSONB         NOT NULL,
    balance     NUMERIC(18,4) NOT NULL DEFAULT 0,
    status      VARCHAR(30)   NOT NULL DEFAULT 'pending_activation',
    is_primary  BOOLEAN       NOT NULL DEFAULT FALSE,

    CONSTRAINT pk_currency_accounts PRIMARY KEY (id),
    CONSTRAINT fk_currency_account_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_currency_account_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT uq_currency_account_currency
        UNIQUE (account_id, currency),
    CONSTRAINT chk_currency_account_currency
        CHECK (currency IN ('GBP', 'EUR', 'USD')),
    CONSTRAINT chk_currency_account_status
        CHECK (status IN ('pending_activation', 'active', 'frozen', 'closed')),
    CONSTRAINT chk_currency_account_balance
        CHECK (balance >= 0)
);

CREATE INDEX IF NOT EXISTS idx_currency_accounts_account_id
    ON currency_accounts (account_id);

CREATE INDEX IF NOT EXISTS idx_currency_accounts_client_id
    ON currency_accounts (client_id);

-- ---------------------------------------------------------------------------
-- 13. account_requests
-- ---------------------------------------------------------------------------
CREATE TABLE account_requests (
    id                  UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id           UUID         NOT NULL,
    account_id          UUID         NOT NULL,
    reviewed_by         UUID         NULL,
    requested_currency  VARCHAR(3)   NOT NULL,
    reason              TEXT         NOT NULL,
    status              VARCHAR(20)  NOT NULL DEFAULT 'pending',
    requested_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    resolved_at         TIMESTAMPTZ  NULL,

    CONSTRAINT pk_account_requests PRIMARY KEY (id),
    CONSTRAINT fk_account_request_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_account_request_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_account_request_reviewed_by
        FOREIGN KEY (reviewed_by) REFERENCES admin_users (id),
    CONSTRAINT chk_account_request_status
        CHECK (status IN ('pending', 'approved', 'rejected')),
    CONSTRAINT chk_account_request_currency
        CHECK (requested_currency IN ('GBP', 'EUR', 'USD'))
);

CREATE INDEX IF NOT EXISTS idx_account_requests_client_status
    ON account_requests (client_id, status);

CREATE INDEX IF NOT EXISTS idx_account_requests_account_id
    ON account_requests (account_id);

-- ---------------------------------------------------------------------------
-- 14. transactions   (append-only ledger)
-- ---------------------------------------------------------------------------
CREATE TABLE transactions (
    id                   UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id            UUID          NOT NULL,
    currency_account_id  UUID          NOT NULL,
    direction            VARCHAR(10)   NOT NULL,
    amount               NUMERIC(18,4) NOT NULL,
    category             VARCHAR(50)   NULL,
    payment_rail         VARCHAR(20)   NULL,
    status               VARCHAR(30)   NOT NULL,
    description          TEXT          NULL,
    created_at           TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_transactions PRIMARY KEY (id),
    CONSTRAINT fk_tx_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_tx_currency_account
        FOREIGN KEY (currency_account_id) REFERENCES currency_accounts (id),
    CONSTRAINT chk_tx_direction
        CHECK (direction IN ('credit', 'debit')),
    CONSTRAINT chk_tx_amount
        CHECK (amount > 0)
);

CREATE INDEX IF NOT EXISTS idx_tx_currency_account_created
    ON transactions (currency_account_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_tx_client_created
    ON transactions (client_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_tx_category
    ON transactions (client_id, category);

-- ---------------------------------------------------------------------------
-- 15. saved_payees
-- ---------------------------------------------------------------------------
CREATE TABLE saved_payees (
    id               UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id        UUID         NOT NULL,
    account_id       UUID         NOT NULL,
    display_name     VARCHAR(255) NOT NULL,
    currency         VARCHAR(3)   NOT NULL,
    bank_identifiers JSONB        NOT NULL,
    is_deleted       BOOLEAN      NOT NULL DEFAULT FALSE,

    CONSTRAINT pk_saved_payees PRIMARY KEY (id),
    CONSTRAINT fk_saved_payee_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_saved_payee_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT chk_saved_payee_currency
        CHECK (currency IN ('GBP', 'EUR', 'USD'))
);

CREATE INDEX IF NOT EXISTS idx_saved_payees_account_id
    ON saved_payees (account_id, is_deleted);

-- ---------------------------------------------------------------------------
-- 16. payments
-- ---------------------------------------------------------------------------
CREATE TABLE payments (
    id                       UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id                UUID          NOT NULL,
    account_id               UUID          NOT NULL,
    from_currency_account_id UUID          NOT NULL,
    saved_payee_id           UUID          NULL,
    amount                   NUMERIC(18,4) NOT NULL,
    recipient_currency       VARCHAR(3)    NOT NULL,
    payment_rail             VARCHAR(20)   NOT NULL,
    reference                VARCHAR(255)  NULL,
    status                   VARCHAR(20)   NOT NULL DEFAULT 'intent',
    initiated_at             TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_payments PRIMARY KEY (id),
    CONSTRAINT fk_payment_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_payment_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_payment_from_currency_account
        FOREIGN KEY (from_currency_account_id) REFERENCES currency_accounts (id),
    CONSTRAINT fk_payment_saved_payee
        FOREIGN KEY (saved_payee_id) REFERENCES saved_payees (id),
    CONSTRAINT chk_payment_status
        CHECK (status IN ('intent', 'confirmed', 'processing', 'completed', 'failed')),
    CONSTRAINT chk_payment_amount
        CHECK (amount > 0)
);

CREATE INDEX IF NOT EXISTS idx_payments_account_id
    ON payments (account_id, initiated_at DESC);

CREATE INDEX IF NOT EXISTS idx_payments_client_id
    ON payments (client_id, initiated_at DESC);

-- ---------------------------------------------------------------------------
-- 17. standing_orders
-- ---------------------------------------------------------------------------
CREATE TABLE standing_orders (
    id                   UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id            UUID          NOT NULL,
    account_id           UUID          NOT NULL,
    currency_account_id  UUID          NOT NULL,
    saved_payee_id       UUID          NOT NULL,
    amount               NUMERIC(18,4) NOT NULL,
    frequency            VARCHAR(10)   NOT NULL,
    next_execution_at    TIMESTAMPTZ   NOT NULL,
    status               VARCHAR(20)   NOT NULL DEFAULT 'active',

    CONSTRAINT pk_standing_orders PRIMARY KEY (id),
    CONSTRAINT fk_so_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_so_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_so_currency_account
        FOREIGN KEY (currency_account_id) REFERENCES currency_accounts (id),
    CONSTRAINT fk_so_saved_payee
        FOREIGN KEY (saved_payee_id) REFERENCES saved_payees (id),
    CONSTRAINT chk_so_frequency
        CHECK (frequency IN ('weekly', 'monthly')),
    CONSTRAINT chk_so_status
        CHECK (status IN ('active', 'paused', 'cancelled')),
    CONSTRAINT chk_so_amount
        CHECK (amount > 0)
);

CREATE INDEX IF NOT EXISTS idx_standing_orders_next_execution
    ON standing_orders (next_execution_at, status);

CREATE INDEX IF NOT EXISTS idx_standing_orders_account_id
    ON standing_orders (account_id);

-- ---------------------------------------------------------------------------
-- 18. payment_links
-- ---------------------------------------------------------------------------
CREATE TABLE payment_links (
    id          UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id   UUID          NOT NULL,
    account_id  UUID          NOT NULL,
    token       VARCHAR(100)  NOT NULL,
    amount      NUMERIC(18,4) NOT NULL,
    currency    VARCHAR(3)    NOT NULL,
    description TEXT          NULL,
    expires_at  TIMESTAMPTZ   NOT NULL,
    status      VARCHAR(20)   NOT NULL DEFAULT 'active',

    CONSTRAINT pk_payment_links PRIMARY KEY (id),
    CONSTRAINT fk_payment_link_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_payment_link_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT uq_payment_link_token
        UNIQUE (token),
    CONSTRAINT chk_payment_link_status
        CHECK (status IN ('active', 'paid', 'expired', 'cancelled')),
    CONSTRAINT chk_payment_link_amount
        CHECK (amount > 0)
);

CREATE INDEX IF NOT EXISTS idx_payment_links_account_id
    ON payment_links (account_id);

CREATE INDEX IF NOT EXISTS idx_payment_links_expires_at
    ON payment_links (expires_at);

-- ---------------------------------------------------------------------------
-- 19. fx_transactions
-- ---------------------------------------------------------------------------
CREATE TABLE fx_transactions (
    id                       UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id                UUID          NOT NULL,
    account_id               UUID          NOT NULL,
    from_currency_account_id UUID          NOT NULL,
    to_currency_account_id   UUID          NOT NULL,
    rate                     NUMERIC(12,6) NOT NULL,
    from_amount              NUMERIC(18,4) NOT NULL,
    to_amount                NUMERIC(18,4) NOT NULL,
    executed_at              TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_fx_transactions PRIMARY KEY (id),
    CONSTRAINT fk_fx_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_fx_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_fx_from_currency_account
        FOREIGN KEY (from_currency_account_id) REFERENCES currency_accounts (id),
    CONSTRAINT fk_fx_to_currency_account
        FOREIGN KEY (to_currency_account_id) REFERENCES currency_accounts (id),
    CONSTRAINT chk_fx_rate
        CHECK (rate > 0),
    CONSTRAINT chk_fx_from_amount
        CHECK (from_amount > 0),
    CONSTRAINT chk_fx_to_amount
        CHECK (to_amount > 0)
);

CREATE INDEX IF NOT EXISTS idx_fx_transactions_account_id
    ON fx_transactions (account_id, executed_at DESC);

-- ---------------------------------------------------------------------------
-- 20. cards
-- ---------------------------------------------------------------------------
CREATE TABLE cards (
    id                   UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id            UUID         NOT NULL,
    account_id           UUID         NOT NULL,
    currency_account_id  UUID         NOT NULL,
    pan_token            VARCHAR(255) NOT NULL,
    last_four            VARCHAR(4)   NOT NULL,
    network              VARCHAR(20)  NOT NULL,
    card_type            VARCHAR(20)  NOT NULL,
    status               VARCHAR(20)  NOT NULL DEFAULT 'active',
    limits               JSONB        NOT NULL,

    CONSTRAINT pk_cards PRIMARY KEY (id),
    CONSTRAINT fk_card_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_card_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_card_currency_account
        FOREIGN KEY (currency_account_id) REFERENCES currency_accounts (id),
    CONSTRAINT chk_card_network
        CHECK (network IN ('visa', 'mastercard')),
    CONSTRAINT chk_card_type
        CHECK (card_type IN ('virtual', 'physical')),
    CONSTRAINT chk_card_status
        CHECK (status IN ('active', 'frozen', 'cancelled'))
);

CREATE INDEX IF NOT EXISTS idx_cards_account_id
    ON cards (account_id);

-- ---------------------------------------------------------------------------
-- 21. statements
-- ---------------------------------------------------------------------------
CREATE TABLE statements (
    id                   UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id            UUID          NOT NULL,
    currency_account_id  UUID          NOT NULL,
    period               VARCHAR(7)    NOT NULL,
    opening_balance      NUMERIC(18,4) NOT NULL,
    closing_balance      NUMERIC(18,4) NOT NULL,
    transaction_count    INT           NOT NULL DEFAULT 0,
    status               VARCHAR(20)   NOT NULL,
    pdf_ref              VARCHAR(500)  NULL,

    CONSTRAINT pk_statements PRIMARY KEY (id),
    CONSTRAINT fk_statement_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_statement_currency_account
        FOREIGN KEY (currency_account_id) REFERENCES currency_accounts (id),
    CONSTRAINT uq_statement_currency_account_period
        UNIQUE (currency_account_id, period),
    CONSTRAINT chk_statement_status
        CHECK (status IN ('current', 'closed')),
    CONSTRAINT chk_statement_period_format
        CHECK (period ~ '^\d{4}-\d{2}$')
);

CREATE INDEX IF NOT EXISTS idx_statements_currency_account_id
    ON statements (currency_account_id);

-- ---------------------------------------------------------------------------
-- 22. statement_requests
-- ---------------------------------------------------------------------------
CREATE TABLE statement_requests (
    id                   UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id            UUID         NOT NULL,
    currency_account_id  UUID         NOT NULL,
    period_start         DATE         NOT NULL,
    period_end           DATE         NOT NULL,
    status               VARCHAR(20)  NOT NULL DEFAULT 'queued',
    pdf_ref              VARCHAR(500) NULL,
    requested_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    ready_at             TIMESTAMPTZ  NULL,
    expires_at           TIMESTAMPTZ  NULL,

    CONSTRAINT pk_statement_requests PRIMARY KEY (id),
    CONSTRAINT fk_stmt_req_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_stmt_req_currency_account
        FOREIGN KEY (currency_account_id) REFERENCES currency_accounts (id),
    CONSTRAINT chk_stmt_req_status
        CHECK (status IN ('queued', 'ready', 'expired')),
    CONSTRAINT chk_stmt_req_period
        CHECK (period_end >= period_start)
);

CREATE INDEX IF NOT EXISTS idx_statement_requests_currency_account_id
    ON statement_requests (currency_account_id);

-- ---------------------------------------------------------------------------
-- 23. budgets
-- ---------------------------------------------------------------------------
CREATE TABLE budgets (
    id            UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id     UUID          NOT NULL,
    account_id    UUID          NOT NULL,
    category      VARCHAR(50)   NOT NULL,
    limit_amount  NUMERIC(18,4) NOT NULL,
    period        VARCHAR(20)   NOT NULL DEFAULT 'monthly',

    CONSTRAINT pk_budgets PRIMARY KEY (id),
    CONSTRAINT fk_budget_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_budget_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT uq_budget_account_category_period
        UNIQUE (account_id, category, period),
    CONSTRAINT chk_budget_limit
        CHECK (limit_amount > 0)
);

CREATE INDEX IF NOT EXISTS idx_budgets_account_id
    ON budgets (account_id);

-- ---------------------------------------------------------------------------
-- 24. ai_insights_cache
-- ---------------------------------------------------------------------------
CREATE TABLE ai_insights_cache (
    account_id         UUID        NOT NULL,
    client_id          UUID        NOT NULL,
    spending_breakdown JSONB       NULL,
    recommendations    JSONB       NULL,
    aria_nudge         TEXT        NULL,
    generated_at       TIMESTAMPTZ NOT NULL,

    CONSTRAINT pk_ai_insights_cache PRIMARY KEY (account_id),
    CONSTRAINT fk_ai_insights_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_ai_insights_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id)
);

-- ---------------------------------------------------------------------------
-- 25. notifications
-- ---------------------------------------------------------------------------
CREATE TABLE notifications (
    id          UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id   UUID         NOT NULL,
    account_id  UUID         NOT NULL,
    identity_id UUID         NOT NULL,
    type        VARCHAR(50)  NOT NULL,
    title       VARCHAR(255) NOT NULL,
    body        TEXT         NULL,
    is_read     BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_notifications PRIMARY KEY (id),
    CONSTRAINT fk_notification_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_notification_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_notification_identity
        FOREIGN KEY (identity_id) REFERENCES identities (id)
);

CREATE INDEX IF NOT EXISTS idx_notifications_identity_read
    ON notifications (identity_id, is_read, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_account_id
    ON notifications (account_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- 26. fraud_cases
-- ---------------------------------------------------------------------------
CREATE TABLE fraud_cases (
    id           UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id    UUID         NOT NULL,
    account_id   UUID         NOT NULL,
    reference    VARCHAR(20)  NOT NULL,
    case_type    VARCHAR(100) NOT NULL,
    status       VARCHAR(20)  NOT NULL,
    assigned_to  UUID         NULL,
    opened_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    resolved_at  TIMESTAMPTZ  NULL,

    CONSTRAINT pk_fraud_cases PRIMARY KEY (id),
    CONSTRAINT fk_fraud_case_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_fraud_case_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_fraud_case_assigned_to
        FOREIGN KEY (assigned_to) REFERENCES admin_users (id),
    CONSTRAINT uq_fraud_case_client_reference
        UNIQUE (client_id, reference),
    CONSTRAINT chk_fraud_case_status
        CHECK (status IN ('open', 'investigating', 'escalated', 'resolved'))
);

CREATE INDEX IF NOT EXISTS idx_fraud_cases_client_status
    ON fraud_cases (client_id, status);

CREATE INDEX IF NOT EXISTS idx_fraud_cases_account_id
    ON fraud_cases (account_id);

-- ---------------------------------------------------------------------------
-- 27. pep_sanctions_hits
-- ---------------------------------------------------------------------------
CREATE TABLE pep_sanctions_hits (
    id              UUID          NOT NULL DEFAULT gen_random_uuid(),
    client_id       UUID          NOT NULL,
    account_id      UUID          NULL,
    application_id  UUID          NULL,
    hit_type        VARCHAR(30)   NOT NULL,
    detail          TEXT          NOT NULL,
    confidence      NUMERIC(5,2)  NOT NULL,
    status          VARCHAR(20)   NOT NULL,
    cleared_by      UUID          NULL,
    detected_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_pep_sanctions_hits PRIMARY KEY (id),
    CONSTRAINT fk_pep_hit_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_pep_hit_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_pep_hit_application
        FOREIGN KEY (application_id) REFERENCES kyc_applications (id),
    CONSTRAINT fk_pep_hit_cleared_by
        FOREIGN KEY (cleared_by) REFERENCES admin_users (id),
    CONSTRAINT chk_pep_hit_type
        CHECK (hit_type IN ('pep', 'sanctions', 'adverse_media')),
    CONSTRAINT chk_pep_hit_status
        CHECK (status IN ('reviewing', 'cleared', 'escalated')),
    CONSTRAINT chk_pep_hit_confidence
        CHECK (confidence >= 0 AND confidence <= 100)
);

CREATE INDEX IF NOT EXISTS idx_pep_hits_client_status
    ON pep_sanctions_hits (client_id, status);

CREATE INDEX IF NOT EXISTS idx_pep_hits_account_id
    ON pep_sanctions_hits (account_id);

-- ---------------------------------------------------------------------------
-- 28. aml_alerts
-- ---------------------------------------------------------------------------
CREATE TABLE aml_alerts (
    id              UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id       UUID         NOT NULL,
    account_id      UUID         NOT NULL,
    transaction_id  UUID         NULL,
    rule_triggered  VARCHAR(100) NOT NULL,
    severity        VARCHAR(20)  NOT NULL,
    status          VARCHAR(20)  NOT NULL,
    assigned_to     UUID         NULL,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_aml_alerts PRIMARY KEY (id),
    CONSTRAINT fk_aml_alert_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_aml_alert_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_aml_alert_transaction
        FOREIGN KEY (transaction_id) REFERENCES transactions (id),
    CONSTRAINT fk_aml_alert_assigned_to
        FOREIGN KEY (assigned_to) REFERENCES admin_users (id),
    CONSTRAINT chk_aml_alert_severity
        CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    CONSTRAINT chk_aml_alert_status
        CHECK (status IN ('open', 'under_review', 'closed', 'escalated'))
);

CREATE INDEX IF NOT EXISTS idx_aml_alerts_client_status
    ON aml_alerts (client_id, status);

CREATE INDEX IF NOT EXISTS idx_aml_alerts_account_id
    ON aml_alerts (account_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_aml_alerts_severity
    ON aml_alerts (client_id, severity);

-- ---------------------------------------------------------------------------
-- 29. sars   (Suspicious Activity Reports)
-- ---------------------------------------------------------------------------
CREATE TABLE sars (
    id              UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id       UUID         NOT NULL,
    account_id      UUID         NOT NULL,
    reference       VARCHAR(30)  NOT NULL,
    activity_type   VARCHAR(100) NOT NULL,
    narrative       TEXT         NOT NULL,
    status          VARCHAR(30)  NOT NULL,
    filed_by        UUID         NOT NULL,
    filed_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_sars PRIMARY KEY (id),
    CONSTRAINT fk_sar_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_sar_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_sar_filed_by
        FOREIGN KEY (filed_by) REFERENCES admin_users (id),
    CONSTRAINT uq_sar_client_reference
        UNIQUE (client_id, reference),
    CONSTRAINT chk_sar_status
        CHECK (status IN (
            'draft', 'under_review', 'pending_l3_approval', 'submitted', 'closed'
        ))
);

CREATE INDEX IF NOT EXISTS idx_sars_client_status
    ON sars (client_id, status);

CREATE INDEX IF NOT EXISTS idx_sars_account_id
    ON sars (account_id);

-- ---------------------------------------------------------------------------
-- 30. escalations
-- ---------------------------------------------------------------------------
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

    CONSTRAINT pk_escalations PRIMARY KEY (id),
    CONSTRAINT fk_escalation_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_escalation_raised_by
        FOREIGN KEY (raised_by) REFERENCES admin_users (id),
    CONSTRAINT uq_escalation_client_reference
        UNIQUE (client_id, reference),
    CONSTRAINT chk_escalation_status
        CHECK (status IN ('pending', 'actioned', 'returned', 'forwarded'))
);

CREATE INDEX IF NOT EXISTS idx_escalations_client_status
    ON escalations (client_id, status);

CREATE INDEX IF NOT EXISTS idx_escalations_target
    ON escalations (client_id, target_role, target_level, status);

-- ---------------------------------------------------------------------------
-- 31. escalation_trail_items
-- ---------------------------------------------------------------------------
CREATE TABLE escalation_trail_items (
    id             UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id      UUID         NOT NULL,
    escalation_id  UUID         NOT NULL,
    actor_id       UUID         NOT NULL,
    action         VARCHAR(20)  NOT NULL,
    note           TEXT         NULL,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_escalation_trail_items PRIMARY KEY (id),
    CONSTRAINT fk_eti_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_eti_escalation
        FOREIGN KEY (escalation_id) REFERENCES escalations (id),
    CONSTRAINT fk_eti_actor
        FOREIGN KEY (actor_id) REFERENCES admin_users (id),
    CONSTRAINT chk_eti_action
        CHECK (action IN ('raised', 'approved', 'rejected', 'returned', 'forwarded'))
);

CREATE INDEX IF NOT EXISTS idx_eti_escalation_id
    ON escalation_trail_items (escalation_id, created_at ASC);

-- ---------------------------------------------------------------------------
-- 32. approval_chain_requests
-- ---------------------------------------------------------------------------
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

    CONSTRAINT pk_approval_chain_requests PRIMARY KEY (id),
    CONSTRAINT fk_acr_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_acr_raised_by
        FOREIGN KEY (raised_by) REFERENCES admin_users (id),
    CONSTRAINT uq_acr_client_reference
        UNIQUE (client_id, reference),
    CONSTRAINT chk_acr_type
        CHECK (type IN (
            'high_value_wire', 'account_closure', 'kyc_override',
            'aml_override', 'sar_submission'
        )),
    CONSTRAINT chk_acr_status
        CHECK (status IN ('in_progress', 'approved', 'rejected'))
);

CREATE INDEX IF NOT EXISTS idx_acr_client_status
    ON approval_chain_requests (client_id, status);

-- ---------------------------------------------------------------------------
-- 33. approval_chain_steps
-- ---------------------------------------------------------------------------
CREATE TABLE approval_chain_steps (
    id          UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id   UUID         NOT NULL,
    request_id  UUID         NOT NULL,
    level       SMALLINT     NOT NULL,
    actor_id    UUID         NOT NULL,
    decision    VARCHAR(20)  NOT NULL,
    note        TEXT         NULL,
    decided_at  TIMESTAMPTZ  NOT NULL,

    CONSTRAINT pk_approval_chain_steps PRIMARY KEY (id),
    CONSTRAINT fk_acs_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_acs_request
        FOREIGN KEY (request_id) REFERENCES approval_chain_requests (id),
    CONSTRAINT fk_acs_actor
        FOREIGN KEY (actor_id) REFERENCES admin_users (id),
    CONSTRAINT chk_acs_decision
        CHECK (decision IN ('approved', 'rejected'))
);

CREATE INDEX IF NOT EXISTS idx_acs_request_id
    ON approval_chain_steps (request_id);

-- ---------------------------------------------------------------------------
-- 34. support_tickets
-- ---------------------------------------------------------------------------
CREATE TABLE support_tickets (
    id           UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id    UUID         NOT NULL,
    account_id   UUID         NOT NULL,
    ticket_type  VARCHAR(50)  NOT NULL,
    detail       TEXT         NOT NULL,
    priority     VARCHAR(10)  NOT NULL,
    status       VARCHAR(20)  NOT NULL DEFAULT 'open',
    assigned_to  UUID         NULL,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_support_tickets PRIMARY KEY (id),
    CONSTRAINT fk_ticket_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_ticket_account
        FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT fk_ticket_assigned_to
        FOREIGN KEY (assigned_to) REFERENCES admin_users (id),
    CONSTRAINT chk_ticket_type
        CHECK (ticket_type IN (
            'payment_issue', 'beneficiary_issue', 'account_access',
            'kyc_update', 'statement_request'
        )),
    CONSTRAINT chk_ticket_priority
        CHECK (priority IN ('low', 'medium', 'high')),
    CONSTRAINT chk_ticket_status
        CHECK (status IN ('open', 'in_progress', 'resolved'))
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_client_status
    ON support_tickets (client_id, status);

CREATE INDEX IF NOT EXISTS idx_support_tickets_account_id
    ON support_tickets (account_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- 35. audit_logs
-- ---------------------------------------------------------------------------
CREATE TABLE audit_logs (
    id           UUID         NOT NULL DEFAULT gen_random_uuid(),
    client_id    UUID         NOT NULL,
    admin_id     UUID         NULL,
    action_type  VARCHAR(100) NOT NULL,
    target_type  VARCHAR(100) NOT NULL,
    target_id    VARCHAR(255) NOT NULL,
    detail       JSONB        NULL,
    ip_address   VARCHAR(50)  NULL,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_audit_logs PRIMARY KEY (id),
    CONSTRAINT fk_audit_log_client
        FOREIGN KEY (client_id) REFERENCES client_banks (id),
    CONSTRAINT fk_audit_log_admin
        FOREIGN KEY (admin_id) REFERENCES admin_users (id)
);

CREATE INDEX IF NOT EXISTS idx_audit_client_created
    ON audit_logs (client_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_admin
    ON audit_logs (client_id, admin_id);

CREATE INDEX IF NOT EXISTS idx_audit_action_type
    ON audit_logs (client_id, action_type, created_at DESC);

-- =============================================================================
-- END V1__init_schema.sql
-- =============================================================================
