-- Seasons, coins and things to wear (src/season.js, src/purse.js).

-- The last row is the season being played. Opening the next one is what ends it, so it can only end once.
CREATE TABLE seasons (
  n INTEGER PRIMARY KEY,
  start INTEGER NOT NULL,
  until INTEGER NOT NULL
);
INSERT INTO seasons (n, start, until) VALUES (1, CAST(strftime('%s', 'now') AS INTEGER) * 1000, (CAST(strftime('%s', 'now') AS INTEGER) + 42 * 86400) * 1000);

-- This season only: the highest rating somebody has reached on this ladder, and their matches.
ALTER TABLE ratings ADD COLUMN peak INTEGER;
ALTER TABLE ratings ADD COLUMN sgames INTEGER NOT NULL DEFAULT 0;
ALTER TABLE ratings ADD COLUMN swins INTEGER NOT NULL DEFAULT 0;

-- How a season ended: one row per person and game. ladder: the one of that game they got highest on, elo: how high.
CREATE TABLE season_ranks (
  season INTEGER NOT NULL,
  game TEXT NOT NULL,
  place INTEGER NOT NULL,
  user TEXT NOT NULL,
  ladder TEXT NOT NULL,
  elo INTEGER NOT NULL,
  games INTEGER NOT NULL,
  wins INTEGER NOT NULL,
  tier TEXT NOT NULL,
  coins INTEGER NOT NULL,
  title INTEGER NOT NULL DEFAULT 0, -- 1 to 3: which title it brought
  PRIMARY KEY (season, game, place)
) WITHOUT ROWID;
CREATE INDEX season_ranks_mine ON season_ranks (user, season);

-- Coins are never negative: the database itself refuses to sell to somebody who cannot pay.
-- wear: what they have on, as JSON { slot: item } (public/cosmetics.js).
ALTER TABLE users ADD COLUMN coins INTEGER NOT NULL DEFAULT 0 CHECK (coins >= 0);
ALTER TABLE users ADD COLUMN wear TEXT;

CREATE TABLE owned (
  user TEXT NOT NULL,
  item TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (user, item)
) WITHOUT ROWID;

-- What a finished game brought somebody, kept for a few days: for the limit of the day, for playing with the same
-- people over and over, and for the daily quests, whose progress is counted from these rows.
-- day: days since 1970 in Vietnam. mates: the accounts they played with. did: what they did in it, as JSON.
CREATE TABLE pays (
  user TEXT NOT NULL,
  day INTEGER NOT NULL,
  match TEXT NOT NULL,
  game TEXT NOT NULL,
  won INTEGER NOT NULL,
  coins INTEGER NOT NULL,
  bonus INTEGER NOT NULL,
  mates TEXT NOT NULL,
  did TEXT NOT NULL,
  PRIMARY KEY (user, match)
) WITHOUT ROWID;

-- Coins the owner of the site has given or taken by hand (the page #quan-tri).
CREATE TABLE grants (
  id INTEGER PRIMARY KEY,
  user TEXT NOT NULL,
  coins INTEGER NOT NULL,
  at INTEGER NOT NULL
);
