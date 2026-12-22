// Writes every figure in tools/figs/defs/*.mjs to src/figs/<name>.svg
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('.', import.meta.url));
const out = fileURLToPath(new URL('../../src/figs/', import.meta.url));
mkdirSync(out, { recursive: true });
let n = 0;
for (const f of readdirSync(here + 'defs').filter((f) => f.endsWith('.mjs')).sort()) {
  const mod = await import(here + 'defs/' + f);
  for (const [name, s] of Object.entries(mod.default)) { writeFileSync(out + name + '.svg', s); n++; }
}
console.log(`wrote ${n} figures`);
