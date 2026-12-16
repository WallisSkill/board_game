-- SVIP, VIP for several months, blocking people in ranked play, bans, and helpers of the owner (src/vip.js, src/staff.js).

-- Until when somebody is SVIP (ms), 0 never. SVIP has all VIP has and more; VIP they also have waits meanwhile.
ALTER TABLE users ADD COLUMN svip INTEGER NOT NULL DEFAULT 0;
-- Which of the two an order is for, and who gave it by hand (an account id; NULL when it was paid).
ALTER TABLE vip_orders ADD COLUMN tier TEXT NOT NULL DEFAULT 'vip';
ALTER TABLE vip_orders ADD COLUMN giver TEXT;

-- Until when the account is shut (banned) or kept out of ranked play (rank_ban), 0 never; and why, for them to read.
ALTER TABLE users ADD COLUMN banned INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN ban_why TEXT;
ALTER TABLE users ADD COLUMN rank_ban INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN rank_why TEXT;
-- Helpers of the owner: until when they may ban and give VIP (ms), 0 never. owner: 1 for the owner of the site, set when
-- they sign in, so that a helper cannot ban them.
ALTER TABLE users ADD COLUMN mod INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN owner INTEGER NOT NULL DEFAULT 0;

-- Every ban given or lifted, and every helper made or unmade. kind: 'all', 'rank' or 'mod'; until 0: lifted.
CREATE TABLE sanctions (
  id INTEGER PRIMARY KEY,
  user TEXT NOT NULL,
  kind TEXT NOT NULL,
  until INTEGER NOT NULL,
  why TEXT,
  giver TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX sanctions_user ON sanctions (user, at DESC);

-- People somebody never wants to meet in ranked play. It only works while they are VIP, and only for as many as their
-- VIP allows (public/vip.js), the latest first.
CREATE TABLE rank_blocks (
  user TEXT NOT NULL,
  other TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (user, other)
) WITHOUT ROWID;
CREATE INDEX rank_blocks_other ON rank_blocks (other);
