// The sizes a leaning board needs (public/table3d.css). Usage: node tools/tilt.mjs <tilt in degrees> <stretch> [room above for the figures] [frame]
const [t, k, over = 0.08, frame = 0.02] = process.argv.slice(2).map(Number), far = 2.4; // far: the perspective, in widths of the board
const half = (0.5 + frame) * k, a = (t * Math.PI) / 180, z = half * Math.sin(a), y = half * Math.cos(a), near = far / (far - z);
const ft = (y * far) / (far + z) + over, r = (n) => +n.toFixed(3);
console.log(`--t:${t}deg;--k:${k};--fw:${r((1 + 2 * frame) * near)};--ft:${r(ft)};--fh:${r(ft + y * near + 0.04)}`);
