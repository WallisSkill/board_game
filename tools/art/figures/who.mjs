// The cultivators drawn by hand: what each looks like. Colours are linear light, 0 to 1.
// stuff: [colour, gloss, how sharp the gloss is, metal] by number: 0 - 1 skin 2 under the hair 3 robe 4 lining 5 metal 6 sash 7 stone 8 collar
//   9 second colour 10 pearl 11 shoes 12 under robe 13 umbrella. rim: the light from behind on either side, the colours of their glow.
const SILVER = [[0.8, 0.83, 0.95], 0.6, 40, 0.95], GOLD = [[1, 0.64, 0.16], 0.6, 40, 0.95], PEARL = [[1, 0.95, 0.88], 1, 60, 0], none = [[0, 0, 0], 0, 1, 0];
const skin = [[1, 0.74, 0.62], 0.1, 14, 0], cloth = (c, g = 0.1) => [c, g, 9, 0], gem = (c) => [c, 1.4, 90, 0];
const WHITE = { base: [0.86, 0.85, 0.94], deep: [0.36, 0.33, 0.52], shine: [0.5, 0.5, 0.6], gloss: 0.8 }, BLACK = { base: [0.036, 0.028, 0.042], deep: [0.008, 0.006, 0.011], shine: [0.42, 0.4, 0.52], gloss: 0.6, rim: 0.12 };
export const WHO = {
  'kiem-thanh': { pose: 'WAIST', sewn: 'cloud', eye: ['#152a86', '#3a78f0', '#a8e4ff'], brow: '#1a1420', lips: '#cf7f7a', mark: ['star', '#8a3cf0'], rim: [[0.5, 0.12, 1], [1, 0.08, 0.2]],
    hair: { ...WHITE, part: 0.03, back: 0, lift: 0.25, long: -0.12, front: 2, frontLong: 1.35, loose: 4, seed: 7 },
    stuff: [none, skin, cloth([0.4, 0.37, 0.52]), cloth([0.022, 0.019, 0.03]), cloth([0.12, 0.08, 0.2]), SILVER, cloth([0.05, 0.03, 0.09], 0.4), gem([0.5, 0.1, 1]), cloth([0.78, 0.77, 0.86]), gem([0.35, 0.8, 0.68]), PEARL, cloth([0.02, 0.018, 0.026], 0.3), cloth([0.14, 0.13, 0.17]), none] },
  'tan-nuong': { lady: true, pose: 'CLASP', worn: 'phoenix', sewn: 'flower', zoom: 0.78, mid: 0.87, eye: ['#1e0a10', '#6e3222', '#ffa860'], brow: '#2a1a20', lips: '#e0203a', mark: ['flower', '#e8202e', '#ffd24a'], rim: [[0.1, 0.8, 0.95], [1, 0.66, 0.14]],
    hair: { ...BLACK, part: 0, back: 0, lift: 0.1, long: -0.2, front: 1, frontLong: 1.1, loose: 0, knot: 0.9, knotZ: -0.2, seed: 11 },
    stuff: [none, skin, cloth([0.02, 0.012, 0.018]), cloth([0.62, 0.012, 0.025], 0.16), cloth([0.4, 0.01, 0.03]), GOLD, GOLD, gem([0.9, 0.02, 0.06]), gem([0.07, 0.55, 0.44]), gem([0.07, 0.55, 0.44]), PEARL, cloth([0.05, 0.01, 0.01]), cloth([1, 0.8, 0.56]), none] },
  'bang-diem': { pose: 'UMBRELLA', worn: 'tiara', sewn: 'cloud', zoom: 0.83, mid: 0.92, eye: ['#0a2a7a', '#1f8af8', '#a8f4ff'], brow: '#20202c', lips: '#d08a88', rim: [[0.08, 0.5, 1], [0.1, 0.75, 1]],
    hair: { ...WHITE, base: [0.84, 0.88, 0.96], deep: [0.3, 0.38, 0.56], part: 0.02, back: 1, lift: 0.3, long: -0.25, front: 1, frontLong: 1.25, loose: 4, knot: 0.85, knotZ: -0.05, seed: 21 },
    stuff: [none, skin, cloth([0.4, 0.42, 0.55]), cloth([0.6, 0.65, 0.76], 0.16), cloth([0.12, 0.2, 0.42]), SILVER, cloth([0.4, 0.46, 0.6], 0.3), gem([0.06, 0.4, 1]), cloth([0.86, 0.88, 0.95]), gem([0.1, 0.5, 0.9]), PEARL, cloth([0.3, 0.33, 0.42], 0.3), cloth([0.36, 0.42, 0.56]), cloth([0.012, 0.03, 0.12], 0.5)] },
  'hoa-ma': { pose: 'HUSH', worn: 'spike', sewn: 'flame', zoom: 0.7, mid: 0.785, eye: ['#3a0408', '#e01a20', '#ff9a5a'], brow: '#1c0c0c', lips: '#d8706a', mark: ['flame', '#ff5a1a'], rim: [[1, 0.2, 0.03], [1, 0.45, 0.05]],
    hair: { base: [0.62, 0.012, 0.016], deep: [0.13, 0.002, 0.006], shine: [0.75, 0.22, 0.14], gloss: 0.7, rim: 0.25, part: -0.12, back: 1, lift: 0.95, long: 0.35, front: 3, frontLong: 0.95, loose: 7, curl: 1.4, wild: 0.35, seed: 33 },
    stuff: [none, skin, cloth([0.1, 0.004, 0.008]), cloth([0.03, 0.022, 0.018]), cloth([0.3, 0.02, 0.015]), GOLD, cloth([0.05, 0.03, 0.02], 0.4), gem([1, 0.08, 0.02]), cloth([0.055, 0.045, 0.04]), GOLD, PEARL, cloth([0.02, 0.014, 0.012], 0.3), cloth([0.09, 0.075, 0.07]), none] },
  'lam-diep': { lady: true, pose: 'FAN', worn: 'butterfly', sewn: 'lily', zoom: 0.72, mid: 0.8, eye: ['#161018', '#5a4a52', '#c8b8c0'], brow: '#2a2024', lips: '#e0445a', mark: ['drop', '#e8506a'], rim: [[0.2, 0.55, 1], [0.7, 0.85, 1]],
    hair: { ...BLACK, part: -0.06, back: 0, lift: 0.2, long: -0.25, front: 1, frontLong: 1.3, loose: 2, knot: 0.95, knotZ: -0.12, seed: 45 },
    stuff: [none, skin, cloth([0.02, 0.012, 0.018]), cloth([0.66, 0.78, 0.92], 0.18), cloth([0.2, 0.42, 0.78]), SILVER, cloth([0.12, 0.34, 0.74], 0.3), gem([0.08, 0.35, 1]), cloth([0.16, 0.4, 0.8]), gem([0.14, 0.42, 0.95]), PEARL, cloth([0.3, 0.4, 0.6]), cloth([0.88, 0.92, 0.98]), none] },
};
