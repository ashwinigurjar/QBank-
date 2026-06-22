-- ─── Extensions ────────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── client_banks ─────────────────────────────────────────────────────────────
CREATE TABLE client_banks (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    legal_name           VARCHAR(255)  NOT NULL,
    display_name         VARCHAR(255)  NOT NULL,
    jurisdiction         VARCHAR(100)  NOT NULL,
    base_currency        VARCHAR(3)    NOT NULL,
    supported_currencies TEXT[]        NOT NULL,
    enabled_rails        TEXT[]        NOT NULL,
    branding             JSONB         NOT NULL,
    status               VARCHAR(20)   NOT NULL DEFAULT 'active',
    CONSTRAINT ck_client_banks_status CHECK (status IN ('active','suspended'))
);

-- ─── identities ───────────────────────────────────────────────────────────────
CREATE TABLE identities (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id           UUID          NOT NULL REFERENCES client_banks(id),
    email               VARCHAR(255)  NOT NULL,
    password_hash       VARCHAR(255)  NOT NULL,
    first_name          VARCHAR(100)  NOT NULL,
    last_name           VARCHAR(100)  NOT NULL,
    date_of_birth       DATE          NOT NULL,
    phone_number        VARCHAR(30)   NOT NULL,
    is_email_verified   BOOLEAN       NOT NULL DEFAULT false,
    is_phone_verified   BOOLEAN       NOT NULL DEFAULT false,
    two_factor_enabled  BOOLEAN       NOT NULL DEFAULT false,
    totp_secret         VARCHAR(255)  NULL,
    created_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_identities_client_email UNIQUE (client_id, email)
);

CREATE INDEX idx_identities_client_email ON identities (client_id, email);

-- ─── accounts ─────────────────────────────────────────────────────────────────
CREATE TABLE accounts (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id             UUID          NOT NULL REFERENCES client_banks(id),
    account_number        VARCHAR(20)   NOT NULL,
    account_type          VARCHAR(20)   NOT NULL,
    country_of_residence  VARCHAR(100)  NOT NULL,
    native_currency       VARCHAR(3)    NOT NULL,
    status                VARCHAR(30)   NOT NULL DEFAULT 'pending_kyc',
    customer_id           VARCHAR(20)   NOT NULL,
    created_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_accounts_client_number UNIQUE (client_id, account_number),
    CONSTRAINT uq_accounts_client_customer UNIQUE (client_id, customer_id),
    CONSTRAINT ck_accounts_type CHECK (account_type IN ('individual','business')),
    CONSTRAINT ck_accounts_status CHECK (status IN ('pending_kyc','active','frozen','closed'))
);

-- ─── account_memberships ──────────────────────────────────────────────────────
CREATE TABLE account_memberships (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id    UUID          NOT NULL REFERENCES client_banks(id),
    identity_id  UUID          NOT NULL REFERENCES identities(id),
    account_id   UUID          NOT NULL REFERENCES accounts(id),
    role         VARCHAR(20)   NOT NULL,
    status       VARCHAR(30)   NOT NULL DEFAULT 'active',
    invited_by   UUID          NULL REFERENCES identities(id),
    invited_at   TIMESTAMPTZ   NULL,
    joined_at    TIMESTAMPTZ   NULL,
    CONSTRAINT ck_membership_role   CHECK (role IN ('owner','admin','finance','viewer')),
    CONSTRAINT ck_membership_status CHECK (status IN ('active','pending_invite','pending_approval'))
);

CREATE INDEX idx_membership_identity ON account_memberships (client_id, identity_id);
CREATE INDEX idx_membership_account  ON account_memberships (client_id, account_id);

-- ─── invitation_tokens ────────────────────────────────────────────────────────
CREATE TABLE invitation_tokens (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id   UUID          NOT NULL REFERENCES client_banks(id),
    account_id  UUID          NOT NULL REFERENCES accounts(id),
    email       VARCHAR(255)  NOT NULL,
    role        VARCHAR(20)   NOT NULL,
    token_hash  VARCHAR(255)  NOT NULL UNIQUE,
    invited_by  UUID          NOT NULL REFERENCES identities(id),
    expires_at  TIMESTAMPTZ   NOT NULL,
    used_at     TIMESTAMPTZ   NULL
);

