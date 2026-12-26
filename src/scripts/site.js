// Shared behaviour for every page: theme, progress stamps, copy buttons, quizzes,
// the hero card deck, drawers, and loading the interactive widgets a page needs.
import { QUIZ } from './quizzes.js';
import { $, $$, esc } from './util.js';

const root = document.documentElement;
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- theme ----
const tg = $('#theme');
const setLabel = () => tg && tg.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
setLabel();
tg && tg.addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = t;
  try { localStorage.setItem('cc-theme', t); } catch (e) {}
  const m = $('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#331e10' : '#8a5530';
  setLabel();
});

// ---- progress ----
const KEY = 'cc-done';
let done = new Set(store.get(KEY, []));
function sync() {
  $$('.done[data-m]').forEach((b) => {
    const on = done.has(b.dataset.m);
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? (b.closest('.lfoot') ? 'Stamped done ✓' : 'Done ✓') : (b.closest('.lfoot') ? 'Stamp it done' : 'Mark done');
    const m = b.closest('.mod'); if (m) m.classList.toggle('is-done', on);
  });
  $$('.prog[data-t]').forEach((p) => {
    const d = p.closest('.drawer'); const ids = $$('.mod', d).map((m) => m.id.slice(2));
    const n = ids.filter((id) => done.has(id)).length;
    $('.pt', p).textContent = `${n} of ${ids.length} done`;
    $('.bar i', p).style.width = (100 * n / ids.length) + '%';
  });
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('.done[data-m]'); if (!b) return;
  const id = b.dataset.m; done.has(id) ? done.delete(id) : done.add(id);
  store.set(KEY, [...done]); sync();
});
window.addEventListener('storage', (e) => { if (e.key === KEY) { done = new Set(store.get(KEY, [])); sync(); } });
sync();

// ---- drawers: open on links to a card, open/close all ----
function reveal(hash, smooth) {
  if (!hash || hash.length < 2) return;
  const el = document.getElementById(decodeURIComponent(hash.slice(1))); if (!el) return;
  const d = el.closest('details.drawer') || (el.matches('details.drawer') ? el : null);
  if (d && !d.open) d.open = true;
  if (el.classList.contains('mod')) {
    requestAnimationFrame(() => { el.scrollIntoView({ behavior: smooth && !calm ? 'smooth' : 'auto', block: 'center' }); el.classList.remove('fresh'); void el.offsetWidth; el.classList.add('fresh'); });
  } else if (d) requestAnimationFrame(() => d.scrollIntoView({ behavior: smooth && !calm ? 'smooth' : 'auto', block: 'start' }));
}
if ($('.cabinet')) {
  reveal(location.hash, false);
  window.addEventListener('hashchange', () => reveal(location.hash, true));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const h = a.getAttribute('href'); if (h.length < 2) return;
    if (document.getElementById(h.slice(1))) { e.preventDefault(); history.pushState(null, '', h); reveal(h, true); }
  });
  $('#openall') && $('#openall').addEventListener('click', () => $$('details.drawer').forEach((d) => (d.open = true)));
  $('#closeall') && $('#closeall').addEventListener('click', () => $$('details.drawer').forEach((d) => (d.open = false)));
}

// ---- copy buttons on code blocks ----
$$('pre.astro-code').forEach((pre) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'copy'; b.textContent = 'Copy';
  b.addEventListener('click', () => {
    const ok = () => { b.textContent = 'Copied'; setTimeout(() => (b.textContent = 'Copy'), 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText($('code', pre).innerText).then(ok, () => {});
  });
  pre.appendChild(b);
});

// ---- quizzes ----
$$('.quiz[data-q], .quiz[data-json]').forEach((el) => {
  const qs = el.dataset.json ? JSON.parse(el.dataset.json) : QUIZ[el.dataset.q]; if (!qs) return;
  let right = 0, answered = 0;
  el.innerHTML = qs.map((q, i) => `<div class="qq" data-i="${i}"><p class="q"><span class="qn">Q${i + 1}.</span>${esc(q[0])}</p><div class="opts">${q[1].map((o, j) => `<button type="button" data-j="${j}">${esc(o)}</button>`).join('')}</div><p class="fb" aria-live="polite"></p></div>`).join('') + '<p class="qscore" aria-live="polite"></p>';
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.opts button'); if (!b || b.disabled) return;
    const box = b.closest('.qq'), q = qs[+box.dataset.i], j = +b.dataset.j;
    $$('button', box).forEach((x, k) => { x.disabled = true; if (k === q[2]) x.classList.add('right'); });
    if (j !== q[2]) b.classList.add('wrong'); else right++;
    answered++;
    $('.fb', box).innerHTML = `<b>${j === q[2] ? 'Right.' : 'Not quite.'}</b> ${esc(q[3])}`;
    if (answered === qs.length) $('.qscore', el).textContent = `You got ${right} of ${qs.length}.` + (right === qs.length ? ' Every one. Stamp the card.' : ' Read the explanations and try the challenges.');
  });
});

