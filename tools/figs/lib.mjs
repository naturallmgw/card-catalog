// Tiny SVG builder for the lesson figures. Colours come from the site's CSS variables
// (style attributes, so they follow the light and dark themes). Run: node tools/figs/build.mjs
const X = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const C = {
  ink: 'var(--ink)', ink2: 'var(--ink2)', mute: 'var(--mute)', paper: 'var(--paper)', paper2: 'var(--paper2)',
  acc: 'var(--tc)', rule: 'var(--rule)', brass: 'var(--brass)', ok: 'var(--stamp)', line: 'var(--line)', bg: 'var(--bg2)',
  s: 'var(--c-s)', m: 'var(--c-m)', d: 'var(--c-d)', x: 'var(--c-x)', k: 'var(--c-k)', p: 'var(--c-p)', f: 'var(--c-f)',
};
const col = (c) => (c && C[c]) || c || C.ink;
const MONO = "'Courier Prime', monospace", SANS = "'Public Sans', sans-serif";
export function svg(w, h, ...parts) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="${MONO}" font-size="13">${parts.flat(Infinity).join('')}</svg>\n`;
}
// text; \n makes extra lines
export function t(x, y, s, o = {}) {
  const { size = 13, a = 'middle', w = 400, c = 'ink', sans = false, lh = 1.25, it = false } = o;
  const lines = String(s).split('\n');
  const y0 = y - ((lines.length - 1) * size * lh) / 2;
  return lines.map((ln, i) => `<text xml:space="preserve" x="${x}" y="${(y0 + i * size * lh).toFixed(1)}" text-anchor="${a}" dominant-baseline="central" font-size="${size}" font-weight="${w}"${sans ? ` font-family="${SANS}"` : ''}${it ? ' font-style="italic"' : ''} style="fill:${col(c)}">${X(ln)}</text>`).join('');
}
export function rect(x, y, w, h, o = {}) {
  const { fill = 'paper', stroke = 'ink', sw = 1.5, r = 4, dash, op } = o;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" style="fill:${fill === 'none' ? 'none' : col(fill)};stroke:${stroke === 'none' ? 'none' : col(stroke)};stroke-width:${sw}${dash ? `;stroke-dasharray:${dash}` : ''}${op != null ? `;fill-opacity:${op}` : ''}"/>`;
}
// a box with centred label (and optional small sub-label underneath)
export function box(x, y, w, h, label = '', o = {}) {
  const { size = 13, w: wt = 700, c = 'ink', sub, subc = 'mute', subsize = 11, sans = false } = o;
  const out = [rect(x, y, w, h, o)];
  if (label !== '') out.push(t(x + w / 2, y + h / 2 - (sub ? subsize * 0.7 : 0), label, { size, w: wt, c, sans }));
  if (sub) out.push(t(x + w / 2, y + h / 2 + size * 0.75, sub, { size: subsize, c: subc, w: 400, sans }));
  return out.join('');
}
export function line(x1, y1, x2, y2, o = {}) {
  const { c = 'ink', sw = 1.5, dash } = o;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${col(c)};stroke-width:${sw}${dash ? `;stroke-dasharray:${dash}` : ''}"/>`;
}
function head(x2, y2, ang, c, s = 8) {
  const a1 = ang + Math.PI * 0.85, a2 = ang - Math.PI * 0.85;
  return `<polygon points="${x2},${y2} ${(x2 + s * Math.cos(a1)).toFixed(1)},${(y2 + s * Math.sin(a1)).toFixed(1)} ${(x2 + s * Math.cos(a2)).toFixed(1)},${(y2 + s * Math.sin(a2)).toFixed(1)}" style="fill:${col(c)}"/>`;
}
// straight arrow, optional label at the middle
export function ar(x1, y1, x2, y2, o = {}) {
  const { c = 'ink', sw = 1.5, dash, label, lc, ls = 11, both = false, ldy = -9, ldx = 0 } = o;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const out = [line(x1, y1, x2 - Math.cos(ang) * 4, y2 - Math.sin(ang) * 4, { c, sw, dash }), head(x2, y2, ang, c)];
  if (both) out.push(head(x1, y1, ang + Math.PI, c));
  if (label) out.push(t((x1 + x2) / 2 + ldx, (y1 + y2) / 2 + ldy, label, { size: ls, c: lc || c }));
  return out.join('');
}
// curved arrow through a control point
export function curve(x1, y1, cx, cy, x2, y2, o = {}) {
  const { c = 'ink', sw = 1.5, dash, label, lx, ly, ls = 11 } = o;
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const out = [`<path d="M${x1},${y1} Q${cx},${cy} ${x2},${y2}" style="fill:none;stroke:${col(c)};stroke-width:${sw}${dash ? `;stroke-dasharray:${dash}` : ''}"/>`, head(x2, y2, ang, c)];
  if (label) out.push(t(lx ?? cx, ly ?? cy, label, { size: ls, c }));
  return out.join('');
}
export function circ(cx, cy, r, label = '', o = {}) {
  const { fill = 'paper', stroke = 'ink', sw = 1.5, size = 13, c = 'ink', w = 700, dash } = o;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:${col(fill)};stroke:${col(stroke)};stroke-width:${sw}${dash ? `;stroke-dasharray:${dash}` : ''}"/>` + (label !== '' ? t(cx, cy, label, { size, c, w }) : '');
}
export function path(d, o = {}) {
  const { c = 'ink', sw = 1.5, fill = 'none', dash, op } = o;
  return `<path d="${d}" style="fill:${fill === 'none' ? 'none' : col(fill)};stroke:${c === 'none' ? 'none' : col(c)};stroke-width:${sw}${dash ? `;stroke-dasharray:${dash}` : ''}${op != null ? `;fill-opacity:${op}` : ''}"/>`;
}
// database cylinder
export function cyl(x, y, w, h, label = '', o = {}) {
  const { fill = 'paper2', stroke = 'ink', size = 13, sub } = o;
  const ry = Math.min(10, h / 6);
  return `<path d="M${x},${y + ry} v${h - 2 * ry} a${w / 2},${ry} 0 0 0 ${w},0 v-${h - 2 * ry}" style="fill:${col(fill)};stroke:${col(stroke)};stroke-width:1.5"/><ellipse cx="${x + w / 2}" cy="${y + ry}" rx="${w / 2}" ry="${ry}" style="fill:${col(fill)};stroke:${col(stroke)};stroke-width:1.5"/>` +
    (label ? t(x + w / 2, y + h / 2 + ry / 2 - (sub ? 6 : 0), label, { size, w: 700 }) : '') + (sub ? t(x + w / 2, y + h / 2 + ry / 2 + 10, sub, { size: 11, c: 'mute' }) : '');
}
// a small table: name band, header row, rows. widths = column widths. hl = { rowIndex: colour }
export function tbl(x, y, o) {
  const { name, cols, rows, widths, rh = 22, hl = {}, acc = 'acc', size = 12, strike = {}, nameW } = o;
  const W = widths.reduce((a, b) => a + b, 0);
  const out = [rect(x, y, W, rh * (rows.length + 1) + (name ? rh : 0), { fill: 'paper', stroke: 'ink', r: 3 })];
  let yy = y;
  if (name) { out.push(rect(x, y, W, rh, { fill: acc, stroke: 'ink', r: 3 }), t(x + 8, y + rh / 2, name, { a: 'start', size: size + 0.5, w: 700, c: 'paper' })); yy += rh; }
  out.push(rect(x, yy, W, rh, { fill: 'paper2', stroke: 'none', r: 0 }), line(x, yy + rh, x + W, yy + rh, { sw: 1.5 }));
  let xx = x;
  cols.forEach((c, i) => { out.push(t(xx + 6, yy + rh / 2, c, { a: 'start', size: size - 0.5, w: 700 })); xx += widths[i]; });
  rows.forEach((r, ri) => {
    const ry = yy + rh * (ri + 1);
    if (hl[ri]) out.push(rect(x + 1, ry + 1, W - 2, rh - 2, { fill: hl[ri], stroke: 'none', r: 0, op: 0.22 }));
    if (ri) out.push(line(x, ry, x + W, ry, { c: 'line', sw: 1 }));
    let cx = x;
    r.forEach((v, i) => { const isNull = v === null; out.push(t(cx + 6, ry + rh / 2, isNull ? 'NULL' : v, { a: 'start', size, c: isNull ? 'mute' : 'ink', it: isNull })); cx += widths[i]; });
    if (strike[ri]) out.push(line(x + 4, ry + rh / 2, x + W - 4, ry + rh / 2, { c: 'rule', sw: 2 }));
  });
  xx = x; widths.slice(0, -1).forEach((wd) => { xx += wd; out.push(line(xx, yy, xx, yy + rh * (rows.length + 1), { c: 'line', sw: 1 })); });
  return out.join('');
}
// a JSON-ish document card: lines of text, left aligned
export function doc(x, y, w, lines, o = {}) {
  const { lh = 17, size = 12, title, fill = 'paper', acc = 'acc', hl = {} } = o;
  const h = lines.length * lh + 14 + (title ? 22 : 0);
  const out = [rect(x, y, w, h, { fill, stroke: 'ink', r: 6 })];
  let yy = y + 7;
  if (title) { out.push(rect(x, y, w, 22, { fill: acc, stroke: 'ink', r: 6 }), t(x + 8, y + 11, title, { a: 'start', size: size + 0.5, w: 700, c: 'paper' })); yy += 22; }
  lines.forEach((ln, i) => {
    if (hl[i]) out.push(rect(x + 3, yy + i * lh, w - 6, lh, { fill: hl[i], stroke: 'none', r: 2, op: 0.22 }));
    out.push(t(x + 10, yy + i * lh + lh / 2, ln, { a: 'start', size }));
  });
  return out.join('');
}
export const H = (lines, lh = 17, title = false) => lines * lh + 14 + (title ? 22 : 0);
