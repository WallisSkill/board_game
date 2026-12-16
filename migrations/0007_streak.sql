-- Checking in day after day (public/streak.js, src/purse.js): one row per player who ever has.
-- n: how long the streak is, counted up to last. best: the longest ever. last: the last day in (days since 1970 in
-- Vietnam). ice: freezes held, 0 or 1. match: the game that checked in last, so that only it is paid for that.
CREATE TABLE streaks (
  user TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  best INTEGER NOT NULL,
  last INTEGER NOT NULL,
  ice INTEGER NOT NULL DEFAULT 0,
  match TEXT
) WITHOUT ROWID;
