-- VIP: a month of supporting the site, paid with real money through payOS (src/vip.js, public/vip.js). Nothing of it
-- makes anybody stronger in a game or moves a rating.

-- Until when somebody is VIP (ms), 0 never. Each payment adds its days from then, or from now when it has run out.
ALTER TABLE users ADD COLUMN vip INTEGER NOT NULL DEFAULT 0;

-- One row per payment asked for. code: the order number payOS knows it by. state: 'wait', 'paid' or 'cancel'.
-- link: payOS's id of the payment page. via: who said it was paid, 'payos' or 'admin'. ref: the bank's reference.
-- until: how long VIP ran once this was paid. No bank account, name or address is kept here.
CREATE TABLE vip_orders (
  code INTEGER PRIMARY KEY,
  user TEXT NOT NULL,
  amount INTEGER NOT NULL,
  days INTEGER NOT NULL,
  at INTEGER NOT NULL,
  state TEXT NOT NULL DEFAULT 'wait',
  link TEXT,
  paid INTEGER,
  via TEXT,
  ref TEXT,
  until INTEGER
);
CREATE INDEX vip_orders_mine ON vip_orders (user, at DESC);
CREATE INDEX vip_orders_state ON vip_orders (state, at DESC);
