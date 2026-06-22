-- V10: Application looks tokens up by raw value (RefreshTokenRepository.findByToken /
-- PasswordResetTokenRepository.findByToken), so the raw token column is required
-- alongside token_hash, even though storing it is a separate security concern.
ALTER TABLE refresh_tokens ADD COLUMN token VARCHAR(255) UNIQUE;
ALTER TABLE password_reset_tokens ADD COLUMN token VARCHAR(255) UNIQUE;
