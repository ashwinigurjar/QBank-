-- V4: Fix schema to allow service layer to work without full KYC application flow
-- and add identity_id to track ownership separately from client_id (bank FK)

-- Make currency_accounts.identifiers nullable (entity doesn't set it)
ALTER TABLE currency_accounts ALTER COLUMN identifiers DROP NOT NULL;

-- Allow KYC documents to exist without a kyc_application
ALTER TABLE kyc_documents ALTER COLUMN application_id DROP NOT NULL;

-- Track which identity uploaded the document
ALTER TABLE kyc_documents ADD COLUMN IF NOT EXISTS identity_id UUID REFERENCES identities(id);

-- Track which identity owns the account
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS identity_id UUID REFERENCES identities(id);

-- Make non-critical account fields nullable (they have logical defaults)
ALTER TABLE accounts ALTER COLUMN account_type DROP NOT NULL;
ALTER TABLE accounts ALTER COLUMN country_of_residence DROP NOT NULL;
ALTER TABLE accounts ALTER COLUMN native_currency DROP NOT NULL;
ALTER TABLE accounts ALTER COLUMN customer_id DROP NOT NULL;
