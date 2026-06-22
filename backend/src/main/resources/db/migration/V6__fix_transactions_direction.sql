-- V6: Make transactions.direction nullable (entity doesn't set it)
ALTER TABLE transactions ALTER COLUMN direction DROP NOT NULL;
