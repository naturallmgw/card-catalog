// Runs every <Js> lab and <JsCh> challenge in Node with a time limit:
// no errors, answer not empty, start code doesn't already pass.  Usage: node tools/check-js.mjs [slug...]
import fs from 'node:fs';
import vm from 'node:vm';
const props = (tag, consts) => { const o = {}; let m; const re = /(\w+)=(?:\{`([\s\S]*?)`\}|"([^"]*)"|\{([A-Z_][A-Z0-9_]*)\})/g; while ((m = re.exec(tag))) o[m[1]] = m[4] ? consts[m[4]] : (m[2] ?? m[3]); return o; };
const fmt = (v) => (typeof v === 'string' ? v : JSON.stringify(v, (k, x) => (x instanceof Map ? Object.fromEntries(x) : x instanceof Set ? [...x] : x)));
function run(code, check) {
  const out = [];
  const ctx = vm.createContext({ print: (...a) => out.push(a.map(fmt).join(' ')), performance, TextEncoder, TextDecoder });
  const src = '(function(print){"use strict";\n' + code + '\n;' + (check ? 'return (function(){\n' + check + '\n})();' : '') + '})(print)';
  const v = vm.runInContext(src, ctx, { timeout: 4000 });
  return { out, value: v === undefined ? undefined : fmt(v) };
}
let bad = 0, n = 0;
const only = process.argv.slice(2);
for (const f of fs.readdirSync('src/pages/lessons').filter((f) => f.endsWith('.mdx'))) {
  if (only.length && !only.includes(f.replace('.mdx', ''))) continue;
  const src = fs.readFileSync('src/pages/lessons/' + f, 'utf8');
  const consts = {}; for (const m of src.matchAll(/export const ([A-Z_][A-Z0-9_]*) = `([\s\S]*?)`;/g)) consts[m[1]] = m[2];
  const err = (m) => { bad++; console.log(`✗ ${f}: ${m}`); };
  for (const m of src.matchAll(/<Js\b([\s\S]*?)\/>/g)) {
    n++; const p = props(m[1], consts);
    try { const r = run(p.code); if (only.length) console.log(r.out.join('\n')); } catch (e) { err(`lab: ${e.message}`); }
  }
  for (const m of src.matchAll(/<JsCh\b([\s\S]*?)\/>/g)) {
    n++; const p = props(m[1], consts);
    try {
      const pre = p.setup ? p.setup + '\n;\n' : '';
      const want = run(pre + p.sol, p.check).value;
      if (want === undefined || want === '[]' || want === 'null') err(`empty answer: ${p.ask}`);
      if (only.length) console.log('  answer:', want);
      let got; try { got = run(pre + (p.start || ''), p.check).value; } catch (e) { got = 'ERR'; }
      if (got === want) err(`start already passes: ${p.ask}`);
    } catch (e) { err(`answer fails: ${e.message}: ${p.ask}`); }
  }
}
console.log(`${n} JavaScript blocks checked, ${bad} problems`);
process.exit(bad ? 1 : 0);
