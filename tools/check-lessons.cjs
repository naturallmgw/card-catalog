// Checks every lesson: SQL playgrounds run, challenge answers run and return rows, quizzes are well formed,
// and figures exist. Usage: node tools/check-lessons.cjs [slug...]
const fs = require('fs'), path = require('path');
const initSqlJs = require(path.resolve('node_modules/sql.js'));
const dir = 'src/pages/lessons';
const only = process.argv.slice(2);
let CONSTS = {};
const props = (tag) => {
  const o = {}; let m;
  const re = /(\w+)=(?:\{`([\s\S]*?)`\}|"([^"]*)"|\{(true|false)\}|\{([A-Z_][A-Z0-9_]*)\})|\s(\w+)(?=[\s/>])/g;
  while ((m = re.exec(tag))) { if (m[6]) o[m[6]] = true; else if (m[5]) o[m[1]] = CONSTS[m[5]]; else o[m[1]] = m[2] ?? m[3] ?? (m[4] === 'true'); }
  return o;
};
(async () => {
  const SQL = await initSqlJs();
  const { SQL_SETUP, EXTRA } = await import(path.resolve('src/scripts/library.js'));
  const newDb = (o) => { const db = new SQL.Database(); if (!o.blank) db.exec(SQL_SETUP); if (o.extra) for (const k of o.extra.split(/\s+/)) if (EXTRA[k]) db.exec(EXTRA[k]); db.exec('PRAGMA foreign_keys = ON;'); if (o.setup) db.exec(o.setup); return db; };
  let bad = 0, n = 0;
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.mdx'))) {
    const slug = f.replace('.mdx', ''); if (only.length && !only.includes(slug)) continue;
    const src = fs.readFileSync(path.join(dir, f), 'utf8'); n++;
    CONSTS = {}; for (const m of src.matchAll(/export const ([A-Z_][A-Z0-9_]*) = `([\s\S]*?)`;/g)) CONSTS[m[1]] = m[2];
    const err = (m) => { bad++; console.log(`✗ ${slug}: ${m}`); };
    for (const m of src.matchAll(/<Fig name="([^"]+)"/g)) if (!fs.existsSync(`src/figs/${m[1]}.svg`)) err(`missing figure ${m[1]}`);
    for (const m of src.matchAll(/<Sql\b([\s\S]*?)\/>/g)) {
      const p = props(m[1]);
      try { const db = newDb(p); db.exec(p.sql || 'SELECT 1'); if (p.errorok) err('playground marked errorok but ran cleanly'); } catch (e) { if (!p.errorok) err(`playground: ${e.message}\n   ${(p.sql || '').slice(0, 120)}`); }
    }
    for (const m of src.matchAll(/<SqlCh\b([\s\S]*?)\/>/g)) {
      const p = props(m[1]);
      try {
        const db = newDb(p); const r = db.exec(p.sol); const res = p.check ? db.exec(p.check) : r;
        if (!res.length || !res[res.length - 1].values.length) err(`challenge answer returns no rows: ${p.ask}`);
        if (p.start && p.start.trim() && !/\.\.\./.test(p.start)) { try { const d2 = newDb(p); const r2 = d2.exec(p.start); const x = p.check ? d2.exec(p.check) : r2; if (x.length && JSON.stringify(x[x.length-1].values) === JSON.stringify(res[res.length-1].values)) err(`start already solves: ${p.ask}`); } catch (e) {} }
      } catch (e) { err(`challenge: ${e.message}\n   ${p.ask}`); }
    }
    const qm = src.match(/<Quiz q=\{([\s\S]*?)\]\}\s*\/>/);
    if (!qm) err('no quiz'); else {
      try { const q = eval(qm[1] + ']'); if (q.length < 5) err(`quiz has ${q.length} questions`); q.forEach((x, i) => { if (!(x[2] >= 0 && x[2] < x[1].length) || !x[3]) err(`quiz Q${i + 1} malformed`); }); } catch (e) { err('quiz does not parse: ' + e.message); }
    }
    if (!/## Exercises/.test(src)) err('no exercises');
    if (!/<Fig /.test(src) && !/class="(btree|joinviz|pipeviz)"/.test(src)) err('no figure');
  }
  console.log(`${n} lessons checked, ${bad} problems`);
  process.exit(bad ? 1 : 0);
})();
