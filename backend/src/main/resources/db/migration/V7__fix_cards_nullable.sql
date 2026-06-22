-- V7: Make card columns nullable where entity doesn't provide values
ALTER TABLE cards ALTER COLUMN pan_token DROP NOT NULL;
ALTER TABLE cards ALTER COLUMN last_four DROP NOT NULL;
ALTER TABLE cards ALTER COLUMN network DROP NOT NULL;
ALTER TABLE cards ALTER COLUMN limits DROP NOT NULL;
ALTER TABLE cards ALTER COLUMN card_network DROP NOT NULL;
ALTER TABLE cards ALTER COLUMN masked_number DROP NOT NULL;
