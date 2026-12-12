-- Signing in with a Gmail address and a password, once the account exists (public/login-key.js, src/account.js).
-- mail: an id made from the address, which cannot be read back. pass: salted hash of the stretched password.
-- fails / locked: wrong passwords in a row, and until when no more are taken.
ALTER TABLE users ADD COLUMN mail TEXT;
ALTER TABLE users ADD COLUMN pass TEXT;
ALTER TABLE users ADD COLUMN salt TEXT;
ALTER TABLE users ADD COLUMN fails INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN locked INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX users_mail ON users (mail);

-- Was this session opened with Google? Only then may a password be set without the old one.
ALTER TABLE sessions ADD COLUMN google INTEGER NOT NULL DEFAULT 1;
