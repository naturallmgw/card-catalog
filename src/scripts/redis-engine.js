// A small in-memory Redis for the lessons: strings, hashes, lists, sets, sorted sets, expiry.
// It runs one command per line and formats replies the way redis-cli does. Not the real server.
export class MiniRedis {
  constructor(now = () => Date.now()) { this.d = new Map(); this.exp = new Map(); this.now = now; this.queue = null; this.subs = 0; }
  _alive(k) { const e = this.exp.get(k); if (e != null && e <= this.now()) { this.d.delete(k); this.exp.delete(k); } return this.d.has(k); }
  _get(k, type) { if (!this._alive(k)) return undefined; const v = this.d.get(k); if (type && v.t !== type) throw new Error('WRONGTYPE Operation against a key holding the wrong kind of value'); return v; }
  _make(k, t, init) { let v = this._get(k, t); if (!v) { v = { t, v: init() }; this.d.set(k, v); } return v; }
  _int(s) { if (!/^-?\d+$/.test(String(s))) throw new Error('ERR value is not an integer or out of range'); return parseInt(s, 10); }
  _num(s) { if (s === '+inf') return Infinity; if (s === '-inf') return -Infinity; const x = Number(String(s).replace(/^\(/, '')); if (Number.isNaN(x)) throw new Error('ERR value is not a valid float'); return x; }
  _zsorted(z) { return [...z.entries()].sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)); }
  _range(arr, s, e) { const n = arr.length; let a = this._int(s), b = this._int(e); if (a < 0) a = Math.max(0, n + a); if (b < 0) b = n + b; return arr.slice(a, b + 1); }
  _glob(p) { return new RegExp('^' + p.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$'); }
  exec(args) {
    const cmd = args[0].toUpperCase(), a = args.slice(1);
    if (this.queue && !['EXEC', 'DISCARD', 'MULTI'].includes(cmd)) { this.queue.push(args); return { s: 'QUEUED' }; }
    const need = (n) => { if (a.length < n) throw new Error(`ERR wrong number of arguments for '${cmd.toLowerCase()}' command`); };
    const bulk = (x) => (x == null ? null : String(x));
    switch (cmd) {
      case 'PING': return { s: a[0] ?? 'PONG' };
      case 'SET': {
        need(2); const [k, v] = a; let ex = null, nx = false, xx = false;
        for (let i = 2; i < a.length; i++) { const o = a[i].toUpperCase(); if (o === 'EX') ex = this._int(a[++i]) * 1000; else if (o === 'PX') ex = this._int(a[++i]); else if (o === 'NX') nx = true; else if (o === 'XX') xx = true; else throw new Error('ERR syntax error'); }
        const has = this._alive(k); if ((nx && has) || (xx && !has)) return null;
        this.d.set(k, { t: 'string', v: String(v) }); if (ex != null) this.exp.set(k, this.now() + ex); else this.exp.delete(k); return { s: 'OK' };
      }
      case 'GET': { need(1); const v = this._get(a[0], 'string'); return v ? v.v : null; }
      case 'MGET': return a.map((k) => { const v = this._alive(k) ? this.d.get(k) : null; return v && v.t === 'string' ? v.v : null; });
      case 'MSET': for (let i = 0; i < a.length; i += 2) { this.d.set(a[i], { t: 'string', v: a[i + 1] }); this.exp.delete(a[i]); } return { s: 'OK' };
      case 'SETNX': return this.exec(['SET', a[0], a[1], 'NX']) ? 1 : 0;
      case 'APPEND': { const v = this._make(a[0], 'string', () => ''); v.v += a[1]; return v.v.length; }
      case 'STRLEN': { const v = this._get(a[0], 'string'); return v ? v.v.length : 0; }
      case 'INCR': case 'DECR': case 'INCRBY': case 'DECRBY': {
        need(cmd.endsWith('BY') ? 2 : 1); const v = this._make(a[0], 'string', () => '0');
        const by = cmd === 'INCR' ? 1 : cmd === 'DECR' ? -1 : cmd === 'INCRBY' ? this._int(a[1]) : -this._int(a[1]);
        v.v = String(this._int(v.v) + by); return parseInt(v.v, 10);
      }
      case 'DEL': return a.reduce((n, k) => n + (this._alive(k) ? (this.d.delete(k), this.exp.delete(k), 1) : 0), 0);
      case 'EXISTS': return a.reduce((n, k) => n + (this._alive(k) ? 1 : 0), 0);
      case 'TYPE': return { s: this._alive(a[0]) ? this.d.get(a[0]).t : 'none' };
      case 'KEYS': { need(1); const re = this._glob(a[0]); return [...this.d.keys()].filter((k) => this._alive(k) && re.test(k)).sort(); }
      case 'EXPIRE': case 'PEXPIRE': { need(2); if (!this._alive(a[0])) return 0; this.exp.set(a[0], this.now() + this._int(a[1]) * (cmd === 'EXPIRE' ? 1000 : 1)); return 1; }
      case 'PERSIST': return this._alive(a[0]) && this.exp.delete(a[0]) ? 1 : 0;
      case 'TTL': case 'PTTL': { if (!this._alive(a[0])) return -2; const e = this.exp.get(a[0]); if (e == null) return -1; const ms = e - this.now(); return cmd === 'TTL' ? Math.ceil(ms / 1000) : ms; }
      case 'FLUSHALL': case 'FLUSHDB': this.d.clear(); this.exp.clear(); return { s: 'OK' };
      case 'DBSIZE': return [...this.d.keys()].filter((k) => this._alive(k)).length;
      case 'HSET': { need(3); const h = this._make(a[0], 'hash', () => new Map()); let n = 0; for (let i = 1; i < a.length; i += 2) { if (!h.v.has(a[i])) n++; h.v.set(a[i], String(a[i + 1])); } return n; }
      case 'HGET': { const h = this._get(a[0], 'hash'); return h ? bulk(h.v.get(a[1])) : null; }
      case 'HMGET': { const h = this._get(a[0], 'hash'); return a.slice(1).map((f) => (h ? bulk(h.v.get(f)) : null)); }
      case 'HGETALL': { const h = this._get(a[0], 'hash'); return h ? [...h.v.entries()].flat() : []; }
      case 'HDEL': { const h = this._get(a[0], 'hash'); if (!h) return 0; const n = a.slice(1).reduce((c, f) => c + (h.v.delete(f) ? 1 : 0), 0); if (!h.v.size) this.d.delete(a[0]); return n; }
      case 'HINCRBY': { const h = this._make(a[0], 'hash', () => new Map()); const v = this._int(h.v.get(a[1]) ?? '0') + this._int(a[2]); h.v.set(a[1], String(v)); return v; }
      case 'HKEYS': { const h = this._get(a[0], 'hash'); return h ? [...h.v.keys()] : []; }
      case 'HLEN': { const h = this._get(a[0], 'hash'); return h ? h.v.size : 0; }
      case 'HEXISTS': { const h = this._get(a[0], 'hash'); return h && h.v.has(a[1]) ? 1 : 0; }
      case 'LPUSH': case 'RPUSH': { need(2); const l = this._make(a[0], 'list', () => []); for (const x of a.slice(1)) cmd === 'LPUSH' ? l.v.unshift(x) : l.v.push(x); return l.v.length; }
      case 'LPOP': case 'RPOP': { const l = this._get(a[0], 'list'); if (!l) return null; const x = cmd === 'LPOP' ? l.v.shift() : l.v.pop(); if (!l.v.length) this.d.delete(a[0]); return x; }
      case 'LRANGE': { need(3); const l = this._get(a[0], 'list'); return l ? this._range(l.v, a[1], a[2]) : []; }
      case 'LLEN': { const l = this._get(a[0], 'list'); return l ? l.v.length : 0; }
      case 'LTRIM': { const l = this._get(a[0], 'list'); if (l) l.v = this._range(l.v, a[1], a[2]); return { s: 'OK' }; }
      case 'LINDEX': { const l = this._get(a[0], 'list'); if (!l) return null; let i = this._int(a[1]); if (i < 0) i += l.v.length; return bulk(l.v[i]); }
      case 'SADD': { need(2); const s = this._make(a[0], 'set', () => new Set()); let n = 0; for (const x of a.slice(1)) if (!s.v.has(x)) { s.v.add(x); n++; } return n; }
      case 'SREM': { const s = this._get(a[0], 'set'); if (!s) return 0; return a.slice(1).reduce((c, x) => c + (s.v.delete(x) ? 1 : 0), 0); }
      case 'SMEMBERS': { const s = this._get(a[0], 'set'); return s ? [...s.v].sort() : []; }
      case 'SISMEMBER': { const s = this._get(a[0], 'set'); return s && s.v.has(a[1]) ? 1 : 0; }
      case 'SCARD': { const s = this._get(a[0], 'set'); return s ? s.v.size : 0; }
      case 'SINTER': case 'SUNION': case 'SDIFF': {
        const sets = a.map((k) => (this._get(k, 'set') || { v: new Set() }).v);
        let r = new Set(sets[0]);
        for (const s of sets.slice(1)) r = cmd === 'SINTER' ? new Set([...r].filter((x) => s.has(x))) : cmd === 'SUNION' ? new Set([...r, ...s]) : new Set([...r].filter((x) => !s.has(x)));
        return [...r].sort();
      }
      case 'ZADD': { need(3); const z = this._make(a[0], 'zset', () => new Map()); let n = 0; for (let i = 1; i < a.length; i += 2) { if (!z.v.has(a[i + 1])) n++; z.v.set(a[i + 1], this._num(a[i])); } return n; }
      case 'ZINCRBY': { const z = this._make(a[0], 'zset', () => new Map()); const v = (z.v.get(a[2]) ?? 0) + this._num(a[1]); z.v.set(a[2], v); return String(v); }
      case 'ZSCORE': { const z = this._get(a[0], 'zset'); return z && z.v.has(a[1]) ? String(z.v.get(a[1])) : null; }
      case 'ZCARD': { const z = this._get(a[0], 'zset'); return z ? z.v.size : 0; }
      case 'ZREM': { const z = this._get(a[0], 'zset'); if (!z) return 0; return a.slice(1).reduce((c, x) => c + (z.v.delete(x) ? 1 : 0), 0); }
      case 'ZRANK': case 'ZREVRANK': { const z = this._get(a[0], 'zset'); if (!z || !z.v.has(a[1])) return null; let s = this._zsorted(z.v); if (cmd === 'ZREVRANK') s = s.reverse(); return s.findIndex(([m]) => m === a[1]); }
      case 'ZRANGE': case 'ZREVRANGE': {
        need(3); const z = this._get(a[0], 'zset'); const opts = a.slice(3).map((x) => x.toUpperCase());
        let s = z ? this._zsorted(z.v) : []; if (cmd === 'ZREVRANGE' || opts.includes('REV')) s = s.reverse();
        s = this._range(s, a[1], a[2]); return opts.includes('WITHSCORES') ? s.flatMap(([m, v]) => [m, String(v)]) : s.map(([m]) => m);
      }
      case 'ZRANGEBYSCORE': { const z = this._get(a[0], 'zset'); const lo = this._num(a[1]), hi = this._num(a[2]); const s = z ? this._zsorted(z.v).filter(([, v]) => v >= lo && v <= hi) : []; return a.slice(3).some((x) => x.toUpperCase() === 'WITHSCORES') ? s.flatMap(([m, v]) => [m, String(v)]) : s.map(([m]) => m); }
      case 'MULTI': this.queue = []; return { s: 'OK' };
      case 'DISCARD': this.queue = null; return { s: 'OK' };
      case 'EXEC': { if (!this.queue) throw new Error('ERR EXEC without MULTI'); const q = this.queue; this.queue = null; return q.map((c) => { try { return this.exec(c); } catch (e) { return { e: e.message }; } }); }
      case 'PUBLISH': return 0;
      case 'SUBSCRIBE': return { s: `Subscribed to ${a.join(', ')} (in this playground nothing else publishes, so no messages arrive)` };
      default: throw new Error(`ERR unknown command '${args[0]}'`);
    }
  }
}
// split a line into arguments, honouring "double" and 'single' quotes
export function parse(line) {
  const out = []; const re = /"((?:\\.|[^"\\])*)"|'([^']*)'|(\S+)/g; let m;
  while ((m = re.exec(line))) out.push(m[1] != null ? m[1].replace(/\\(.)/g, '$1') : m[2] != null ? m[2] : m[3]);
  return out;
}
// format a reply like redis-cli
export function fmt(r, ind = '') {
  if (r === null || r === undefined) return '(nil)';
  if (typeof r === 'number') return `(integer) ${r}`;
  if (typeof r === 'string') return JSON.stringify(r);
  if (Array.isArray(r)) { if (!r.length) return '(empty array)'; const w = String(r.length).length; return r.map((x, i) => `${i ? ind : ''}${String(i + 1).padStart(w)}) ${fmt(x, ind + ' '.repeat(w + 2))}`).join('\n'); }
  if (r.e) return `(error) ${r.e}`;
  return r.s;
}
// run a script: one command per line; # starts a comment. Returns [{ cmd, out, err }]
export function runScript(db, text) {
  const res = [];
  for (const raw of text.split('\n')) {
    const line = raw.replace(/^\s*#.*$/, '').trim(); if (!line) continue;
    const args = parse(line);
    try { res.push({ cmd: line, out: fmt(db.exec(args)) }); } catch (e) { res.push({ cmd: line, out: `(error) ${e.message}`, err: true }); }
  }
  return res;
}
