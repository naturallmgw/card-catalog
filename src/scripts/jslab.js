// JavaScript labs (.jslab) and auto-checked JS challenges (.jsch) for the internals lessons.
// Code runs in a Web Worker with a time limit, so an endless loop can't freeze the page.
import { $, $$, esc, editorKeys, chNum } from './util.js';

const WORKER = `
const fmt = (v) => typeof v === 'string' ? v : (() => { try { return JSON.stringify(v, (k, x) => x instanceof Map ? Object.fromEntries(x) : x instanceof Set ? [...x] : x); } catch (e) { return String(v); } })();
onmessage = (e) => {
  const out = [];
  const print = (...a) => out.push(a.map(fmt).join(' '));
  const t0 = performance.now();
  try {
    const value = new Function('print', '"use strict";\\n' + e.data.code + '\\n;' + (e.data.check ? 'return (function(){\\n' + e.data.check + '\\n})();' : ''))(print);
    postMessage({ out, value: value === undefined ? undefined : fmt(value), ms: performance.now() - t0 });
  } catch (err) { postMessage({ out, err: (err && err.name ? err.name + ': ' : '') + (err && err.message || String(err)), ms: performance.now() - t0 }); }
};`;
const url = URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' }));
export function runJs(code, check, limit = 4000) {
  return new Promise((resolve) => {
    const w = new Worker(url);
    const timer = setTimeout(() => { w.terminate(); resolve({ out: [], err: `Stopped after ${limit / 1000} seconds. Is there an endless loop?` }); }, limit);
    w.onmessage = (e) => { clearTimeout(timer); w.terminate(); resolve(e.data); };
    w.postMessage({ code, check });
  });
}
const show = (r) => (r.out.length ? esc(r.out.join('\n')) + '\n' : '') + (r.err ? `<span class="err">${esc(r.err)}</span>` : r.out.length ? '' : '<span class="cnt">Done. Nothing printed.</span>');

$$('.jslab').forEach((el) => {
  const start = el.dataset.code || 'print("hello")';
  el.classList.add('wg');
  el.innerHTML = `<div class="wg-h"><span><b>${esc(el.dataset.title || 'JavaScript lab')}</b></span><span>JavaScript in your browser</span></div>
<div class="pg-ed"><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="JavaScript code"></textarea></div>
<div class="pg-bar"><button type="button" class="tool go run">Run ▸</button><button type="button" class="tool rq">Reset code</button><span class="hint">print(…) shows a value · Ctrl + Enter runs</span></div>
<div class="mg-out" aria-live="polite"><span class="cnt">Press Run.</span></div>`;
  const ta = $('textarea', el), out = $('.mg-out', el);
  ta.value = start;
  const go = async () => {
    out.innerHTML = '<span class="cnt">Running…</span>';
    const r = await runJs(ta.value);
    out.innerHTML = show(r) + (r.ms != null ? `\n<span class="cnt">${r.ms < 1 ? 'under 1' : r.ms.toFixed(0)} ms</span>` : '');
  };
  go();
  $('.run', el).onclick = go;
  $('.rq', el).onclick = () => { ta.value = start; ta.focus(); };
  editorKeys(ta, go);
});

$$('.jsch').forEach((el, n) => {
  const c = el.dataset;
  el.classList.add('chal');
  el.innerHTML = `<div class="ch-h"><p>${esc(c.ask)}</p><span class="cn">Challenge ${chNum(el)}</span><span class="st">SOLVED</span></div>
<div class="pg-ed"><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Your code"></textarea></div>
<div class="pg-bar"><button type="button" class="tool go run">Run and check ▸</button><button type="button" class="tool sol">Show an answer</button><button type="button" class="tool rs">Start over</button><span class="hint">Ctrl + Enter</span></div>
<p class="verdict" aria-live="polite"></p><div class="mg-out res"></div>`;
  const ta = $('textarea', el), out = $('.res', el), v = $('.verdict', el);
  ta.value = c.start || '';
  let want = null;
  const go = async () => {
    const pre = c.setup ? c.setup + '\n;\n' : '';
    if (want === null) want = (await runJs(pre + c.sol, c.check)).value;
    const r = await runJs(pre + ta.value, c.check);
    out.innerHTML = show(r) + (r.err ? '' : `\n<span class="cnt">Check result</span>${esc(r.value ?? 'undefined')}`);
    const ok = !r.err && r.value === want;
    v.className = 'verdict ' + (ok ? 'good' : 'bad');
    v.textContent = ok ? 'Correct. Your code passes the check.' : r.err ? 'Fix the error first.' : `The check gave a different result from the answer's: ${want}`;
    el.classList.toggle('solved', ok);
  };
  $('.run', el).onclick = go;
  $('.rs', el).onclick = () => { ta.value = c.start || ''; v.textContent = ''; out.innerHTML = ''; el.classList.remove('solved'); };
  $('.sol', el).onclick = () => { ta.value = c.sol; go(); };
  editorKeys(ta, go);
});
