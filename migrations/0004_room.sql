-- The room somebody last sat down in, so that they can go on from another phone or computer and cannot sit in two games
-- at once. Only a hint: whether they still sit there is for the room itself to say (Room.holds in src/worker.js).
ALTER TABLE users ADD COLUMN room TEXT;