-- ─── refresh_tokens ───────────────────────────────────────────────────────────
CREATE TABLE refresh_tokens (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id    UUID          NOT NULL REFERENCES client_banks(id),
    identity_id  UUID          NOT NULL REFERENCES identities(id),
    token_hash   VARCHAR(255)  NOT NULL UNIQUE,
    device_info  JSONB         NULL,
    expires_at   TIMESTAMPTZ   NOT NULL,
    revoked_at   TIMESTAMPTZ   NULL
);

-- ─── password_reset_tokens ────────────────────────────────────────────────────
CREATE TABLE password_reset_tokens (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id    UUID          NOT NULL REFERENCES client_banks(id),
    identity_id  UUID          NOT NULL REFERENCES identities(id),
    token_hash   VARCHAR(255)  NOT NULL UNIQUE,
    expires_at   TIMESTAMPTZ   NOT NULL,
    used_at      TIMESTAMPTZ   NULL
);

-- ─── admin_users ──────────────────────────────────────────────────────────────
CREATE TABLE admin_users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id       UUID          NOT NULL REFERENCES client_banks(id),
    email           VARCHAR(255)  NOT NULL,
    password_hash   VARCHAR(255)  NOT NULL,
    full_name       VARCHAR(255)  NOT NULL,
    role            VARCHAR(20)   NOT NULL,
    level           SMALLINT      NOT NULL,
    title           VARCHAR(100)  NULL,
    is_active       BOOLEAN       NOT NULL DEFAULT true,
    totp_secret     VARCHAR(255)  NULL,
    last_login_ip   VARCHAR(50)   NULL,
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_admin_users_client_email UNIQUE (client_id, email),
    CONSTRAINT ck_admin_role  CHECK (role IN ('compliance','risk','operations','superadmin')),
    CONSTRAINT ck_admin_level CHECK (level BETWEEN 1 AND 4)
);

-- ─── kyc_applications ─────────────────────────────────────────────────────────
CREATE TABLE kyc_applications (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id    UUID          NOT NULL REFERENCES client_banks(id),
    account_id   UUID          NOT NULL REFERENCES accounts(id),
    reviewed_by  UUID          NULL REFERENCES admin_users(id),
    reference    VARCHAR(20)   NOT NULL,
    status       VARCHAR(30)   NOT NULL DEFAULT 'pending',
    risk_score   SMALLINT      NULL,
    admin_note   TEXT          NULL,
    is_pep       BOOLEAN       NOT NULL DEFAULT false,
    income_source VARCHAR(100) NULL,
    is_sanctioned BOOLEAN      NOT NULL DEFAULT false,
    submitted_at TIMESTAMPTZ   NOT NULL,
    decided_at   TIMESTAMPTZ   NULL,
    CONSTRAINT uq_kyc_app_client_ref UNIQUE (client_id, reference),
    CONSTRAINT ck_kyc_status CHECK (status IN ('pending','under_review','action_required','flagged','resubmitted','approved','rejected'))
);

CREATE INDEX idx_kyc_app_client_status ON kyc_applications (client_id, status);

