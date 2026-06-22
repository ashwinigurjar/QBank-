-- V11: Align kyc_documents table with KycDocument entity
ALTER TABLE kyc_documents ADD COLUMN document_number VARCHAR(100);
ALTER TABLE kyc_documents ADD COLUMN expiry_date      DATE;
ALTER TABLE kyc_documents ADD COLUMN issuing_country  VARCHAR(100);
ALTER TABLE kyc_documents ADD COLUMN status           VARCHAR(30) NOT NULL DEFAULT 'pending';
ALTER TABLE kyc_documents ADD COLUMN reviewed_by       UUID REFERENCES admin_users(id);
ALTER TABLE kyc_documents ADD COLUMN reviewed_at       TIMESTAMPTZ;
ALTER TABLE kyc_documents ADD COLUMN review_notes      VARCHAR(1000);
ALTER TABLE kyc_documents ADD COLUMN created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE kyc_documents ADD COLUMN updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW();
