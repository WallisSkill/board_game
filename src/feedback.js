// What players write to the owner of the site, and the owner reading it (migrations/0009_feedback.sql).
import { m as say } from '../public/i18n.js';
import { codeOf } from './friends.js';
import { KINDS, MOST, LEAST, SPANS } from '../public/feedback-kinds.js';

const DAY = 864e5, PAGE = 30;
const EACH = 8; // from one account, or one address that is not signed in, in a day
const GUESTS = 200; // from everybody not signed in, in a day: somebody with many addresses cannot fill the table
const no = (msg) => {
  throw Object.assign(new Error(String(msg)), { msg });
};
const clean = (s) => String(s ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

// POST /api/feedback { kind, game, text, device }. user: their account or null. src: see the table; only without an account.
export async function write(env, GAMES, user, src, { kind, game, text, device }, now = Date.now()) {
  if (!KINDS.includes(kind)) no(say('Hãy chọn loại góp ý.'));
  text = clean(text);
  if (text.length < LEAST) no(say('Viết thêm một chút để mình hiểu nhé.'));
  if (text.length > MOST) no(say`Góp ý dài tối đa ${MOST} chữ.`);
  const day = now - DAY;
  const [mine, guests] = await env.DB.batch([
    env.DB.prepare(`SELECT COUNT(*) AS n FROM feedback WHERE ${user ? 'user' : 'src'} = ? AND at > ?`).bind(user ? user.id : src, day),
    env.DB.prepare('SELECT COUNT(*) AS n FROM feedback WHERE user IS NULL AND at > ?').bind(day),
    env.DB.prepare('UPDATE feedback SET src = NULL WHERE src IS NOT NULL AND at <= ?').bind(day),
  ]);
  if (mine.results[0].n >= EACH || (!user && guests.results[0].n >= GUESTS)) no(say('Hôm nay bạn gửi nhiều rồi, mai gửi tiếp nhé.'));
  await env.DB.prepare('INSERT INTO feedback (at, user, src, kind, game, text, device) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(now, user?.id || null, user ? null : src, kind, Object.hasOwn(GAMES, game || '') ? game : null, text, clean(device).slice(0, 300) || null).run();
  return { ok: true };
}

export const unread = async (env) => (await env.DB.prepare('SELECT COUNT(*) AS n FROM feedback WHERE done = 0').first()).n;

// GET /api/admin/feedback ?kind &game ('-': about no game) &state ('new', 'done' or all) &days &q &before (an id: what comes after that one).
// list: the latest first. kinds, games: how many are new and finished with, each counted with all the other filters on.
export async function read(env, GAMES, ask, now = Date.now()) {
  const days = SPANS.includes(+ask.days) ? +ask.days : 0, q = String(ask.q || '').trim().slice(0, 50), before = +ask.before || 0;
  const all = {
    days: days && ['f.at > ?', now - days * DAY],
    q: q && ["(instr(lower(f.text), lower(?1)) OR f.text LIKE ?2 ESCAPE '\\' OR instr(lower(u.name), lower(?1)) OR u.name LIKE ?2 ESCAPE '\\' OR u.code = upper(?1))"],
    kind: KINDS.includes(ask.kind) && ['f.kind = ?', ask.kind],
    game: (ask.game === '-' && ['f.game IS NULL']) || (Object.hasOwn(GAMES, ask.game || '') && ['f.game = ?', ask.game]),
    state: (ask.state === 'new' && ['f.done = 0']) || (ask.state === 'done' && ['f.done > 0']),
    before: before && ['f.id < ?', before],
  };
  const find = (what, skip, tail) => {
    const on = Object.entries(all).filter(([k, v]) => v && !skip.includes(k)).map(([, v]) => v), bind = [q, `%${q.replace(/[\\%_]/g, '\\$&')}%`];
    const where = on.map(([sql, ...v]) => (v.length ? sql.replace('?', `?${bind.push(v[0])}`) : sql)).join(' AND ');
    // ?1 and ?2 are the words looked for; named once so that they are always there to bind
    return env.DB.prepare(`SELECT ${what} FROM feedback f LEFT JOIN users u ON u.id = f.user WHERE ?1 = ?1 AND ?2 = ?2${where && ' AND ' + where} ${tail}`).bind(...bind);
  };
  const count = 'SUM(f.done = 0) AS fresh, SUM(f.done > 0) AS done';
  const [list, kinds, games] = await env.DB.batch([
    find('f.id, f.at, f.kind, f.game, f.text, f.device, f.done, u.name, u.id AS user, u.code', [], `ORDER BY f.id DESC LIMIT ${PAGE + 1}`),
    find(`f.kind AS of, ${count}`, ['kind', 'state', 'before'], 'GROUP BY f.kind'),
    find(`COALESCE(f.game, '-') AS of, ${count}`, ['game', 'state', 'before'], 'GROUP BY f.game'),
  ]);
  const rows = [];
  for (const { user, code, ...x } of list.results.slice(0, PAGE)) rows.push({ ...x, k: user && (code || (await codeOf(env, { id: user, code }))) });
  return { list: rows, more: list.results.length > PAGE, kinds: kinds.results, games: games.results, unread: await unread(env) };
}

// POST /api/admin/feedback { id, done }: finished with it, or not after all.
export async function mark(env, { id, done }, now = Date.now()) {
  await env.DB.prepare('UPDATE feedback SET done = ? WHERE id = ?').bind(done ? now : 0, Number.isInteger(id) ? id : 0).run();
  return { unread: await unread(env) };
}
