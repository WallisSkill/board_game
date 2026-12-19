-- What the owner of the site has done to somebody's account by hand, for trying things out (src/tools.js). Coins, VIP and bans
-- have lists of their own (grants, vip_orders, sanctions). what: 'give', 'take', 'wear', 'streak', 'elo', 'day' or 'leave'.
CREATE TABLE tools_log (
  id INTEGER PRIMARY KEY,
  user TEXT NOT NULL,
  what TEXT NOT NULL,
  detail TEXT,
  at INTEGER NOT NULL
);
CREATE INDEX tools_log_user ON tools_log (user, id DESC);