-- ─── kyc_documents ────────────────────────────────────────────────────────────
CREATE TABLE kyc_documents (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id           UUID          NOT NULL REFERENCES client_banks(id),
    application_id      UUID          NOT NULL REFERENCES kyc_applications(id),
    document_type       VARCHAR(40)   NOT NULL,
    file_ref            VARCHAR(500)  NOT NULL,
    ai_parsed_data      JSONB         NULL,
    selfie_match_passed BOOLEAN       NULL,
    uploaded_at         TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ─── currency_accounts ────────────────────────────────────────────────────────
CREATE TABLE currency_accounts (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id   UUID            NOT NULL REFERENCES client_banks(id),
    account_id  UUID            NOT NULL REFERENCES accounts(id),
    currency    VARCHAR(3)      NOT NULL,
    identifiers JSONB           NOT NULL,
    balance     NUMERIC(18,4)   NOT NULL DEFAULT 0,
    status      VARCHAR(30)     NOT NULL DEFAULT 'pending_activation',
    is_primary  BOOLEAN         NOT NULL DEFAULT false,
    CONSTRAINT uq_currency_account UNIQUE (account_id, currency),
    CONSTRAINT ck_currency_account_status CHECK (status IN ('pending_activation','active','frozen','closed'))
);

-- ─── account_requests ─────────────────────────────────────────────────────────
CREATE TABLE account_requests (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id          UUID          NOT NULL REFERENCES client_banks(id),
    account_id         UUID          NOT NULL REFERENCES accounts(id),
    reviewed_by        UUID          NULL REFERENCES admin_users(id),
    requested_currency VARCHAR(3)    NOT NULL,
    reason             TEXT          NOT NULL,
    status             VARCHAR(20)   NOT NULL DEFAULT 'pending',
    requested_at       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    resolved_at        TIMESTAMPTZ   NULL,
    CONSTRAINT ck_account_request_status CHECK (status IN ('pending','approved','rejected'))
);

-- ─── transactions ─────────────────────────────────────────────────────────────
CREATE TABLE transactions (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id            UUID            NOT NULL REFERENCES client_banks(id),
    currency_account_id  UUID            NOT NULL REFERENCES currency_accounts(id),
    direction            VARCHAR(10)     NOT NULL,
    amount               NUMERIC(18,4)   NOT NULL,
    category             VARCHAR(50)     NULL,
    payment_rail         VARCHAR(20)     NULL,
    status               VARCHAR(30)     NOT NULL,
    description          TEXT            NULL,
    created_at           TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_tx_direction CHECK (direction IN ('credit','debit'))
);

CREATE INDEX idx_tx_currency_account_created ON transactions (currency_account_id, created_at DESC);
CREATE INDEX idx_tx_client_created           ON transactions (client_id, created_at DESC);

-- ─── saved_payees ─────────────────────────────────────────────────────────────
CREATE TABLE saved_payees (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id        UUID          NOT NULL REFERENCES client_banks(id),
    account_id       UUID          NOT NULL REFERENCES accounts(id),
    display_name     VARCHAR(255)  NOT NULL,
    currency         VARCHAR(3)    NOT NULL,
    bank_identifiers JSONB         NOT NULL,
    is_deleted       BOOLEAN       NOT NULL DEFAULT false
);

-- ─── payments ─────────────────────────────────────────────────────────────────
CREATE TABLE payments (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id                UUID            NOT NULL REFERENCES client_banks(id),
    account_id               UUID            NOT NULL REFERENCES accounts(id),
    from_currency_account_id UUID            NOT NULL REFERENCES currency_accounts(id),
    saved_payee_id           UUID            NULL REFERENCES saved_payees(id),
    amount                   NUMERIC(18,4)   NOT NULL,
    recipient_currency       VARCHAR(3)      NOT NULL,
    payment_rail             VARCHAR(20)     NOT NULL,
    reference                VARCHAR(255)    NULL,
    status                   VARCHAR(20)     NOT NULL DEFAULT 'intent',
    initiated_at             TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_payment_status CHECK (status IN ('intent','confirmed','processing','completed','failed'))
);

-- ─── standing_orders ──────────────────────────────────────────────────────────
CREATE TABLE standing_orders (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id            UUID            NOT NULL REFERENCES client_banks(id),
    account_id           UUID            NOT NULL REFERENCES accounts(id),
    currency_account_id  UUID            NOT NULL REFERENCES currency_accounts(id),
    saved_payee_id       UUID            NOT NULL REFERENCES saved_payees(id),
    amount               NUMERIC(18,4)   NOT NULL,
    frequency            VARCHAR(10)     NOT NULL,
    next_execution_at    TIMESTAMPTZ     NOT NULL,
    status               VARCHAR(20)     NOT NULL DEFAULT 'active',
    CONSTRAINT ck_standing_order_frequency CHECK (frequency IN ('weekly','monthly')),
    CONSTRAINT ck_standing_order_status    CHECK (status IN ('active','paused','cancelled'))
);

-- ─── payment_links ────────────────────────────────────────────────────────────
CREATE TABLE payment_links (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id   UUID            NOT NULL REFERENCES client_banks(id),
    account_id  UUID            NOT NULL REFERENCES accounts(id),
    token       VARCHAR(100)    NOT NULL UNIQUE,
    amount      NUMERIC(18,4)   NOT NULL,
    currency    VARCHAR(3)      NOT NULL,
    description TEXT            NULL,
    expires_at  TIMESTAMPTZ     NOT NULL,
    status      VARCHAR(20)     NOT NULL DEFAULT 'active',
    CONSTRAINT ck_payment_link_status CHECK (status IN ('active','paid','expired','cancelled'))
);

-- ─── fx_transactions ──────────────────────────────────────────────────────────
CREATE TABLE fx_transactions (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id                UUID            NOT NULL REFERENCES client_banks(id),
    account_id               UUID            NOT NULL REFERENCES accounts(id),
    from_currency_account_id UUID            NOT NULL REFERENCES currency_accounts(id),
    to_currency_account_id   UUID            NOT NULL REFERENCES currency_accounts(id),
    rate                     NUMERIC(12,6)   NOT NULL,
    from_amount              NUMERIC(18,4)   NOT NULL,
    to_amount                NUMERIC(18,4)   NOT NULL,
    executed_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ─── cards ────────────────────────────────────────────────────────────────────
CREATE TABLE cards (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id            UUID          NOT NULL REFERENCES client_banks(id),
    account_id           UUID          NOT NULL REFERENCES accounts(id),
    currency_account_id  UUID          NOT NULL REFERENCES currency_accounts(id),
    pan_token            VARCHAR(255)  NOT NULL,
    last_four            VARCHAR(4)    NOT NULL,
    network              VARCHAR(20)   NOT NULL,
    card_type            VARCHAR(20)   NOT NULL,
    status               VARCHAR(20)   NOT NULL DEFAULT 'active',
    limits               JSONB         NOT NULL,
    CONSTRAINT ck_card_network   CHECK (network IN ('visa','mastercard')),
    CONSTRAINT ck_card_type      CHECK (card_type IN ('virtual','physical')),
    CONSTRAINT ck_card_status    CHECK (status IN ('active','frozen','cancelled'))
);

-- ─── statements ───────────────────────────────────────────────────────────────
CREATE TABLE statements (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id            UUID            NOT NULL REFERENCES client_banks(id),
    currency_account_id  UUID            NOT NULL REFERENCES currency_accounts(id),
    period               VARCHAR(7)      NOT NULL,
    opening_balance      NUMERIC(18,4)   NOT NULL,
    closing_balance      NUMERIC(18,4)   NOT NULL,
    transaction_count    INT             NOT NULL,
    status               VARCHAR(20)     NOT NULL,
    pdf_ref              VARCHAR(500)    NULL,
    CONSTRAINT uq_statement_period UNIQUE (currency_account_id, period),
    CONSTRAINT ck_statement_status CHECK (status IN ('current','closed'))
);

-- ─── statement_requests ───────────────────────────────────────────────────────
CREATE TABLE statement_requests (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id            UUID          NOT NULL REFERENCES client_banks(id),
    currency_account_id  UUID          NOT NULL REFERENCES currency_accounts(id),
    period_start         DATE          NOT NULL,
    period_end           DATE          NOT NULL,
    status               VARCHAR(20)   NOT NULL DEFAULT 'queued',
    pdf_ref              VARCHAR(500)  NULL,
    requested_at         TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    ready_at             TIMESTAMPTZ   NULL,
    expires_at           TIMESTAMPTZ   NULL,
    CONSTRAINT ck_stmt_request_status CHECK (status IN ('queued','ready','expired'))
);

-- ─── budgets ──────────────────────────────────────────────────────────────────
CREATE TABLE budgets (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id    UUID            NOT NULL REFERENCES client_banks(id),
    account_id   UUID            NOT NULL REFERENCES accounts(id),
    category     VARCHAR(50)     NOT NULL,
    limit_amount NUMERIC(18,4)   NOT NULL,
    period       VARCHAR(20)     NOT NULL DEFAULT 'monthly',
    CONSTRAINT uq_budget_account_category_period UNIQUE (account_id, category, period)
);

-- ─── ai_insights_cache ────────────────────────────────────────────────────────
CREATE TABLE ai_insights_cache (
    account_id          UUID PRIMARY KEY REFERENCES accounts(id),
    client_id           UUID          NOT NULL REFERENCES client_banks(id),
    spending_breakdown  JSONB         NULL,
    recommendations     JSONB         NULL,
    aria_nudge          TEXT          NULL,
    generated_at        TIMESTAMPTZ   NOT NULL
);

-- ─── notifications ────────────────────────────────────────────────────────────
CREATE TABLE notifications (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id    UUID          NOT NULL REFERENCES client_banks(id),
    account_id   UUID          NOT NULL REFERENCES accounts(id),
    identity_id  UUID          NOT NULL REFERENCES identities(id),
    type         VARCHAR(50)   NOT NULL,
    title        VARCHAR(255)  NOT NULL,
    is_read      BOOLEAN       NOT NULL DEFAULT false,
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ─── fraud_cases ──────────────────────────────────────────────────────────────
CREATE TABLE fraud_cases (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id   UUID          NOT NULL REFERENCES client_banks(id),
    account_id  UUID          NOT NULL REFERENCES accounts(id),
    reference   VARCHAR(20)   NOT NULL,
    case_type   VARCHAR(100)  NOT NULL,
    status      VARCHAR(20)   NOT NULL DEFAULT 'open',
    assigned_to UUID          NULL REFERENCES admin_users(id),
    opened_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMPTZ   NULL,
    CONSTRAINT uq_fraud_case_ref   UNIQUE (client_id, reference),
    CONSTRAINT ck_fraud_case_status CHECK (status IN ('open','investigating','escalated','resolved'))
);

-- ─── pep_sanctions_hits ───────────────────────────────────────────────────────
CREATE TABLE pep_sanctions_hits (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id      UUID            NOT NULL REFERENCES client_banks(id),
    account_id     UUID            NULL REFERENCES accounts(id),
    application_id UUID            NULL REFERENCES kyc_applications(id),
    hit_type       VARCHAR(30)     NOT NULL,
    detail         TEXT            NOT NULL,
    confidence     NUMERIC(5,2)    NOT NULL,
    status         VARCHAR(20)     NOT NULL DEFAULT 'reviewing',
    cleared_by     UUID            NULL REFERENCES admin_users(id),
    detected_at    TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_pep_hit_type   CHECK (hit_type IN ('pep','sanctions','adverse_media')),
    CONSTRAINT ck_pep_hit_status CHECK (status IN ('reviewing','cleared','escalated'))
);

-- ─── aml_alerts ───────────────────────────────────────────────────────────────
CREATE TABLE aml_alerts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id       UUID          NOT NULL REFERENCES client_banks(id),
    account_id      UUID          NOT NULL REFERENCES accounts(id),
    transaction_id  UUID          NULL REFERENCES transactions(id),
    rule_triggered  VARCHAR(100)  NOT NULL,
    severity        VARCHAR(20)   NOT NULL,
    status          VARCHAR(20)   NOT NULL DEFAULT 'open',
    assigned_to     UUID          NULL REFERENCES admin_users(id),
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_aml_severity CHECK (severity IN ('low','medium','high','critical')),
    CONSTRAINT ck_aml_status   CHECK (status IN ('open','under_review','closed','escalated'))
);

CREATE INDEX idx_aml_alerts_client_status ON aml_alerts (client_id, status);

-- ─── sars ─────────────────────────────────────────────────────────────────────
CREATE TABLE sars (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id     UUID          NOT NULL REFERENCES client_banks(id),
    account_id    UUID          NOT NULL REFERENCES accounts(id),
    reference     VARCHAR(30)   NOT NULL,
    activity_type VARCHAR(100)  NOT NULL,
    narrative     TEXT          NOT NULL,
    status        VARCHAR(30)   NOT NULL DEFAULT 'draft',
    filed_by      UUID          NOT NULL REFERENCES admin_users(id),
    filed_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_sar_ref    UNIQUE (client_id, reference),
    CONSTRAINT ck_sar_status CHECK (status IN ('draft','under_review','pending_l3_approval','submitted','closed'))
);

-- ─── escalations ──────────────────────────────────────────────────────────────
CREATE TABLE escalations (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id        UUID          NOT NULL REFERENCES client_banks(id),
    reference        VARCHAR(20)   NOT NULL,
    raised_by        UUID          NOT NULL REFERENCES admin_users(id),
    target_role      VARCHAR(20)   NOT NULL,
    target_level     SMALLINT      NOT NULL,
    action_requested VARCHAR(200)  NOT NULL,
    target_entity_id VARCHAR(255)  NOT NULL,
    reason           TEXT          NOT NULL,
    status           VARCHAR(20)   NOT NULL DEFAULT 'pending',
    raised_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_escalation_ref    UNIQUE (client_id, reference),
    CONSTRAINT ck_escalation_status CHECK (status IN ('pending','actioned','returned','forwarded'))
);

-- ─── escalation_trail_items ───────────────────────────────────────────────────
CREATE TABLE escalation_trail_items (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id      UUID          NOT NULL REFERENCES client_banks(id),
    escalation_id  UUID          NOT NULL REFERENCES escalations(id),
    actor_id       UUID          NOT NULL REFERENCES admin_users(id),
    action         VARCHAR(20)   NOT NULL,
    note           TEXT          NULL,
    created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_trail_action CHECK (action IN ('raised','approved','rejected','returned','forwarded'))
);

-- ─── approval_chain_requests ──────────────────────────────────────────────────
CREATE TABLE approval_chain_requests (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id        UUID          NOT NULL REFERENCES client_banks(id),
    reference        VARCHAR(20)   NOT NULL,
    type             VARCHAR(50)   NOT NULL,
    chain            SMALLINT[]    NOT NULL,
    current_stage    SMALLINT      NOT NULL,
    raised_by        UUID          NOT NULL REFERENCES admin_users(id),
    target_entity_id VARCHAR(255)  NOT NULL,
    status           VARCHAR(20)   NOT NULL DEFAULT 'in_progress',
    raised_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_approval_chain_ref    UNIQUE (client_id, reference),
    CONSTRAINT ck_approval_chain_type   CHECK (type IN ('high_value_wire','account_closure','kyc_override','aml_override','sar_submission')),
    CONSTRAINT ck_approval_chain_status CHECK (status IN ('in_progress','approved','rejected'))
);

-- ─── approval_chain_steps ─────────────────────────────────────────────────────
CREATE TABLE approval_chain_steps (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id   UUID          NOT NULL REFERENCES client_banks(id),
    request_id  UUID          NOT NULL REFERENCES approval_chain_requests(id),
    level       SMALLINT      NOT NULL,
    actor_id    UUID          NOT NULL REFERENCES admin_users(id),
    decision    VARCHAR(20)   NOT NULL,
    note        TEXT          NULL,
    decided_at  TIMESTAMPTZ   NOT NULL,
    CONSTRAINT ck_approval_step_decision CHECK (decision IN ('approved','rejected'))
);

-- ─── support_tickets ──────────────────────────────────────────────────────────
CREATE TABLE support_tickets (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id   UUID          NOT NULL REFERENCES client_banks(id),
    account_id  UUID          NOT NULL REFERENCES accounts(id),
    ticket_type VARCHAR(50)   NOT NULL,
    detail      TEXT          NOT NULL,
    priority    VARCHAR(10)   NOT NULL,
    status      VARCHAR(20)   NOT NULL DEFAULT 'open',
    assigned_to UUID          NULL REFERENCES admin_users(id),
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_ticket_type     CHECK (ticket_type IN ('payment_issue','beneficiary_issue','account_access','kyc_update','statement_request')),
    CONSTRAINT ck_ticket_priority CHECK (priority IN ('low','medium','high')),
    CONSTRAINT ck_ticket_status   CHECK (status IN ('open','in_progress','resolved'))
);

-- ─── audit_logs ───────────────────────────────────────────────────────────────
CREATE TABLE audit_logs (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id    UUID          NOT NULL REFERENCES client_banks(id),
    admin_id     UUID          NULL REFERENCES admin_users(id),
    action_type  VARCHAR(100)  NOT NULL,
    target_type  VARCHAR(100)  NOT NULL,
    target_id    VARCHAR(255)  NOT NULL,
    detail       JSONB         NULL,
    ip_address   VARCHAR(50)   NULL,
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_client_created ON audit_logs (client_id, created_at DESC);
CREATE INDEX idx_audit_admin          ON audit_logs (client_id, admin_id);
