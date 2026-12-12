-- Accounts and ranked play (src/account.js, src/rank.js). Nothing else of the site is kept here: rooms live in
-- their Durable Objects. Of a Google account only its number is stored, never the e-mail address, name or picture.
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  google TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  at INTEGER NOT NULL
);

-- token: SHA-256 of the cookie, so a copy of this table opens nobody's account.
CREATE TABLE sessions (
  token TEXT PRIMARY KEY,
  user TEXT NOT NULL,
  until INTEGER NOT NULL,
  admin TEXT -- set when this is the owner of the site, see src/account.js
);

CREATE TABLE ratings (
  user TEXT NOT NULL,
  game TEXT NOT NULL,
  elo INTEGER NOT NULL,
  games INTEGER NOT NULL,
  wins INTEGER NOT NULL,
  PRIMARY KEY (user, game)
) WITHOUT ROWID;
CREATE INDEX ratings_top ON ratings (game, elo DESC);

-- One row per player and match. won: 1 won, 0 lost, -1 walked out, NULL no winner.
CREATE TABLE results (
  match TEXT NOT NULL,
  user TEXT NOT NULL,
  game TEXT NOT NULL,
  at INTEGER NOT NULL,
  won INTEGER,
  delta INTEGER NOT NULL,
  PRIMARY KEY (match, user)
) WITHOUT ROWID;
CREATE INDEX results_mine ON results (user, at DESC);

-- What ranked matches do without (src/bans.js).
CREATE TABLE bans (
  game TEXT NOT NULL,
  card TEXT NOT NULL,
  PRIMARY KEY (game, card)
) WITHOUT ROWID;
INSERT INTO bans (game, card) VALUES ('ham-nguc', 'hero:rog');
