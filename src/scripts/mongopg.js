// MongoDB playground, auto-checked challenges and the pipeline viewer.
// Queries run on the Mingo library, which implements MongoDB's query and aggregation language in JavaScript.
import { find, aggregate, updateOne, updateMany } from 'mingo';
import { mongoCollections } from './library.js';
import { $, $$, esc, editorKeys, chNum } from './util.js';

// ---------- printing documents the way mongosh does ----------
const pad = (n) => '  '.repeat(n);
const isId = (k) => /^[A-Za-z_$][\w$]*$/.test(k);
function show(v, d = 0) {
  if (v === null) return '<span class="j-b">null</span>';
  if (v === undefined) return '<span class="j-b">undefined</span>';
  if (v instanceof Date) return `<span class="j-d">ISODate("${isNaN(v) ? 'Invalid' : v.toISOString()}")</span>`;
  if (typeof v === 'string') return `<span class="j-s">'${esc(v.replace(/'/g, "\\'"))}'</span>`;
  if (typeof v === 'number' || typeof v === 'boolean') return `<span class="j-n">${v}</span>`;
  if (Array.isArray(v)) {
    if (!v.length) return '[]';
    const flat = v.every((x) => x === null || typeof x !== 'object' || x instanceof Date);
    if (flat) return `[ ${v.map((x) => show(x)).join(', ')} ]`;
    return `[\n${v.map((x) => pad(d + 1) + show(x, d + 1)).join(',\n')}\n${pad(d)}]`;
  }
  if (typeof v === 'object') {
    const ks = Object.keys(v); if (!ks.length) return '{}';
    const one = ks.map((k) => `<span class="j-k">${esc(isId(k) ? k : `'${k}'`)}</span>: ${show(v[k], d + 1)}`);
    const flatLen = ks.reduce((n, k) => n + k.length + JSON.stringify(v[k] ?? null).length, 0);
    if (flatLen < 46 && ks.every((k) => v[k] === null || typeof v[k] !== 'object' || v[k] instanceof Date)) return `{ ${one.join(', ')} }`;
    return `{\n${one.map((x) => pad(d + 1) + x).join(',\n')}\n${pad(d)}}`;
  }
  return esc(String(v));
}

