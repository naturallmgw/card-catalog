// Runs every <Mongo> playground and <MongoCh> challenge in the lessons through the same shell code the site uses.
// Usage: node tools/check-mongo.mjs   (bundles src/scripts/mongopg.js with rolldown first)
import { execSync } from 'node:child_process';
import fs from 'node:fs';
globalThis.document = { querySelectorAll: () => [], querySelector: () => null };
execSync('./node_modules/.bin/rolldown src/scripts/mongopg.js --format esm -o /tmp/mongo-check.mjs', { stdio: 'pipe' });
const { evaluate, makeDb, fresh, compare } = await import('/tmp/mongo-check.mjs?' + Date.now());
const props = (tag, consts) => { const o = {}; let m; const re = /(\w+)=(?:\{`([\s\S]*?)`\}|"([^"]*)"|\{([A-Z_][A-Z0-9_]*)\})|\s(\w+)(?=[\s/>])/g; while ((m = re.exec(tag))) { if (m[5]) o[m[5]] = true; else if (m[4]) o[m[1]] = consts[m[4]]; else o[m[1]] = m[2] ?? m[3]; } return o; };
let bad = 0, n = 0;
const only = process.argv.slice(2);
for (const f of fs.readdirSync('src/pages/lessons').filter((f) => f.endsWith('.mdx'))) {
  if (only.length && !only.includes(f.replace('.mdx', ''))) continue;
  const src = fs.readFileSync('src/pages/lessons/' + f, 'utf8');
  const consts = {}; for (const m of src.matchAll(/export const ([A-Z_][A-Z0-9_]*) = `([\s\S]*?)`;/g)) consts[m[1]] = m[2];
  const err = (m) => { bad++; console.log(`✗ ${f}: ${m}`); };
  const db0 = (setup) => { const d = fresh(); const db = makeDb(d); if (setup) evaluate(db, setup); return db; };
  for (const m of src.matchAll(/<Mongo\b([\s\S]*?)\/>/g)) { n++; const p = props(m[1], consts); try { evaluate(db0(p.setup), p.code); } catch (e) { if (!p.errorok) err(`playground: ${e.message}\n   ${(p.code || '').slice(0, 100)}`); } }
  for (const m of src.matchAll(/<MongoCh\b([\s\S]*?)\/>/g)) {
    n++; const p = props(m[1], consts);
    try {
      const db = db0(p.setup); const r = evaluate(db, p.sol).value; const want = p.check ? evaluate(db, p.check).value : r;
      if (want === undefined || (Array.isArray(want) && !want.length)) err(`challenge answer is empty: ${p.ask}`);
      try { const d2 = db0(p.setup); const r2 = evaluate(d2, p.start).value; const got = p.check ? evaluate(d2, p.check).value : r2; if (!compare(got, want, p.ordered)) err(`start already solves: ${p.ask}`); } catch (e) {}
    } catch (e) { err(`challenge: ${e.message}\n   ${p.ask}`); }
  }
}
console.log(`${n} MongoDB blocks checked, ${bad} problems`);
process.exit(bad ? 1 : 0);
