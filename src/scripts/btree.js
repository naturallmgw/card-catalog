// A live B+ tree you can insert into, search and range-scan, plus a calculator for tree height.
import { $, $$, esc } from './util.js';

const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
let uid = 0;
const leaf = (keys = []) => ({ id: ++uid, leaf: true, keys, next: null });
const inner = (keys, kids) => ({ id: ++uid, leaf: false, keys, kids });

class BPTree {
  constructor(max) { this.max = max; this.root = leaf(); }
  path(k) { const p = [this.root]; let n = this.root; while (!n.leaf) { let i = 0; while (i < n.keys.length && k >= n.keys[i]) i++; n = n.kids[i]; p.push(n); } return p; }
  has(k) { return this.path(k).at(-1).keys.includes(k); }
  insert(k) {
    const p = this.path(k), lf = p.at(-1), log = [], splits = [];
    if (lf.keys.includes(k)) return { dup: true, path: p, log: [`${k} is already in the tree. A unique index refuses duplicates.`], splits };
    lf.keys.push(k); lf.keys.sort((a, b) => a - b);
    log.push(`Put ${k} into the leaf page [${lf.keys.join(', ')}].`);
    let n = lf, depth = p.length - 1;
    while (n.keys.length > this.max) {
      const parent = depth > 0 ? p[depth - 1] : null;
      let up, right;
      if (n.leaf) {
        const mid = Math.ceil(n.keys.length / 2);
        right = leaf(n.keys.slice(mid)); n.keys = n.keys.slice(0, mid);
        right.next = n.next; n.next = right; up = right.keys[0];
        log.push(`That leaf is over its limit of ${this.max} keys, so it splits into [${n.keys.join(', ')}] and [${right.keys.join(', ')}]. A copy of ${up} goes up to the parent as a signpost.`);
      } else {
        const mid = Math.floor(n.keys.length / 2);
        up = n.keys[mid];
        right = inner(n.keys.slice(mid + 1), n.kids.slice(mid + 1));
        n.keys = n.keys.slice(0, mid); n.kids = n.kids.slice(0, mid + 1);
        log.push(`Now the inner page is too full too: it splits, and ${up} moves up a level.`);
      }
      splits.push(n.id, right.id);
      if (!parent) {
        this.root = inner([up], [n, right]); splits.push(this.root.id);
        log.push(`The root itself split, so there is a new root holding [${up}]. The tree is one level taller, and every leaf is still the same distance from the root.`);
        break;
      }
      const i = parent.kids.indexOf(n);
      parent.keys.splice(i, 0, up); parent.kids.splice(i + 1, 0, right);
      n = parent; depth--;
    }
    return { path: p, log, splits };
  }
  levels() { const L = []; let row = [this.root]; while (row.length) { L.push(row); row = row.flatMap((n) => (n.leaf ? [] : n.kids)); } return L; }
  leaves() { let n = this.root; while (!n.leaf) n = n.kids[0]; const out = []; while (n) { out.push(n); n = n.next; } return out; }
  keys() { return this.leaves().flatMap((l) => l.keys); }
}