// ---------- a tiny mongosh: db.<collection>.find / aggregate / insert / update / delete ----------
// Indexes are only recorded (Mingo has none); explain() works out the plan MongoDB would pick
// with the equality, sort, range rule, so lessons can show IXSCAN versus COLLSCAN. It is a simulation.
const IDX = new WeakMap();
const idxOf = (docs) => { if (!IDX.has(docs)) IDX.set(docs, [{ v: 2, key: { _id: 1 }, name: '_id_' }]); return IDX.get(docs); };
function plan(docs, filter, sort, nRet) {
  const fields = Object.keys(filter || {}).filter((k) => !k.startsWith('$'));
  const sortK = Object.keys(sort || {});
  let best = null;
  for (const ix of idxOf(docs)) {
    // Walk the index keys: equality fields extend the prefix; a range field is used but ends it,
    // and a sort can only come from keys right after the equality fields (equality, sort, range).
    const isRange = (v) => v && typeof v === 'object' && !(v instanceof Date) && !Array.isArray(v) && Object.keys(v).some((o) => ['$gt', '$gte', '$lt', '$lte', '$ne', '$nin', '$regex', '$exists'].includes(o));
    const keys = Object.keys(ix.key); let used = 0, eq = 0, ranged = false;
    for (const k of keys) { if (!fields.includes(k)) break; used++; if (isRange(filter[k])) { ranged = true; break; } eq++; }
    const sortOk = sortK.length && keys.slice(eq, eq + sortK.length).join() === sortK.join() && (!ranged || used === eq);
    const score = used * 2 + (sortOk ? 2.5 : 0);
    if (score > 0 && (!best || score > best.score)) best = { ix, used, sortOk, score };
  }
  const total = docs.length;
  if (!best) return { queryPlanner: { winningPlan: sortK.length ? { stage: 'SORT', inputStage: { stage: 'COLLSCAN' } } : { stage: 'COLLSCAN' } }, executionStats: { nReturned: nRet, totalKeysExamined: 0, totalDocsExamined: total } };
  const pre = best.used ? Object.fromEntries(Object.keys(best.ix.key).slice(0, best.used).filter((k) => k in (filter || {})).map((k) => [k, filter[k]])) : {};
  const scanned = best.used ? find(docs, pre).all().length : total;
  let stage = { stage: 'FETCH', inputStage: { stage: 'IXSCAN', indexName: best.ix.name, keyPattern: best.ix.key } };
  if (sortK.length && !best.sortOk) stage = { stage: 'SORT', inputStage: stage };
  return { queryPlanner: { winningPlan: stage }, executionStats: { nReturned: nRet, totalKeysExamined: scanned, totalDocsExamined: scanned } };
}
class Cursor {
  constructor(docs, filter, proj) { this.d = docs; this.f = filter || {}; this.p = proj; this.o = {}; }
  explain() { const n = this.toArray().length; return { note: 'Simulated plan: Mingo has no real indexes', ...plan(this.d, this.f, this.o.sort, n) }; }
  sort(s) { this.o.sort = s; return this; }
  limit(n) { this.o.limit = n; return this; }
  skip(n) { this.o.skip = n; return this; }
  toArray() { let c = find(this.d, this.f, this.p && Object.keys(this.p).length ? this.p : undefined); if (this.o.sort) c = c.sort(this.o.sort); if (this.o.skip) c = c.skip(this.o.skip); if (this.o.limit) c = c.limit(this.o.limit); return structuredClone(c.all()); }
  count() { return this.toArray().length; }
  pretty() { return this; }
  forEach(fn) { this.toArray().forEach(fn); }
  map(fn) { return this.toArray().map(fn); }
}
function makeDb(data) {
  const resolver = (n) => data[n] || [];
  const coll = (name) => {
    data[name] ||= [];
    const docs = () => data[name];
    const nextId = () => docs().reduce((m, d) => (typeof d._id === 'number' && d._id > m ? d._id : m), 0) + 1;
    const one = (filter) => find(docs(), filter || {}).next();
    return {
      find: (f, p) => new Cursor(docs(), f, p),
      findOne: (f, p) => new Cursor(docs(), f, p).limit(1).toArray()[0] ?? null,
      countDocuments: (f) => find(docs(), f || {}).all().length,
      estimatedDocumentCount: () => docs().length,
      distinct: (field, f) => { const out = []; find(docs(), f || {}).all().forEach((d) => { let v = field.split('.').reduce((o, k) => (o == null ? undefined : o[k]), d); (Array.isArray(v) ? v : [v]).forEach((x) => { if (x !== undefined && !out.some((y) => JSON.stringify(y) === JSON.stringify(x))) out.push(x); }); }); return out; },
      aggregate: (pipe) => {
        if (!Array.isArray(pipe)) throw new Error('aggregate() takes an array of stages: aggregate([ {...}, {...} ])');
        const last = pipe[pipe.length - 1] || {};
        if (last.$out || last.$merge) {
          // $out replaces a collection with the results; $merge upserts them into one (simple form).
          const out = structuredClone(aggregate(docs(), pipe.slice(0, -1), { collectionResolver: resolver }));
          if (last.$out) { data[typeof last.$out === 'string' ? last.$out : last.$out.coll] = out; return []; }
          const m = typeof last.$merge === 'string' ? { into: last.$merge } : last.$merge;
          const into = typeof m.into === 'string' ? m.into : m.into.coll, on = m.on || '_id';
          const keys = Array.isArray(on) ? on : [on];
          data[into] ||= [];
          for (const d of out) {
            const t = data[into].find((x) => keys.every((k) => JSON.stringify(x[k]) === JSON.stringify(d[k])));
            if (t) { if ((m.whenMatched || 'merge') === 'replace') Object.keys(t).forEach((k) => { if (k !== '_id') delete t[k]; }); if (m.whenMatched !== 'keepExisting') Object.assign(t, d); }
            else if ((m.whenNotMatched || 'insert') === 'insert') data[into].push(d);
          }
          return [];
        }
        return structuredClone(aggregate(docs(), pipe, { collectionResolver: resolver }));
      },
      insertOne: (d) => { const doc = { _id: nextId(), ...d }; docs().push(doc); return { acknowledged: true, insertedId: doc._id }; },
      insertMany: (arr) => { const ids = arr.map((d) => { const doc = { _id: nextId(), ...d }; docs().push(doc); return doc._id; }); return { acknowledged: true, insertedIds: ids }; },
      updateOne: (f, u, o = {}) => { const r = updateOne(docs(), f, u, o.arrayFilters ? { arrayFilters: o.arrayFilters } : {}); if (!r.matchedCount && o.upsert) { const doc = { _id: nextId(), ...Object.fromEntries(Object.entries(f).filter(([k, v]) => !k.startsWith('$') && (v === null || typeof v !== 'object'))) }; docs().push(doc); updateOne(docs(), { _id: doc._id }, u); return { acknowledged: true, matchedCount: 0, modifiedCount: 0, upsertedId: doc._id }; } return { acknowledged: true, matchedCount: r.matchedCount, modifiedCount: r.modifiedCount }; },
      updateMany: (f, u, o = {}) => { const r = updateMany(docs(), f, u, o.arrayFilters ? { arrayFilters: o.arrayFilters } : {}); return { acknowledged: true, matchedCount: r.matchedCount, modifiedCount: r.modifiedCount }; },
      deleteOne: (f) => { const d = one(f); if (!d) return { acknowledged: true, deletedCount: 0 }; data[name] = docs().filter((x) => x !== d); return { acknowledged: true, deletedCount: 1 }; },
      deleteMany: (f) => { const del = new Set(find(docs(), f || {}).all()); const n = del.size; data[name] = docs().filter((x) => !del.has(x)); return { acknowledged: true, deletedCount: n }; },
      createIndex: (key, o = {}) => { const name = o.name || Object.entries(key).map(([k, v]) => `${k}_${v}`).join('_'); const L = idxOf(docs()); if (!L.some((i) => i.name === name)) L.push({ v: 2, key, name, ...(o.unique ? { unique: true } : {}), ...(o.expireAfterSeconds != null ? { expireAfterSeconds: o.expireAfterSeconds } : {}), ...(o.partialFilterExpression ? { partialFilterExpression: o.partialFilterExpression } : {}) }); return name; },
      getIndexes: () => structuredClone(idxOf(docs())),
      dropIndex: (name) => { const L = idxOf(docs()); const i = L.findIndex((x) => x.name === name); if (i <= 0) throw new Error(`index not found with name [${name}]`); L.splice(i, 1); return { nIndexesWas: L.length + 1, ok: 1 }; },
      drop: () => { delete data[name]; return true; },
      replaceOne: (f, r) => { const d = one(f); if (!d) return { acknowledged: true, matchedCount: 0, modifiedCount: 0 }; const i = docs().indexOf(d); docs()[i] = { _id: d._id, ...r }; return { acknowledged: true, matchedCount: 1, modifiedCount: 1 }; },
    };
  };
  return new Proxy({ getCollection: coll, getCollectionNames: () => Object.keys(data), createCollection: (n) => { data[n] ||= []; return { ok: 1 }; } }, {
    get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? coll(k) : undefined),
  });
}

