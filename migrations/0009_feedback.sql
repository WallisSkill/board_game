-- What players write to the owner of the site (src/feedback.js).
-- user: the account, NULL for somebody not signed in. src: for those only, a few letters of a hash of their address and
-- the day, to count how much one sends; wiped a day later. device: the browser and the size of the screen, for finding faults.
-- done: when the owner was finished with it (ms), 0 not yet.
CREATE TABLE feedback (
  id INTEGER PRIMARY KEY,
  at INTEGER NOT NULL,
  user TEXT,
  src TEXT,
  kind TEXT NOT NULL,
  game TEXT,
  text TEXT NOT NULL,
  device TEXT,
  done INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX feedback_at ON feedback (at);
CREATE INDEX feedback_user ON feedback (user, at);
