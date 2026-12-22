// Redis playgrounds (.redispg) and auto-checked challenges (.redisch), on the MiniRedis engine.
import { MiniRedis, runScript } from './redis-engine.js';
import { $, $$, esc, editorKeys, chNum } from './util.js';

const fresh = (setup) => { const db = new MiniRedis(); if (setup) runScript(db, setup); return db; };
const show = (res) => res.map((r) => `<div class="rl"><span class="rp">&gt; ${esc(r.cmd)}</span>\n<span class="${r.err ? 'err' : 'ro'}">${esc(r.out)}</span></div>`).join('');

$$('.redispg').forEach((el) => {
  const start = el.dataset.code || 'PING', setup = el.dataset.setup;
  el.classList.add('wg');
  el.innerHTML = `<div class="wg-h"><span><b>${esc(el.dataset.title || 'Redis playground')}</b></span><span>redis-cli style, in your browser</span></div>
<div class="pg-ed"><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Redis commands"></textarea></div>
<div class="pg-bar"><button type="button" class="tool go run">Run ▸</button><button type="button" class="tool rq">Reset commands</button><button type="button" class="tool rd">Reset data</button><span class="hint">one command per line · # starts a comment</span></div>
<div class="mg-out rd-out" aria-live="polite"></div>`;
  const ta = $('textarea', el), out = $('.rd-out', el);
  ta.value = start;
  let db = fresh(setup), lastWrite = null;
  const go = () => {
    const q = ta.value, again = q === lastWrite && /\b(SET|INCR|DECR|HSET|HINCRBY|LPUSH|RPUSH|SADD|ZADD|ZINCRBY|DEL|APPEND|MSET|EXPIRE|LPOP|RPOP|SREM|ZREM|HDEL|LTRIM)\b/i.test(q);
    if (again) db = fresh(setup);
    out.innerHTML = (again ? '<span class="cnt">Ran on fresh data, because these commands change the data and running them twice would apply the change twice.</span>\n' : '') + show(runScript(db, q));
    lastWrite = q;
  };
  go();
  $('.run', el).onclick = go;
  $('.rq', el).onclick = () => { ta.value = start; ta.focus(); };
  $('.rd', el).onclick = () => { db = fresh(setup); lastWrite = null; out.innerHTML = '<span class="cnt">Data reset.</span>'; };
  editorKeys(ta, go);
});

$$('.redisch').forEach((el, n) => {
  const c = el.dataset;
  const result = (code) => { const db = fresh(c.setup); const r = runScript(db, code); return c.check ? runScript(db, c.check) : r.slice(-1); };
  const text = (res) => res.map((r) => r.out).join('\n');
  el.classList.add('chal');
  el.innerHTML = `<div class="ch-h"><p>${esc(c.ask)}</p><span class="cn">Challenge ${chNum(el)}</span><span class="st">SOLVED</span></div>
<div class="pg-ed"><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Your commands"></textarea></div>
<div class="pg-bar"><button type="button" class="tool go run">Run and check ▸</button><button type="button" class="tool sol">Show an answer</button><button type="button" class="tool rs">Start over</button><span class="hint">Ctrl + Enter</span></div>
<p class="verdict" aria-live="polite"></p><div class="mg-out res"></div>`;
  const ta = $('textarea', el), out = $('.res', el), v = $('.verdict', el);
  ta.value = c.start || '';
  const want = text(result(c.sol));
  const go = () => {
    const got = result(ta.value);
    out.innerHTML = show(got);
    const ok = text(got) === want;
    v.className = 'verdict ' + (ok ? 'good' : 'bad');
    v.textContent = ok ? 'Correct. That matches the answer exactly.' : (c.check ? `Checked by running: ${c.check.replace(/\n/g, ' · ')}. ` : '') + 'The result differs from the answer.';
    el.classList.toggle('solved', ok);
  };
  $('.run', el).onclick = go;
  $('.rs', el).onclick = () => { ta.value = c.start || ''; v.textContent = ''; out.innerHTML = ''; el.classList.remove('solved'); };
  $('.sol', el).onclick = () => { ta.value = c.sol; go(); };
  editorKeys(ta, go);
});