// Split code into top-level statements so the last one can be shown as the result.
function splitTop(code) {
  const out = []; let depth = 0, q = null, s = 0;
  for (let i = 0; i < code.length; i++) {
    const c = code[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === '/' && code[i + 1] === '/') { const e = code.indexOf('\n', i); i = e < 0 ? code.length : e; continue; }
    if (c === '/' && code[i + 1] === '*') { const e = code.indexOf('*/', i + 2); i = e < 0 ? code.length : e + 1; continue; }
    if (c === '"' || c === "'" || c === '`') q = c;
    else if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth--;
    else if (c === ';' && depth === 0) { out.push(code.slice(s, i)); s = i + 1; }
  }
  out.push(code.slice(s));
  return out.map((x) => x.trim()).filter((x) => x && !/^(\/\/[^\n]*\s*)+$/.test(x));
}
const HELPERS = {
  ISODate: (s) => (s ? new Date(/T/.test(s) || /Z$/.test(s) ? s : s + 'T00:00:00Z') : new Date()),
  ObjectId: (s) => s || Math.random().toString(16).slice(2, 14).padEnd(24, '0'),
  NumberInt: (n) => +n, NumberLong: (n) => +n, NumberDecimal: (n) => +n,
};
function evaluate(db, code) {
  const prints = [];
  const print = (...a) => prints.push(a.map((x) => (typeof x === 'string' ? esc(x) : show(x))).join(' '));
  const names = ['db', 'print', 'printjson', ...Object.keys(HELPERS)];
  const vals = [db, print, print, ...Object.values(HELPERS)];
  const st = splitTop(code);
  if (!st.length) return { prints, value: undefined, none: true };
  const head = st.slice(0, -1).join(';\n'), last = st[st.length - 1];
  let fn;
  try { fn = new Function(...names, `"use strict";\n${head};\nreturn (\n${last}\n);`); }
  catch (e) { fn = new Function(...names, `"use strict";\n${head};\n${last};`); }
  let value = fn(...vals);
  if (value instanceof Cursor) value = value.toArray();
  return { prints, value };
}

