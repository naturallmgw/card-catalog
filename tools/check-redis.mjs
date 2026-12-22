// Runs every <Redis> playground and <RedisCh> challenge: no errors, answers not empty, start code doesn't already solve.
import fs from 'node:fs';
import { MiniRedis, runScript } from '../src/scripts/redis-engine.js';
const props = (tag, consts) => { const o = {}; let m; const re = /(\w+)=(?:\{`([\s\S]*?)`\}|"([^"]*)"|\{([A-Z_][A-Z0-9_]*)\})/g; while ((m = re.exec(tag))) o[m[1]] = m[4] ? consts[m[4]] : (m[2] ?? m[3]); return o; };
let bad = 0, n = 0;
for (const f of fs.readdirSync('src/pages/lessons').filter((f) => f.endsWith('.mdx'))) {
  const src = fs.readFileSync('src/pages/lessons/' + f, 'utf8');
  const consts = {}; for (const m of src.matchAll(/export const ([A-Z_][A-Z0-9_]*) = `([\s\S]*?)`;/g)) consts[m[1]] = m[2];
  const run = (setup, code, check) => { const db = new MiniRedis(); if (setup) runScript(db, setup); const r = runScript(db, code); const c = check ? runScript(db, check) : r.slice(-1); return { r, c }; };
  for (const m of src.matchAll(/<Redis\b([\s\S]*?)\/>/g)) { n++; const p = props(m[1], consts); const { r } = run(p.setup, p.code); r.filter((x) => x.err && !/WRONGTYPE/.test(x.out)).forEach((x) => { bad++; console.log(`✗ ${f}: ${x.cmd} → ${x.out}`); }); }
  for (const m of src.matchAll(/<RedisCh\b([\s\S]*?)\/>/g)) {
    n++; const p = props(m[1], consts); const s = run(p.setup, p.sol, p.check); const st = run(p.setup, p.start || '', p.check);
    if (s.r.some((x) => x.err)) { bad++; console.log(`✗ ${f}: answer errors: ${p.ask}`); }
    const t = (c) => c.c.map((x) => x.out).join('\n');
    if (!t(s) || t(s) === '(nil)' || t(s) === '(empty array)') { bad++; console.log(`✗ ${f}: empty answer: ${p.ask}`); }
    if (t(s) === t(st)) { bad++; console.log(`✗ ${f}: start already solves: ${p.ask}`); }
  }
}
console.log(`${n} Redis blocks checked, ${bad} problems`); process.exit(bad ? 1 : 0);