const NS = 'http://www.w3.org/2000/svg';
function draw(svgBox, t, hl = {}) {
  const SW = 30, PAD = 8, GAP = 16, LH = 84, NH = 30;
  const w = t.max * SW + PAD * 2 - 10;
  const L = t.levels(), pos = new Map();
  const leaves = L.at(-1);
  leaves.forEach((n, i) => pos.set(n.id, { x: i * (w + GAP), y: (L.length - 1) * LH }));
  for (let d = L.length - 2; d >= 0; d--) L[d].forEach((n) => { const a = pos.get(n.kids[0].id).x, b = pos.get(n.kids.at(-1).id).x; pos.set(n.id, { x: (a + b) / 2, y: d * LH }); });
  const W = leaves.length * (w + GAP) - GAP, H = (L.length - 1) * LH + NH;
  let s = `<svg xmlns="${NS}" width="${Math.max(W + 20, 200)}" height="${H + 20}" viewBox="-10 -10 ${Math.max(W + 20, 200)} ${H + 20}" role="img" aria-label="B+ tree with ${L.length} level${L.length > 1 ? 's' : ''} and ${leaves.length} leaf page${leaves.length > 1 ? 's' : ''}">`;
  const slotX = (n, i) => pos.get(n.id).x + PAD - 5 + i * SW;
  // edges
  L.flat().forEach((n) => { if (n.leaf) return; const p = pos.get(n.id); n.kids.forEach((k, i) => { const c = pos.get(k.id); const x1 = slotX(n, i), y1 = p.y + NH, x2 = c.x + w / 2, y2 = c.y; s += `<path class="bt-edge" d="M${x1} ${y1} C ${x1} ${y1 + 26}, ${x2} ${y2 - 26}, ${x2} ${y2}"/>`; }); });
  // leaf links
  leaves.forEach((n, i) => { if (!n.next) return; const a = pos.get(n.id), y = a.y + NH / 2; const walk = hl.walk && hl.walk.has(n.id) && hl.walk.has(n.next.id); s += `<path class="bt-link${walk ? ' walk' : ''}" d="M${a.x + w + 1} ${y} L${a.x + w + GAP - 3} ${y}" marker-end="url(#ah)"/>`; });
  // nodes
  L.flat().forEach((n) => {
    const p = pos.get(n.id), cls = ['bt-node', n.leaf ? 'leaf' : '', hl.visit && hl.visit.has(n.id) ? 'visit' : '', hl.split && hl.split.has(n.id) ? 'split' : ''].join(' ');
    s += `<g class="${cls}" transform="translate(${p.x} ${p.y})"><rect width="${w}" height="${NH}"/>`;
    for (let i = 0; i < t.max; i++) {
      const k = n.keys[i];
      if (i > 0) s += `<line class="div" x1="${PAD - 5 + i * SW}" y1="5" x2="${PAD - 5 + i * SW}" y2="${NH - 5}"/>`;
      if (k !== undefined) {
        if (hl.hit && hl.hit.has(`${n.id}:${k}`)) s += `<rect class="hit" x="${PAD - 3 + i * SW}" y="4" width="${SW - 4}" height="${NH - 8}" rx="3"/>`;
        s += `<text x="${PAD - 5 + i * SW + SW / 2}" y="${NH / 2 + 5}" text-anchor="middle">${k}</text>`;
      }
    }
    s += '</g>';
  });
  s += `<defs><marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="currentColor" style="color:var(--tc)"/></marker></defs></svg>`;
  svgBox.innerHTML = s;
}