const fresh = () => mongoCollections();

$$('.mongopg').forEach((el) => {
  const start = (el.dataset.code || 'db.books.find({ genre: "Poetry" })').replace(/\\n/g, '\n');
  el.classList.add('wg');
  el.innerHTML = `<div class="wg-h"><span><b>${esc(el.dataset.title || 'MongoDB playground')}</b></span><span>mongosh-style, in your browser</span></div>
<div class="schema" aria-label="Collections. Pick one to see its documents."></div>
<div class="pg-ed"><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="MongoDB shell code"></textarea></div>
<div class="pg-bar"><button type="button" class="tool go run">Run ▸</button><button type="button" class="tool rq">Reset code</button><button type="button" class="tool rd">Reset data</button><span class="hint">Ctrl + Enter runs · the last statement's result is shown</span></div>
<div class="mg-out" aria-live="polite"></div>`;
  const ta = $('textarea', el), out = $('.mg-out', el);
  ta.value = start;
  const setup = el.dataset.setup;
  const freshS = () => { const d = fresh(); if (setup) evaluate(makeDb(d), setup); return d; };
  let data = freshS(), db = makeDb(data);
  const schema = () => { $('.schema', el).innerHTML = Object.keys(data).map((n) => `<button type="button" data-c="${esc(n)}"><b>db.${esc(n)}</b>${data[n].length} documents</button>`).join(''); };
  // Running the same changing script twice (a second insert, a second $inc) starts it from fresh data.
  const writes = (q) => /\.(insert|update|delete|replace|createIndex|dropIndex|drop|createCollection|bulkWrite|findOneAnd)\w*\s*\(|\$out\b|\$merge\b/.test(q);
  let lastWrite = null;
  const go = () => {
    const q = ta.value, again = q === lastWrite;
    if (again) { data = freshS(); db = makeDb(data); }
    lastWrite = writes(q) ? q : null;
    try {
      const r = evaluate(db, q);
      let h = r.prints.length ? r.prints.join('\n') + '\n' : '';
      if (Array.isArray(r.value)) h += `<span class="cnt">${r.value.length} document${r.value.length === 1 ? '' : 's'}</span>` + (r.value.length ? show(r.value) : '<span class="j-b">[]</span>');
      else if (r.value !== undefined) h += show(r.value);
      out.innerHTML = (again ? '<span class="cnt">Ran on fresh data, because this code changes the data and running it twice would apply the change twice.</span>\n' : '') + (h || '<span class="cnt">Done. Nothing to show.</span>');
    } catch (e) { out.innerHTML = `<span class="err">${esc(e.name === 'SyntaxError' ? 'Syntax error: ' : 'Error: ')}${esc(e.message)}</span>`; }
    schema();
  };
  schema(); go();
  $('.run', el).onclick = go;
  $('.rq', el).onclick = () => { ta.value = start; ta.focus(); };
  $('.rd', el).onclick = () => { data = freshS(); db = makeDb(data); lastWrite = null; schema(); out.innerHTML = '<span class="cnt">Data reset to the original library.</span>'; };
  $('.schema', el).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; ta.value = `db.${b.dataset.c}.find()`; go(); });
  editorKeys(ta, go);
});