// ---- hero deck: a query typed on a card, then the result slip and a stamp ----
const deck = $('#deck');
if (deck) {
  const CARDS = [
    { lang: 'MySQL', code: 'SELECT title, year\nFROM books\nWHERE year < 1920\nORDER BY year;', head: ['title', 'year'], rows: [['Beowulf', 1000], ['Pride and Prejudice', 1813], ["Sultana's Dream", 1905], ['Gitanjali', 1910], ['The Home and the World', 1916]], stamp: '5 ROWS' },
    { lang: 'PostgreSQL', code: 'SELECT m.name, count(*) AS loans\nFROM loans l\nJOIN members m ON m.id = l.member_id\nGROUP BY m.name\nORDER BY loans DESC, m.name LIMIT 3;', head: ['name', 'loans'], rows: [['Ayesha Rahman', 4], ['Maya Chowdhury', 3], ['Nusrat Jahan', 3]], stamp: '3 ROWS' },
    { lang: 'MongoDB', code: 'db.loans.aggregate([\n  { $match: { returned: null } },\n  { $group: { _id: "$member.city",\n              out: { $sum: 1 } } }\n])', head: ['_id', 'out'], rows: [['"Dhaka"', 4], ['"Chattogram"', 2], ['"Sylhet"', 1]], stamp: '3 DOCS' },
    { lang: 'Redis', code: 'ZREVRANGE most_borrowed 0 2 WITHSCORES', head: ['member', 'score'], rows: [['One Hundred Years of Solitude', 3], ['A Wizard of Earthsea', 2], ['Things Fall Apart', 1]], stamp: '3 ITEMS' },
    { lang: 'Neo4j Cypher', code: "MATCH (m:Member)-[:BORROWED]->(:Book)\n      <-[:BORROWED]-(o:Member)\nWHERE m.name = 'Rafi Ahmed'\nRETURN DISTINCT o.name;", head: ['o.name'], rows: [['Ayesha Rahman'], ['Nusrat Jahan']], stamp: '2 ROWS' },
  ];
  const KW = /\b(SELECT|FROM|WHERE|ORDER BY|GROUP BY|JOIN|ON|AS|LIMIT|DESC|MATCH|RETURN|DISTINCT|AND|ZREVRANGE|WITHSCORES|db)\b|(\$[a-z]+)/g;
  const paint = (s) => esc(s).replace(KW, '<span class="kw">$&</span>');
  const typed = $('.typed', deck), slip = $('.slip', deck), tbl = $('table', slip), st = $('.stampx', slip), lang = $('.lang', deck), no = $('.no', deck);
  let ci = 0, timer;
  const show = (c) => {
    tbl.innerHTML = `<thead><tr>${c.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${c.rows.map((r) => `<tr>${r.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody>`;
    st.textContent = c.stamp; slip.classList.add('show');
    setTimeout(() => st.classList.add('on'), 450);
  };
  const run = () => {
    const c = CARDS[ci]; lang.textContent = c.lang; no.textContent = `Card ${ci + 1} of ${CARDS.length}`;
    slip.classList.remove('show'); st.classList.remove('on');
    if (calm) { typed.innerHTML = paint(c.code); show(c); timer = setTimeout(next, 6000); return; }
    let i = 0;
    const step = () => {
      i += c.code[i] === ' ' ? 2 : 1;
      typed.innerHTML = paint(c.code.slice(0, i)) + '<span class="caret"></span>';
      if (i < c.code.length) timer = setTimeout(step, 28 + Math.random() * 40);
      else timer = setTimeout(() => { show(c); timer = setTimeout(next, 4200); }, 350);
    };
    step();
  };
  const next = () => { ci = (ci + 1) % CARDS.length; run(); };
  deck.addEventListener('click', () => { clearTimeout(timer); next(); });
  run();
}

// ---- widgets, loaded only on pages that use them ----
if ($('.sqlpg, .sqlch, .joinviz')) import('./sqlpg.js');
if ($('.mongopg, .mongoch, .pipeviz')) import('./mongopg.js');
if ($('.btree, .calc')) import('./btree.js');
if ($('.redispg, .redisch')) import('./redispg.js');
if ($('.jslab, .jsch')) import('./jslab.js');

// ---- videos: swap the thumbnail for YouTube's player only when pressed ----
$$('.video[data-yt]').forEach((v) => {
  const btn = $('.yt-face', v); if (!btn) return;
  btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube.com/embed/' + encodeURIComponent(v.dataset.yt) + '?autoplay=1&rel=0';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.title = btn.getAttribute('aria-label').replace(/^Play the video: /, '');
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    f.allowFullscreen = true;
    btn.replaceWith(f);
  });
});