$$('.btree').forEach((el) => {
  el.classList.add('wg', 'wide');
  el.innerHTML = `<div class="wg-h"><span><b>A live B+ tree</b></span><span>each box is one page on disk</span></div>
<div class="bt-ctl">
  <label>Key <input type="number" class="k" value="40" min="0" max="999" aria-label="Key"></label>
  <button type="button" class="tool go ins">Insert</button><button type="button" class="tool srch">Search</button>
  <span class="sep"></span>
  <label>From <input type="number" class="ra" value="20" aria-label="Range from"></label><label>to <input type="number" class="rb" value="50" aria-label="Range to"></label>
  <button type="button" class="tool rng">Range scan</button>
  <span class="sep"></span>
  <button type="button" class="tool rnd">10 random keys</button><button type="button" class="tool seq">10 keys in order</button>
  <label>Keys per page <select class="mx"><option>3</option><option selected>4</option><option>5</option></select></label>
  <button type="button" class="tool rst">Reset</button>
</div>
<div class="bt-view"></div>
<div class="bt-stats"><span>Keys <b class="s-k"></b></span><span>Levels <b class="s-h"></b></span><span>Pages <b class="s-p"></b></span><span>Last operation read <b class="s-r">0</b> pages</span><span>A full scan reads <b class="s-f"></b> leaf pages</span></div>
<ol class="bt-log" aria-live="polite"></ol>`;
  const view = $('.bt-view', el), logEl = $('.bt-log', el);
  const START = [5, 12, 18, 23, 31, 37, 42, 47, 55, 61, 68, 74, 80, 88, 93];
  let t, busy = false, timers = [];
  const stats = (reads) => {
    $('.s-k', el).textContent = t.keys().length; $('.s-h', el).textContent = t.levels().length;
    $('.s-p', el).textContent = t.levels().flat().length; $('.s-f', el).textContent = t.leaves().length;
    if (reads !== undefined) $('.s-r', el).textContent = reads;
  };
  const log = (lines) => { logEl.innerHTML = lines.map((l, i) => `<li${i === lines.length - 1 ? ' class="lst"' : ''}>${l}</li>`).join(''); logEl.scrollTop = logEl.scrollHeight; };
  const lock = (on) => { busy = on; $$('.bt-ctl button, .bt-ctl select', el).forEach((b) => (b.disabled = on)); };
  const build = (keys, max) => { t = new BPTree(max); keys.forEach((k) => t.insert(k)); draw(view, t); stats(0); };
  const animate = (frames, done) => {
    timers.forEach(clearTimeout); timers = [];
    if (calm) { const f = frames.at(-1); f(); done && done(); return; }
    lock(true);
    frames.forEach((f, i) => timers.push(setTimeout(() => { f(); if (i === frames.length - 1) { lock(false); done && done(); } }, i * 520)));
  };
  const descend = (k, verb) => {
    const p = t.path(k), lines = [], frames = [];
    p.forEach((n, i) => {
      if (n.leaf) lines.push(`Read leaf page [${n.keys.join(', ')}].`);
      else { let j = 0; while (j < n.keys.length && k >= n.keys[j]) j++; lines.push(`Read ${i ? 'inner' : 'root'} page [${n.keys.join(', ')}]: ${k} ${j === 0 ? `is below ${n.keys[0]}, so go left` : j === n.keys.length ? `is at least ${n.keys.at(-1)}, so go right` : `is between ${n.keys[j - 1]} and ${n.keys[j]}, so take that branch`}.`); }
      const vis = new Set(p.slice(0, i + 1).map((x) => x.id)), ln = lines.slice();
      frames.push(() => { draw(view, t, { visit: vis }); log([`${verb} ${k}:`, ...ln]); stats(i + 1); });
    });
    return { p, lines, frames };
  };
  const key = () => { const v = parseInt($('.k', el).value, 10); return Number.isFinite(v) ? Math.max(0, Math.min(999, v)) : null; };

  $('.srch', el).onclick = () => {
    const k = key(); if (k === null) return;
    const { p, lines, frames } = descend(k, 'Search for');
    const lf = p.at(-1), found = lf.keys.includes(k);
    frames.push(() => { draw(view, t, { visit: new Set(p.map((x) => x.id)), hit: new Set(found ? [`${lf.id}:${k}`] : []) }); log([`Search for ${k}:`, ...lines, found ? `Found ${k} after reading ${p.length} page${p.length > 1 ? 's' : ''}. In a real index the leaf entry also points at the row.` : `${k} isn't in the leaf, so it isn't in the table. That took ${p.length} page reads, not a scan of all ${t.leaves().length} leaves.`]); stats(p.length); });
    animate(frames);
  };
  $('.ins', el).onclick = () => {
    const k = key(); if (k === null) return;
    if (t.has(k)) { log([`${k} is already in the tree. A unique index refuses duplicates.`]); return; }
    // animate the descent on the current tree first, then insert
    const d = descend(k, 'Insert');
    d.frames.push(() => {
      const r = t.insert(k);
      draw(view, t, { split: new Set(r.splits), visit: r.splits.length ? new Set() : new Set([t.path(k).at(-1).id]), hit: new Set([`${t.path(k).at(-1).id}:${k}`]) });
      log([`Insert ${k}:`, ...d.lines, ...r.log]); stats(r.path.length);
    });
    animate(d.frames, () => { $('.k', el).value = Math.floor(Math.random() * 99) + 1; });
  };
  $('.rng', el).onclick = () => {
    let a = parseInt($('.ra', el).value, 10), b = parseInt($('.rb', el).value, 10);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return; if (a > b) [a, b] = [b, a];
    const d = descend(a, `Range scan from ${a} to ${b}. First find`);
    let lf = d.p.at(-1); const walk = new Set([lf.id]), hit = new Set(), lines = d.lines.slice(); let reads = d.p.length, got = [];
    const step = () => {
      lf.keys.forEach((x) => { if (x >= a && x <= b) { hit.add(`${lf.id}:${x}`); got.push(x); } });
      return lf.keys.length && lf.keys.at(-1) > b;
    };
    let stop = step();
    while (!stop && lf.next) { lf = lf.next; walk.add(lf.id); reads++; lines.push(`Follow the link to the next leaf [${lf.keys.join(', ')}].`); stop = step(); }
    d.frames.push(() => { draw(view, t, { visit: new Set(d.p.map((x) => x.id)), walk, hit }); log([`Range scan from ${a} to ${b}:`, ...lines, `Found ${got.length} key${got.length === 1 ? '' : 's'} (${got.join(', ') || 'none'}) by reading ${reads} pages. The leaves are linked in order, so a range never goes back up the tree.`]); stats(reads); });
    animate(d.frames);
  };
  const many = (gen, label) => {
    const ks = []; let tries = 0;
    while (ks.length < 10 && tries++ < 500) { const k = gen(); if (k <= 999 && !t.has(k) && !ks.includes(k)) ks.push(k); }
    let splits = 0; ks.forEach((k) => { splits += t.insert(k).splits.length ? 1 : 0; });
    draw(view, t); stats();
    log([`${label}: inserted ${ks.join(', ')}.`, `${splits} of those inserts split a page. The tree now has ${t.levels().length} level${t.levels().length > 1 ? 's' : ''} and ${t.leaves().length} leaf pages.`]);
  };
  $('.rnd', el).onclick = () => many(() => Math.floor(Math.random() * 999) + 1, '10 random keys');
  $('.seq', el).onclick = () => { let m = Math.max(0, ...t.keys()); many(() => (m += 1 + Math.floor(Math.random() * 3)), '10 keys in increasing order'); };
  $('.mx', el).onchange = () => { build(t.keys(), +$('.mx', el).value); log([`Rebuilt the same keys with up to ${t.max} keys per page. More keys per page means fewer levels: real databases fit hundreds of keys in one page.`]); };
  $('.rst', el).onclick = () => { build(START, +$('.mx', el).value); log(['Reset to 15 keys.']); };
  $(".k", el).addEventListener('keydown', (e) => { if (e.key === 'Enter' && !busy) $('.ins', el).click(); });
  build(START, 4);
  log(['A B+ tree holding 15 keys, at most 4 per page. Try Search with 61, then Insert a few keys and watch pages split.']);
});

