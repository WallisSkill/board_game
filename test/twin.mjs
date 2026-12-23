// A room that sleeps comes back from storage: its game is then a copy, whose messages are plain objects and whose
// cards are no longer the very objects of the rule tables. Loaded before a simulation, this plays every step on
// the game and on such a copy, with the same luck and the same time, and wants the same outcome.
// Run: node --import ./test/twin.mjs test/meo-min.sim.mjs
import { registerHooks } from 'node:module';

registerHooks({
  resolve(spec, ctx, next) {
    const r = next(spec, ctx);
    return /(\/games\/(colors|mien-tay|meo-min|werewolf|dungeon|coup|ca-ngua|ty-phu|dung-vao)|\/src\/pha-an)\.js$/.test(r.url) && /\/test\//.test(ctx.parentURL || '') ? { ...r, url: r.url + '?twin' } : r;
  },
  load(url, ctx, next) {
    if (!url.endsWith('?twin')) return next(url, ctx);
    const real = JSON.stringify(url.slice(0, -5));
    return { format: 'module', shortCircuit: true, source: `export * from ${real}; import * as R from ${real}; export const act = twin(R, 'act'), tick = twin(R, 'tick');` };
  },
});

let steps = 0;
globalThis.twin = (R, f) => R[f] && ((g, ...a) => {
  const { random } = Math, { now } = Date;
  const at = now(), seed = random() * 2 ** 32;
  const run = (game) => {
    let s = seed;
    Math.random = () => ((s = (s * 1664525 + 1013904223) % 2 ** 32) / 2 ** 32);
    Date.now = () => at;
    try {
      return { r: R[f](game, ...a) };
    } catch (e) {
      return { e };
    } finally {
      Math.random = random;
      Date.now = now;
    }
  };
  const all = (game, o) => JSON.stringify([o.r, o.e && (o.e.msg || String(o.e)), game, ...(g.ps || g.players).map((p) => R.view(game, p.id))]);
  const copy = structuredClone(g), slept = run(copy), awake = run(g);
  const [x, y] = [all(copy, slept), all(g, awake)];
  if (x !== y) {
    const i = [...x].findIndex((c, k) => c !== y[k]);
    console.error(`A game that slept plays on differently (${f} ${JSON.stringify(a)}):\n  slept ${x.slice(i - 80, i + 80)}\n  awake ${y.slice(i - 80, i + 80)}`);
    process.exit(1);
  }
  steps++;
  if (awake.e) throw awake.e;
  return awake.r;
});
process.on('exit', (code) => code || console.log(`OK: ${steps} steps came out the same after sleeping`));
