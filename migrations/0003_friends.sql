-- Friends (src/friends.js). code: what others type or open to find somebody; names are not unique. It is made the first
-- time it is needed and can do nothing but ask that person to be friends.
ALTER TABLE users ADD COLUMN code TEXT;
CREATE UNIQUE INDEX users_code ON users (code);
CREATE INDEX users_name ON users (name COLLATE NOCASE);

-- One row per pair: a asked b. ok: 1 friends, 0 not answered yet, -1 refused (a is not told, and cannot ask again).
-- read_a, read_b: up to when each of them has read the other's messages.
CREATE TABLE friends (
  a TEXT NOT NULL,
  b TEXT NOT NULL,
  ok INTEGER NOT NULL DEFAULT 0,
  at INTEGER NOT NULL,
  read_a INTEGER NOT NULL DEFAULT 0,
  read_b INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (a, b)
) WITHOUT ROWID;
CREATE INDEX friends_b ON friends (b);

-- Messages between two friends. pair: a and b of their row above. Only the latest hundred or so are kept, and none
-- once they are no longer friends.
CREATE TABLE dms (
  pair TEXT NOT NULL,
  at INTEGER NOT NULL,
  who TEXT NOT NULL,
  text TEXT NOT NULL,
  PRIMARY KEY (pair, at)
) WITHOUT ROWID;