// ---------- height calculator ----------
const fmt = (n) => n >= 1e9 ? (n / 1e9).toFixed(n >= 1e10 ? 0 : 1).replace(/\.0$/, '') + ' billion' : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + ' million' : n.toLocaleString('en');
$$('.calc').forEach((el) => {
  el.classList.add('wg');
  el.innerHTML = `<div class="wg-h"><span><b>How tall is a real index?</b></span><span>rough numbers, InnoDB-style</span></div>
<div class="wg-b"><div>
  <label>Rows in the table <output class="o-n"></output><input type="range" class="n" min="3" max="10" step="0.25" value="7" aria-label="Rows in the table, as a power of ten"></label>
  <label>Key size <output class="o-k"></output><input type="range" class="ks" min="4" max="64" step="4" value="8" aria-label="Key size in bytes"></label>
  <label>Page size <output class="o-p"></output><input type="range" class="ps" min="0" max="2" step="1" value="2" aria-label="Page size"></label>
  <label>Row size <output class="o-r"></output><input type="range" class="rs" min="50" max="1000" step="50" value="200" aria-label="Row size in bytes"></label>
</div><div>
  <div class="big"><div><b class="h"></b><span>page reads to find one row with the index</span></div><div><b class="f"></b><span>page reads for a full table scan</span></div></div>
  <div class="bar2" aria-hidden="true"><i></i></div>
  <p class="ex"></p>
</div></div>`;
  const PS = [4096, 8192, 16384];
  const upd = () => {
    const n = Math.round(10 ** +$('.n', el).value), k = +$('.ks', el).value, ps = PS[+$('.ps', el).value], rs = +$('.rs', el).value;
    const fan = Math.floor((ps * 0.94) / (k + 6)), perLeaf = Math.max(1, Math.floor((ps * 0.9) / rs));
    const leaves = Math.ceil(n / perLeaf); let h = 1, cap = leaves; while (cap > 1) { cap = Math.ceil(cap / fan); h++; }
    $('.o-n', el).textContent = fmt(n); $('.o-k', el).textContent = k + ' bytes'; $('.o-p', el).textContent = ps / 1024 + ' KB'; $('.o-r', el).textContent = rs + ' bytes';
    $('.h', el).textContent = h; $('.f', el).textContent = fmt(leaves);
    $('.bar2 i', el).style.width = Math.max(1.5, 100 * Math.log10(h + 1) / Math.log10(leaves + 1)) + '%';
    $('.ex', el).innerHTML = `Each inner page holds about <b>${fan.toLocaleString('en')}</b> keys, so each level multiplies the reach by ${fan.toLocaleString('en')}. ${fmt(n)} rows fit in ${fmt(leaves)} leaf pages, and ${h - 1} level${h > 2 ? 's' : ''} of signposts above them find any row. The top levels are almost always in memory, so a lookup usually costs one or two disk reads.`;
  };
  $$('input', el).forEach((i) => i.addEventListener('input', upd));
  upd();
});
