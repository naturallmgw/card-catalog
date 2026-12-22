// SQL playgrounds, auto-checked challenges and the join visualiser.
// SQL runs in real SQLite, compiled to WebAssembly (sql.js), entirely in the browser.
import initSqlJs from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url';
import { SQL_SETUP, EXTRA } from './library.js';
import { $, $$, esc, editorKeys, chNum } from './util.js';

let sqlPromise;
const getSQL = () => (sqlPromise ||= initSqlJs({ locateFile: () => wasmUrl }));



// o: { extra: 'big', setup: 'SQL…', blank: true }. Foreign keys are enforced, as in MySQL and PostgreSQL.
async function newDb(o = {}) {
  if (typeof o === 'string') o = { extra: o };
  const SQL = await getSQL();
  const db = new SQL.Database();
  if (!o.blank) db.exec(SQL_SETUP);
  if (o.extra) for (const k of o.extra.split(/\s+/)) if (EXTRA[k]) db.exec(EXTRA[k]);
  db.exec('PRAGMA foreign_keys = ON;');
  if (o.setup) db.exec(o.setup);
  return db;
}
const optsOf = (d) => ({ extra: d.extra, setup: d.setup, blank: d.blank === '1' });

const isNum = (v) => typeof v === 'number';
function table(rs, cls = '') {
  if (!rs.values.length) return `<p class="msg">No rows.</p>`;
  return `<table class="ledger ${cls}"><thead><tr>${rs.columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rs.values.map((r) => `<tr>${r.map((v) => v === null ? '<td class="null">NULL</td>' : `<td${isNum(v) ? ' class="num"' : ''}>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

// Runs statement by statement, so results before an error are still shown.
function run(db, sql) {
  const t0 = performance.now(), res = [];
  let changed = 0;
  try {
    for (const st of db.iterateStatements(sql)) {
      const cols = st.getColumnNames(), vals = [];
      while (st.step()) vals.push(st.get());
      if (cols.length) res.push({ columns: cols, values: vals }); else changed += db.getRowsModified();
    }
  } catch (e) {
    return { res, err: e.message || String(e), ms: performance.now() - t0, changed };
  }
  return { res, ms: performance.now() - t0, changed };
}

function render(out, r) {
  const time = r.ms < 1 ? 'under 1 ms' : `${r.ms.toFixed(r.ms < 10 ? 1 : 0)} ms`;
  let h = r.res.map((rs, i) => `<div class="rs"><p class="cap">${r.res.length > 1 ? `Result ${i + 1} · ` : ''}${rs.values.length} row${rs.values.length === 1 ? '' : 's'} · ${time}</p>${table(rs)}</div>`).join('');
  if (r.err) h += `<p class="msg"><span class="err">Error:</span> ${esc(r.err)}</p>`;
  else if (!r.res.length) h = `<p class="msg"><span class="ok">Done.</span> ${r.changed ? `${r.changed} row${r.changed === 1 ? '' : 's'} changed. ` : ''}No rows to show. (${time})</p>`;
  out.innerHTML = h;
}

// ---------- playground ----------
$$('.sqlpg').forEach(async (el) => {
  const start = (el.dataset.sql || 'SELECT * FROM books;').replace(/\\n/g, '\n');
  el.classList.add('wg');
  el.innerHTML = `<div class="wg-h"><span><b>${esc(el.dataset.title || 'SQL playground')}</b></span><span>SQLite in your browser</span></div>
<div class="schema" aria-label="Tables. Pick one to see its rows."></div>
<div class="pg-ed"><label class="sr" for="${el.id || ''}ta">SQL query</label><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="SQL query"></textarea></div>
<div class="pg-bar"><button type="button" class="tool go run">Run ▸</button><button type="button" class="tool rq">Reset query</button><button type="button" class="tool rd">Reset data</button><span class="hint">Ctrl + Enter runs · separate statements with ;</span></div>
<div class="pg-out" aria-live="polite"><p class="msg">Loading SQLite…</p></div>`;
  const ta = $('textarea', el), out = $('.pg-out', el);
  ta.value = start;
  let db;
  const opts = optsOf(el.dataset);
  try { db = await newDb(opts); } catch (e) { out.innerHTML = `<p class="msg"><span class="err">Could not load SQLite:</span> ${esc(e.message || e)}</p>`; return; }
  const schema = () => {
    const tabs = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND NOT (name GLOB '*_data' OR name GLOB '*_idx' OR name GLOB '*_content' OR name GLOB '*_docsize' OR name GLOB '*_config') ORDER BY rowid")[0];
    $('.schema', el).innerHTML = tabs ? tabs.values.map(([t]) => {
      const cols = db.exec(`PRAGMA table_info("${t}")`)[0].values.map((c) => c[1]);
      return `<button type="button" data-t="${esc(t)}"><b>${esc(t)}</b>${esc(cols.join(', '))}</button>`;
    }).join('') : '';
  };
  // A script that changes the database clashes with itself when run twice ("table already exists",
  // a second UPDATE). Running the same writing script again starts it from fresh data instead.
  const writes = (q) => /\b(CREATE|DROP|ALTER|INSERT|UPDATE|DELETE|REPLACE)\b/i.test(q.replace(/'[^']*'/g, '').replace(/--[^\n]*/g, ''));
  let lastWrite = null;
  const go = async () => {
    const q = ta.value; let fresh = false;
    if (q === lastWrite) { db.close(); db = await newDb(opts); fresh = true; }
    render(out, run(db, q)); schema();
    lastWrite = writes(q) ? q : null;
    if (fresh) out.insertAdjacentHTML('afterbegin', '<p class="msg note-fresh">Ran on fresh data, because this script changes the database and running it twice would clash with itself.</p>');
  };
  schema();
  go();
  $('.run', el).onclick = go;
  $('.rq', el).onclick = () => { ta.value = start; ta.focus(); };
  $('.rd', el).onclick = async () => { db.close(); db = await newDb(opts); lastWrite = null; schema(); out.innerHTML = `<p class="msg"><span class="ok">Data reset</span> to ${opts.blank ? 'an empty database' : 'the original data'}.</p>`; };
  $('.schema', el).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; ta.value = `SELECT * FROM ${b.dataset.t};`; go(); });
  editorKeys(ta, go);
});

// ---------- challenges ----------
const CH = {
  j1: { ask: 'List every loan with the member\'s name and the book\'s title.', sol: 'SELECT m.name, b.title\nFROM loans l\nJOIN members m ON m.id = l.member_id\nJOIN books b ON b.id = l.book_id;', start: 'SELECT m.name, b.title\nFROM loans l\n-- join members and books here\n;' },
  j2: { ask: 'Find the members who have never borrowed a book. Show just their names.', sol: 'SELECT m.name\nFROM members m\nLEFT JOIN loans l ON l.member_id = m.id\nWHERE l.id IS NULL;', start: 'SELECT m.name\nFROM members m\n;' },
  j3: { ask: 'List every author with how many of their books the library holds. Authors with none must appear with 0.', sol: 'SELECT a.name, COUNT(b.id)\nFROM authors a\nLEFT JOIN books b ON b.author_id = a.id\nGROUP BY a.id, a.name;', start: 'SELECT a.name, COUNT(*)\nFROM authors a\nJOIN books b ON b.author_id = a.id\nGROUP BY a.id, a.name;' },
  j4: { ask: 'Which books are out right now (not returned yet), and who has each one? Show the title and the member\'s name.', sol: 'SELECT b.title, m.name\nFROM loans l\nJOIN books b ON b.id = l.book_id\nJOIN members m ON m.id = l.member_id\nWHERE l.returned IS NULL;', start: 'SELECT b.title, m.name\nFROM loans l\n;' },
  j5: { ask: 'Find every pair of members who have borrowed the same book. Show each pair once, as two names.', sol: 'SELECT DISTINCT m1.name, m2.name\nFROM loans a\nJOIN loans b ON b.book_id = a.book_id AND a.member_id < b.member_id\nJOIN members m1 ON m1.id = a.member_id\nJOIN members m2 ON m2.id = b.member_id;', start: '-- Hint: join loans to itself.\nSELECT ...\nFROM loans a\nJOIN loans b ON b.book_id = a.book_id\n;', anyColOrder: true },
  i1: { ask: 'Count how many readings sensor 42 has, and time it. Then add an index that makes it fast and run it again.', sol: 'SELECT COUNT(*) FROM readings WHERE sensor = 42;', start: 'SELECT COUNT(*) FROM readings WHERE sensor = 42;\n\n-- then try:\n-- CREATE INDEX idx_readings_sensor ON readings(sensor);', extra: 'big', last: true },
};
const norm = (v) => v === null ? '∅' : typeof v === 'number' ? String(Math.round(v * 1e6) / 1e6) : String(v);
function sameResult(a, b, o) {
  if (!a || !b) return { ok: false, why: 'Your query returned no result table. End with a SELECT.' };
  if (a.columns.length !== b.columns.length) return { ok: false, why: `Your result has ${a.columns.length} column${a.columns.length === 1 ? '' : 's'}; the answer has ${b.columns.length}.` };
  if (a.values.length !== b.values.length) return { ok: false, why: `Your result has ${a.values.length} row${a.values.length === 1 ? '' : 's'}; the answer has ${b.values.length}.` };
  const key = (r) => { const x = r.map(norm); if (o.anyColOrder) x.sort(); return JSON.stringify(x); };
  const A = a.values.map(key), B = b.values.map(key);
  if (!o.ordered) { A.sort(); B.sort(); }
  return A.every((x, i) => x === B[i]) ? { ok: true } : { ok: false, why: 'Right shape, but some rows differ from the answer.' };
}

$$('.sqlch').forEach(async (el, n) => {
  const d = el.dataset;
  const c = d.ask ? { ask: d.ask, sol: d.sol, start: d.start || '', ordered: d.ordered === '1', anyColOrder: d.anycol === '1', check: d.check, opts: optsOf(d) } : CH[d.c];
  if (!c) return;
  c.opts ||= { extra: c.extra };
  el.classList.add('chal');
  el.innerHTML = `<div class="ch-h"><p>${esc(c.ask)}</p><span class="cn">Challenge ${esc(el.dataset.n || chNum(el))}</span><span class="st">SOLVED</span></div>
<div class="pg-ed"><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Your query"></textarea></div>
<div class="pg-bar"><button type="button" class="tool go run">${c.last ? 'Run ▸' : 'Run and check ▸'}</button><button type="button" class="tool sol">Show an answer</button><button type="button" class="tool rs">Start over</button><span class="hint">Ctrl + Enter</span></div>
<p class="verdict" aria-live="polite"></p><div class="pg-out res"></div>`;
  const ta = $('textarea', el), out = $('.res', el), v = $('.verdict', el);
  ta.value = c.start;
  let db;
  let want;
  const ready = (async () => { if (!c.last) { const sdb = await newDb(c.opts); const w = sdb.exec(c.sol); want = c.check ? sdb.exec(c.check).pop() : w.pop(); sdb.close(); } })();
  const go = async () => {
    await ready;
    if (db) db.close();
    db = await newDb(c.opts);  // every check starts from fresh data
    const r = run(db, ta.value); render(out, r);
    if (c.last) { v.className = 'verdict'; v.textContent = ''; return; }
    if (r.err) { v.className = 'verdict bad'; v.textContent = 'Fix the error first.'; el.classList.remove('solved'); return; }
    let got = r.res[r.res.length - 1];
    if (c.check) { try { got = db.exec(c.check).pop(); } catch (e) { got = null; } }
    const s = sameResult(got, want || { columns: [], values: [] }, c);
    v.className = 'verdict ' + (s.ok ? 'good' : 'bad');
    v.textContent = s.ok ? 'Correct. That matches the answer exactly.' : (c.check ? `Checked by running ${c.check.trim()} afterwards. ` : '') + s.why;
    el.classList.toggle('solved', s.ok);
  };
  $('.run', el).onclick = go;
  $('.rs', el).onclick = () => { ta.value = c.start; v.textContent = ''; out.innerHTML = ''; el.classList.remove('solved'); };
  $('.sol', el).onclick = () => { ta.value = c.sol; go(); };
  editorKeys(ta, go);
});

// ---------- join visualiser ----------
const L = { cols: ['id', 'name'], rows: [[1, 'Ayesha'], [2, 'Tanvir'], [6, 'Sam']] };
const R = { cols: ['id', 'member_id', 'book'], rows: [[1, 1, 'Solitude'], [4, 2, 'Things Fall Apart'], [10, 1, 'Moyurakkhi'], [16, 7, 'Gitanjali']] };
const VENN = { INNER: 'm', LEFT: 'lm', RIGHT: 'mr', FULL: 'lmr' };
function joinSteps(kind) {
  const steps = [], out = [], usedR = new Set();
  steps.push({ l: -1, r: [], out: [], note: `The database takes each row of <b>members</b> and looks for rows in <b>loans</b> where <code>l.member_id = m.id</code>. Press Next to start.` });
  L.rows.forEach((lr, i) => {
    const ms = R.rows.map((rr, j) => (rr[1] === lr[0] ? j : -1)).filter((j) => j >= 0);
    ms.forEach((j) => usedR.add(j));
    const add = [];
    if (ms.length) ms.forEach((j) => add.push([lr[0], lr[1], R.rows[j][0], R.rows[j][2]]));
    else if (kind === 'LEFT' || kind === 'FULL') add.push([lr[0], lr[1], null, null]);
    const before = out.length; out.push(...add);
    let note;
    if (ms.length > 1) note = `<b>${lr[1]}</b> (id ${lr[0]}) matches <b>${ms.length} loans</b>, so ${lr[1]} appears ${ms.length} times in the result. Joins can multiply rows.`;
    else if (ms.length === 1) note = `<b>${lr[1]}</b> (id ${lr[0]}) matches one loan, so one combined row is added.`;
    else if (kind === 'LEFT' || kind === 'FULL') note = `<b>${lr[1]}</b> matches no loans. A ${kind} join keeps ${lr[1]} anyway and fills the loan columns with <b>NULL</b>.`;
    else note = `<b>${lr[1]}</b> matches no loans. ${kind === 'INNER' ? 'An INNER join only keeps members that match' : 'A RIGHT join keeps every loan, but only the members that match one'}, so ${lr[1]} is dropped.`;
    steps.push({ l: i, r: ms, out: out.slice(), fresh: [before, out.length], note });
  });
  if (kind === 'RIGHT' || kind === 'FULL') {
    const un = R.rows.map((_, j) => j).filter((j) => !usedR.has(j));
    const before = out.length;
    un.forEach((j) => out.push([null, null, R.rows[j][0], R.rows[j][2]]));
    steps.push({ l: -1, r: un, out: out.slice(), fresh: [before, out.length], note: un.length ? `Last, a ${kind} join keeps every loan that matched nobody. Loan ${un.map((j) => R.rows[j][0]).join(', ')} points at member 7, who isn't in the table, so the member columns are <b>NULL</b>. (A foreign key would stop this happening in the real library.)` : 'Every loan matched someone.' });
  }
  steps.push({ l: -1, r: [], out: out.slice(), note: `Finished: <b>${out.length} rows</b>. ${{ INNER: 'Only pairs that match.', LEFT: 'Every member, matched or not.', RIGHT: 'Every loan, matched or not.', FULL: 'Every member and every loan.' }[kind]} Without ORDER BY, a real database may return them in any order.` });
  return steps;
}
$$('.joinviz').forEach((el) => {
  el.classList.add('wg');
  el.innerHTML = `<div class="wg-h"><span><b>Watch a join happen</b></span><div class="ctl"><button type="button" class="pv">← Back</button><span class="pos"></span><button type="button" class="nx">Next →</button><button type="button" class="pl">Play</button></div></div>
<div class="jv-tabs"><div class="seg" role="group" aria-label="Join type">${['INNER', 'LEFT', 'RIGHT', 'FULL'].map((k, i) => `<button type="button" data-k="${k}" aria-pressed="${i ? 'false' : 'true'}">${k}</button>`).join('')}</div><svg class="venn" viewBox="0 0 96 54" aria-hidden="true"><defs><clipPath id="vjl"><circle cx="36" cy="27" r="22"/></clipPath></defs><circle class="vl" cx="36" cy="27" r="22"/><circle class="vr" cx="60" cy="27" r="22"/><g class="vf"></g></svg></div>
<div class="jv-sql"></div>
<div class="jv-grid"><div><h5>members m</h5><div class="tbx tl"></div></div><div><h5>loans l</h5><div class="tbx tr"></div></div><div class="res"><h5>Result</h5><div class="tbx to"></div></div></div>
<div class="note" aria-live="polite"></div>`;
  let kind = 'INNER', steps, i = 0, play;
  const tb = (cols, rows, cls) => `<table class="ledger"><thead><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r, k) => `<tr class="${cls ? cls(k) : ''}">${r.map((v) => v === null ? '<td class="null">NULL</td>' : `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const venn = () => {
    const p = VENN[kind], g = $('.vf', el);
    g.innerHTML = (p.includes('l') ? '<circle class="fl" cx="36" cy="27" r="22"/>' : '') + (p.includes('r') ? '<circle class="fl" cx="60" cy="27" r="22"/>' : '') + (p === 'm' ? '<circle class="fl" cx="60" cy="27" r="22" clip-path="url(#vjl)"/>' : '');
  };
  const show = () => {
    const s = steps[i];
    $('.jv-sql', el).innerHTML = `<span class="kw">SELECT</span> m.id, m.name, l.id <span class="kw">AS</span> loan, l.book\n<span class="kw">FROM</span> members m\n<span class="jt">${kind} JOIN</span> loans l <span class="kw">ON</span> l.member_id = m.id;`;
    $('.tl', el).innerHTML = tb(L.cols, L.rows, (k) => (k === s.l ? 'hi' : s.l >= 0 && k < s.l ? 'dim' : ''));
    $('.tr', el).innerHTML = tb(R.cols, R.rows, (k) => (s.r.includes(k) ? 'mt' : ''));
    $('.to', el).innerHTML = s.out.length ? tb(['m.id', 'm.name', 'loan', 'l.book'], s.out, (k) => (s.fresh && k >= s.fresh[0] && k < s.fresh[1] ? 'new' : '')) : '<p class="msg empty" style="padding:10px 12px;margin:0">No rows yet</p>';
    $('.note', el).innerHTML = s.note;
    $('.pos', el).textContent = `${i + 1} / ${steps.length}`;
    $('.pv', el).disabled = i === 0; $('.nx', el).disabled = i === steps.length - 1;
  };
  const reset = () => { steps = joinSteps(kind); i = 0; venn(); show(); };
  const stop = () => { clearInterval(play); play = null; $('.pl', el).textContent = 'Play'; };
  $('.seg', el).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; kind = b.dataset.k; $$('.seg button', el).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); stop(); reset(); });
  $('.pv', el).onclick = () => { stop(); if (i > 0) { i--; show(); } };
  $('.nx', el).onclick = () => { stop(); if (i < steps.length - 1) { i++; show(); } };
  $('.pl', el).onclick = () => {
    if (play) return stop();
    if (i === steps.length - 1) i = 0, show();
    $('.pl', el).textContent = 'Pause';
    play = setInterval(() => { if (i < steps.length - 1) { i++; show(); } else stop(); }, 1700);
  };
  reset();
});
