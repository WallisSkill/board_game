// SVG in few letters, for what is painted on the figures (model.html).
export const P = (d, fill, line = 'none', sw = 1.8, more = '') => `<path d="${d}" fill="${fill}" stroke="${line}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
export const S = (d, line, sw = 2, more = '') => P(d, 'none', line, sw, more);
export const O = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
export const grad = (id, stops, dir = '0 0 0 1') => { const [a, b, c, d] = dir.split(' '); return `<linearGradient id="${id}" x1="${a}" y1="${b}" x2="${c}" y2="${d}">${stops.map(([o, col, op = 1]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${op}"/>`).join('')}</linearGradient>`; };
export const ball = (id, stops, c = '.42 .36 .7') => { const [x, y, r] = c.split(' '); return `<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}">${stops.map(([o, col, op = 1]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${op}"/>`).join('')}</radialGradient>`; };