// ---------- challenges ----------
const CH = {
  a1: { ask: 'Count the loans from each city. Return one document per city: { _id: <city>, count: <number> }.', start: 'db.loans.aggregate([\n  \n])', sol: 'db.loans.aggregate([\n  { $group: { _id: "$member.city", count: { $sum: 1 } } }\n])' },
  a2: { ask: 'Find the three members with the most loans, as { _id: <name>, loans: <number> }, most loans first and ties in name order.', start: 'db.loans.aggregate([\n  { $group: { _id: "$member.name", loans: { $sum: 1 } } },\n  \n])', sol: 'db.loans.aggregate([\n  { $group: { _id: "$member.name", loans: { $sum: 1 } } },\n  { $sort: { loans: -1, _id: 1 } },\n  { $limit: 3 }\n])', ordered: true },
  a3: { ask: 'List the titles of the books that are out right now (loans with no return date), as { title: <title> } and nothing else.', start: 'db.loans.aggregate([\n  \n])', sol: 'db.loans.aggregate([\n  { $match: { returned: null } },\n  { $project: { _id: 0, title: "$book.title" } }\n])' },
  a4: { ask: 'Using db.books, count how many books carry each tag, as { _id: <tag>, books: <number> }, biggest count first and ties in tag order.', start: 'db.books.aggregate([\n  { $unwind: "$tags" },\n  \n])', sol: 'db.books.aggregate([\n  { $unwind: "$tags" },\n  { $group: { _id: "$tags", books: { $sum: 1 } } },\n  { $sort: { books: -1, _id: 1 } }\n])', ordered: true },
  a5: { ask: 'Which month is busiest? Count loans by the month they started, as { _id: <month number>, loans: <number> }. Hint: { $month: "$loaned" } gives the month of a date.', start: 'db.loans.aggregate([\n  \n])', sol: 'db.loans.aggregate([\n  { $group: { _id: { $month: "$loaned" }, loans: { $sum: 1 } } }\n])' },
};
const canon = (v) => {
  if (v instanceof Date) return { $date: v.toISOString() };
  if (Array.isArray(v)) return v.map(canon);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])]));
  if (typeof v === 'number') return Math.round(v * 1e6) / 1e6;
  return v;
};
function compare(got, want, ordered) {
  if (!Array.isArray(want)) return JSON.stringify(canon(got)) === JSON.stringify(canon(want)) ? null : `Your code gave ${JSON.stringify(canon(got)) ?? 'nothing'}; the answer is different.`;
  if (!Array.isArray(got)) return 'Your code should end with a query that returns documents, such as db.loans.aggregate([...]).';
  if (got.length !== want.length) return `You returned ${got.length} document${got.length === 1 ? '' : 's'}; the answer has ${want.length}.`;
  const A = got.map((d) => JSON.stringify(canon(d))), B = want.map((d) => JSON.stringify(canon(d)));
  if (!ordered) { A.sort(); B.sort(); }
  if (A.every((x, i) => x === B[i])) return null;
  const k1 = Object.keys(got[0] || {}).sort().join(','), k2 = Object.keys(want[0] || {}).sort().join(',');
  if (k1 !== k2) return `Close. Your documents have the fields { ${k1} }, but the answer uses { ${k2} }.`;
  return ordered ? 'Right fields, but the values or the order differ from the answer.' : 'Right fields, but some values differ from the answer.';
}
$$('.mongoch').forEach((el, n) => {
  const d = el.dataset;
  const c = d.ask ? { ask: d.ask, sol: d.sol, start: d.start || '', ordered: d.ordered === '1', check: d.check, setup: d.setup } : CH[d.c];
  if (!c) return;
  const freshC = () => { const x = fresh(); if (c.setup) evaluate(makeDb(x), c.setup); return x; };
  const result = (code) => { const db = makeDb(freshC()); const r = evaluate(db, code); return c.check ? evaluate(db, c.check).value : r.value; };
  el.classList.add('chal');
  el.innerHTML = `<div class="ch-h"><p>${esc(c.ask)}</p><span class="cn">Challenge ${esc(el.dataset.n || chNum(el))}</span><span class="st">SOLVED</span></div>
<div class="pg-ed"><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Your query"></textarea></div>
<div class="pg-bar"><button type="button" class="tool go run">Run and check ▸</button><button type="button" class="tool sol">Show an answer</button><button type="button" class="tool rs">Start over</button><span class="hint">Ctrl + Enter</span></div>
<p class="verdict" aria-live="polite"></p><div class="mg-out res"></div>`;
  const ta = $('textarea', el), out = $('.res', el), v = $('.verdict', el);
  ta.value = c.start;
  const want = result(c.sol);
  const go = () => {
    let r;
    try { r = { value: result(ta.value) }; } catch (e) { out.innerHTML = `<span class="err">${esc(e.message)}</span>`; v.className = 'verdict bad'; v.textContent = 'Fix the error first.'; el.classList.remove('solved'); return; }
    const val = r.value;
    out.innerHTML = Array.isArray(val) ? `<span class="cnt">${val.length} document${val.length === 1 ? '' : 's'}</span>${show(val)}` : show(val);
    const why = compare(val, want, c.ordered);
    v.className = 'verdict ' + (why ? 'bad' : 'good');
    v.textContent = why ? (c.check ? `Checked by running ${c.check} afterwards. ` : '') + why : 'Correct. That matches the answer exactly.';
    el.classList.toggle('solved', !why);
  };
  $('.run', el).onclick = go;
  $('.rs', el).onclick = () => { ta.value = c.start; v.textContent = ''; out.innerHTML = ''; el.classList.remove('solved'); };
  $('.sol', el).onclick = () => { ta.value = c.sol; go(); };
  editorKeys(ta, go);
});

