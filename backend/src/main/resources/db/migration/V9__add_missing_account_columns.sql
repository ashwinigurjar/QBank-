-- V9: Align accounts/currency_accounts tables with their JPA entities
ALTER TABLE accounts ADD COLUMN alias       VARCHAR(255);
ALTER TABLE accounts ADD COLUMN updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE currency_accounts ADD COLUMN iban           VARCHAR(34);
ALTER TABLE currency_accounts ADD COLUMN account_number VARCHAR(20);
ALTER TABLE currency_accounts ADD COLUMN alias          VARCHAR(255);
ALTER TABLE currency_accounts ADD COLUMN created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE currency_accounts ADD COLUMN updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW();
