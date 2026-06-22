-- V5: Make currency_accounts.identifiers nullable (entity doesn't set JSONB identifiers)
ALTER TABLE currency_accounts ALTER COLUMN identifiers DROP NOT NULL;