// ---------- pipeline viewer ----------
const PIPE = [
  { $match: { returned: { $ne: null } } },
  { $group: { _id: '$book.genre', loans: { $sum: 1 }, avgDays: { $avg: '$days' } } },
  { $sort: { loans: -1, _id: 1 } },
  { $project: { _id: 0, genre: '$_id', loans: 1, avgDays: { $round: ['$avgDays', 1] } } },
];
const NOTES = [
  'The input: all 15 documents in <b>db.loans</b>. Each one carries a copy of the book\'s title and genre and the member\'s name and city, so no join is needed.',
  '<b>$match</b> lets through only the loans that have been returned. Like WHERE in SQL. Put $match as early as you can: fewer documents for every later stage, and it can use an index.',
  '<b>$group</b> makes one new document per genre. <code>_id</code> is what you group by; <code>$sum: 1</code> counts and <code>$avg</code> averages the days. Like GROUP BY with COUNT(*) and AVG.',
  '<b>$sort</b> orders by most loans, then genre name to break ties. Like ORDER BY.',
  '<b>$project</b> reshapes each document: drop <code>_id</code>, rename it to <code>genre</code>, round the average. Like choosing columns in SELECT.',
];
const stageText = (s) => { const k = Object.keys(s)[0]; return [k, JSON.stringify(s[k]).replace(/"/g, '').replace(/,/g, ', ').replace(/:/g, ': ')]; };
$$('.pipeviz').forEach((el) => {
  el.classList.add('wg');
  const docs = fresh().loans;
  const outs = [docs]; PIPE.forEach((_, i) => outs.push(aggregate(docs, PIPE.slice(0, i + 1))));
  el.innerHTML = `<div class="wg-h"><span><b>Follow the documents down the pipeline</b></span><span>pick a stage</span></div>
<div class="pipe" role="group" aria-label="Pipeline stages"><button type="button" data-i="0" aria-pressed="true"><b>db.loans</b>the collection<span class="ct">${outs[0].length} docs</span></button>${PIPE.map((s, i) => { const [k, t] = stageText(s); return `<span class="arrow" aria-hidden="true">→</span><button type="button" data-i="${i + 1}" aria-pressed="false"><b>${k}</b>${esc(t)}<span class="ct">${outs[i + 1].length} docs out</span></button>`; }).join('')}</div>
<div class="note" aria-live="polite"></div><div class="mg-docs"></div>`;
  const pick = (i) => {
    $$('.pipe button', el).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
    $('.note', el).innerHTML = NOTES[i];
    $('.mg-docs', el).innerHTML = outs[i].map((d, j) => `<div class="doc" style="animation-delay:${Math.min(j, 14) * 30}ms">${show(d)}</div>`).join('');
  };
  $('.pipe', el).addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); });
  pick(0);
});
export { evaluate, makeDb, fresh, compare };
