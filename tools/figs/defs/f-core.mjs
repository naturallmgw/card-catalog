import { svg, t, rect, box, ar, line, curve, circ, cyl, tbl, doc, path, C } from '../lib.mjs';
const F = {};

F['k1-layers'] = svg(860, 300,
  box(20, 20, 160, 46, 'client', { sub: 'psql, app, driver', subsize: 10.5 }),
  ar(180, 43, 228, 43, { c: 'k', sw: 2, label: 'SQL text', ls: 10 }),
  ...[['connection handler', 'one process or thread per session'], ['parser', 'text → syntax tree'], ['planner / optimiser', 'tree → cheapest plan'], ['executor', 'runs the plan, row by row or in batches']].map(([n, s], i) => [box(230, 20 + i * 58, 260, 46, n, { sub: s, subsize: 10.5, stroke: 'k', sw: 2 }), i < 3 ? ar(360, 66 + i * 58, 360, 76 + i * 58, { c: 'k' }) : '']),
  rect(230, 250, 610, 40, { fill: 'paper2', stroke: 'k', sw: 2 }), t(535, 270, 'storage engine: tables and indexes in pages on disk', { size: 12.5, w: 700 }),
  box(560, 20, 280, 46, 'buffer pool', { sub: 'cached pages in memory', subsize: 10.5, fill: 'paper2' }),
  box(560, 82, 280, 46, 'lock manager', { sub: 'who may read or change what', subsize: 10.5 }),
  box(560, 144, 280, 46, 'log manager (WAL)', { sub: 'changes written first, for recovery', subsize: 10.5 }),
  ar(490, 217, 558, 43, { c: 'mute', dash: '4 3' }), ar(490, 217, 558, 105, { c: 'mute', dash: '4 3' }), ar(490, 217, 558, 167, { c: 'mute', dash: '4 3' }),
  ar(360, 240, 360, 248, { c: 'k' }),
);

F['k2-page'] = svg(860, 250,
  rect(20, 20, 420, 210, { fill: 'paper', stroke: 'k', sw: 2 }),
  rect(20, 20, 420, 34, { fill: 'paper2', stroke: 'k', sw: 1.5, r: 0 }), t(230, 37, 'page header: page id, free space, checksum', { size: 11.5 }),
  ...[0, 1, 2].map((i) => rect(30 + i * 44, 64, 40, 24, { fill: 'paper2', stroke: 'k', r: 2 })), t(300, 76, 'slot array grows →', { size: 11, c: 'mute' }),
  rect(30, 100, 400, 50, { fill: 'none', stroke: 'line', dash: '4 3' }), t(230, 125, 'free space', { size: 12, c: 'mute' }),
  rect(30, 160, 128, 60, { fill: 'paper2', stroke: 'k' }), t(94, 190, 'row 3', { size: 12 }),
  rect(164, 160, 128, 60, { fill: 'paper2', stroke: 'k' }), t(228, 190, 'row 2', { size: 12 }),
  rect(298, 160, 132, 60, { fill: 'paper2', stroke: 'k' }), t(364, 190, 'row 1', { size: 12 }),
  curve(50, 88, 40, 140, 360, 160, { c: 'k' }), curve(94, 88, 120, 140, 228, 160, { c: 'k' }), curve(138, 88, 130, 150, 94, 160, { c: 'k' }),
  t(650, 50, 'A page is the unit of disk I/O', { size: 13, w: 700 }),
  t(650, 80, 'PostgreSQL 8 KB · InnoDB 16 KB · SQLite 4 KB', { size: 12 }),
  t(650, 120, 'Slots at the front point to rows at the back,', { size: 12, sans: true }),
  t(650, 140, 'so rows can move within the page without', { size: 12, sans: true }),
  t(650, 160, 'changing their address (page, slot).', { size: 12, sans: true }),
  t(650, 200, 'Reading one row means reading its whole page.', { size: 12, sans: true, c: 'mute' }),
);

F['k3-buffer'] = svg(860, 250,
  box(20, 30, 150, 50, 'executor', { sub: 'needs page 42', subsize: 10.5 }),
  ar(170, 55, 228, 55, { c: 'k', sw: 2 }),
  rect(230, 20, 380, 130, { fill: 'paper2', stroke: 'k', sw: 2 }), t(420, 36, 'buffer pool (memory)', { size: 12, w: 700, c: 'k' }),
  ...[['7', 0], ['42', 1], ['13*', 0], ['5', 0], ['88*', 0], ['21', 0]].map(([p, hit], i) => box(245 + (i % 3) * 120, 52 + Math.floor(i / 3) * 46, 105, 38, 'page ' + p, { size: 12, stroke: hit ? 'ok' : 'ink', sw: hit ? 2.5 : 1.5 })),
  cyl(680, 30, 160, 110, 'disk', { sub: 'every page' }),
  ar(610, 70, 678, 70, { c: 'mute', label: 'miss: read', ls: 10 }), ar(678, 110, 610, 110, { c: 'mute', label: 'evict, write\nif dirty', ls: 10, ldy: 22 }),
  t(430, 180, 'hit: page 42 is already in memory, so no disk read. * marks a dirty page, changed but not yet written.', { size: 12, sans: true }),
  t(430, 204, 'When the pool is full, an eviction policy (LRU, clock) picks a page to drop.', { size: 12, sans: true, c: 'mute' }),
);

F['k5-lsm'] = svg(860, 260,
  box(20, 30, 150, 46, 'write', { sub: 'put(k, v)', subsize: 10.5 }),
  ar(170, 53, 218, 53, { c: 'k', sw: 2 }),
  box(220, 20, 200, 66, 'memtable', { sub: 'sorted, in memory', subsize: 10.5, stroke: 'k', sw: 2, fill: 'paper2' }),
  box(220, 100, 200, 36, 'write-ahead log', { size: 11.5, w: 400, dash: '4 3' }), ar(320, 86, 320, 98, { c: 'mute' }),
  ar(420, 53, 478, 53, { c: 'k', sw: 2, label: 'flush', ls: 10 }),
  t(560, 14, 'SSTables on disk (sorted, never changed)', { size: 11.5, c: 'mute' }),
  ...[0, 1, 2].map((i) => box(480, 26 + i * 38, 160, 32, `L0 file ${i + 1}`, { size: 11.5, w: 400 })),
  ar(640, 80, 688, 80, { c: 'k', label: 'compact', ls: 10 }),
  box(690, 40, 150, 80, 'L1: one bigger\nmerged file', { size: 11.5, w: 400 }),
  t(430, 175, 'Reads check the memtable, then each file newest first; bloom filters skip files that can\'t hold the key.', { size: 12, sans: true }),
  t(430, 200, 'Writes are fast sequential appends; compaction merges files and drops overwritten and deleted keys.', { size: 12, sans: true, c: 'mute' }),
  t(430, 225, 'Used by RocksDB, LevelDB, Cassandra, ScyllaDB and many more.', { size: 12, sans: true, c: 'mute' }),
);

F['k6-indexes'] = svg(860, 260,
  ...[['B-tree', 'sorted keys', '= < > BETWEEN ORDER BY', 'the default'], ['Hash', 'key → bucket', '= only', 'exact lookups'], ['GIN / inverted', 'value → rows', 'contains, full text', 'arrays, jsonb, words'], ['GiST / R-tree', 'nested boxes', 'overlaps, near', 'ranges, maps'], ['Bitmap', 'one bit per row', 'AND / OR of low-cardinality', 'warehouses'], ['BRIN', 'min/max per block', 'ranges on ordered data', 'huge, time-ordered']].map(([n, how, q, use], i) => {
    const x = 20 + (i % 3) * 280, y = 20 + Math.floor(i / 3) * 112;
    return [rect(x, y, 260, 100, { fill: 'paper', stroke: 'k', sw: 2 }), t(x + 130, y + 18, n, { size: 13.5, w: 700, c: 'k' }), t(x + 130, y + 42, how, { size: 12 }), t(x + 130, y + 62, q, { size: 11.5, c: 'mute' }), t(x + 130, y + 82, 'for: ' + use, { size: 11.5 })];
  }),
  t(430, 248, 'Pick the index for the question: equality, range, containment, overlap or combination.', { size: 12, sans: true }),
);

F['k7-exec'] = svg(860, 280,
  box(330, 14, 200, 40, 'Sort', { sub: 'ORDER BY name', subsize: 10 }),
  box(330, 76, 200, 40, 'Hash Join', { sub: 'members.id = loans.member_id', subsize: 10, stroke: 'k', sw: 2 }),
  box(150, 148, 200, 40, 'Seq Scan members', { size: 12 }),
  box(510, 148, 200, 40, 'Filter', { sub: 'returned IS NULL', subsize: 10 }),
  box(510, 214, 200, 40, 'Seq Scan loans', { size: 12 }),
  ar(430, 74, 430, 56, { c: 'k' }), ar(260, 146, 400, 118, { c: 'k', label: 'build', ls: 10, ldx: -20 }), ar(600, 146, 460, 118, { c: 'k', label: 'probe', ls: 10, ldx: 20 }), ar(610, 212, 610, 190, { c: 'k' }),
  t(140, 230, 'Each operator calls next() on its child\nand passes rows up the tree\n(the iterator or "Volcano" model).', { size: 11.5, sans: true, c: 'mute' }),
);

F['k8-optimiser'] = svg(860, 250,
  box(20, 20, 220, 50, 'SELECT … FROM a JOIN b JOIN c', { size: 11.5, w: 400 }),
  ar(240, 45, 288, 45, { c: 'k', sw: 2 }),
  ...[['(a JOIN b) JOIN c', 'cost 1,240'], ['(a JOIN c) JOIN b', 'cost 98,000'], ['(b JOIN c) JOIN a', 'cost 310']].map(([p, c], i) => box(290, 14 + i * 56, 220, 46, p, { sub: c, subsize: 10.5, stroke: i === 2 ? 'ok' : 'ink', sw: i === 2 ? 2.5 : 1.5 })),
  ar(510, 151, 568, 151, { c: 'ok', sw: 2 }), box(570, 126, 270, 50, 'run the cheapest plan', { stroke: 'ok', sw: 2 }),
  tbl(570, 14, { name: 'statistics', cols: ['table', 'rows', 'distinct'], rows: [['a', '1M', '…'], ['b', '500', '…'], ['c', '20', '…']], widths: [70, 100, 100], size: 11, acc: 'k' }),
  t(430, 210, 'Cost = estimated pages read + CPU, from statistics. Wrong estimates are the usual cause of bad plans.', { size: 12, sans: true }),
);

F['k9-wal'] = svg(860, 250,
  box(20, 30, 170, 50, 'UPDATE …', { sub: 'transaction 812', subsize: 10.5 }),
  ar(190, 55, 248, 55, { c: 'k', sw: 2, label: '1. log first', ls: 10 }),
  rect(250, 30, 330, 50, { fill: 'paper2', stroke: 'k', sw: 2 }),
  ...['LSN 1001 T812 update p42', 'LSN 1002 T812 COMMIT'].map((s, i) => t(415, 46 + i * 18, s, { size: 11.5 })),
  ar(580, 55, 638, 55, { c: 'k', sw: 2, label: '2. fsync', ls: 10 }),
  cyl(640, 20, 200, 80, 'WAL on disk', { sub: 'durable now' }),
  box(250, 120, 330, 44, 'page 42 in the buffer pool (dirty)', { size: 12, w: 400 }),
  ar(580, 142, 638, 142, { c: 'mute', dash: '4 3' }), t(609, 182, '3. later:\ncheckpoint', { size: 10, c: 'mute' }),
  cyl(640, 112, 200, 64, 'data files', {}),
  t(430, 205, 'After a crash, the database replays the log from the last checkpoint (redo),', { size: 12, sans: true }),
  t(430, 227, 'and undoes changes of transactions that never committed (undo).', { size: 12, sans: true, c: 'mute' }),
);

F['k10-anomalies'] = svg(860, 260,
  t(130, 16, 'Lost update', { size: 13, w: 700, c: 'k' }),
  tbl(20, 28, { cols: ['T1', 'T2'], rows: [['read copies = 2', ''], ['', 'read copies = 2'], ['write 3', ''], ['', 'write 3 ← one lost']], widths: [120, 130], size: 11 }),
  t(430, 16, 'Write skew', { size: 13, w: 700, c: 'k' }),
  tbl(310, 28, { cols: ['T1 (Dr A)', 'T2 (Dr B)'], rows: [['2 on call? yes', '2 on call? yes'], ['A goes off', 'B goes off'], ['commit', 'commit → 0 on call']], widths: [120, 120], size: 11 }),
  tbl(590, 28, { name: 'isolation levels', cols: ['level', 'prevents'], rows: [['read committed', 'dirty reads'], ['repeatable read', '+ non-repeatable'], ['serializable', 'all anomalies']], widths: [120, 130], size: 11, acc: 'k' }),
  t(430, 200, 'Two-phase locking or MVCC snapshots decide what each transaction sees and when it must wait or retry.', { size: 12, sans: true }),
  t(430, 224, 'Stronger isolation means fewer surprises and more waiting, aborts and retries.', { size: 12, sans: true, c: 'mute' }),
);

F['k11-mvcc'] = svg(860, 250,
  t(200, 16, 'versions of row "book 7"', { size: 12, w: 700, c: 'k' }),
  ...[['copies 2', 'xmin 100', 'xmax 140'], ['copies 1', 'xmin 140', 'xmax 155'], ['copies 2', 'xmin 155', 'xmax –']].map(([v, a, b], i) => [rect(20 + i * 130, 26, 120, 84, { stroke: i === 2 ? 'ok' : 'ink', sw: i === 2 ? 2.5 : 1.5 }), t(80 + i * 130, 50, v, { w: 700 }), t(80 + i * 130, 76, a, { size: 11, c: 'mute' }), t(80 + i * 130, 94, b, { size: 11, c: 'mute' }), i < 2 ? ar(140 + i * 130, 63, 148 + i * 130, 63, { c: 'k' }) : '']),
  box(450, 30, 390, 44, 'snapshot of transaction 150: sees xmin ≤ 150 committed', { size: 11.5, w: 400 }),
  t(645, 92, '→ reads "copies 1" even while 155 commits a change', { size: 11.5, c: 'mute' }),
  t(430, 140, 'Writers make new versions instead of overwriting, so readers never wait for writers.', { size: 12, sans: true }),
  t(430, 165, 'PostgreSQL keeps old versions in the table and VACUUM removes them;', { size: 12, sans: true, c: 'mute' }),
  t(430, 185, 'InnoDB and Oracle keep them in an undo log; WiredTiger keeps them in memory.', { size: 12, sans: true, c: 'mute' }),
);

F['k12-replication'] = svg(860, 250,
  cyl(40, 30, 170, 80, 'leader', { sub: 'writes' }),
  cyl(340, 10, 170, 70, 'follower 1', { sub: 'sync' }), cyl(340, 120, 170, 70, 'follower 2', { sub: 'async, lag 2 s' }),
  ar(210, 60, 338, 45, { c: 'k', sw: 2, label: 'WAL / binlog', ls: 10 }), ar(210, 80, 338, 155, { c: 'k', sw: 2, dash: '5 4' }),
  box(580, 20, 260, 54, 'synchronous', { sub: 'commit waits for the follower: no loss, slower', subsize: 10 }),
  box(580, 90, 260, 54, 'asynchronous', { sub: 'commit returns at once: fast, may lose the last writes', subsize: 10 }),
  box(580, 160, 260, 54, 'physical vs logical', { sub: 'copy bytes of pages, or row changes', subsize: 10 }),
  t(290, 225, 'Followers serve reads and take over on failover.', { size: 12, sans: true, c: 'mute' }),
);

F['k13-ring'] = svg(860, 270,
  circ(200, 135, 100, '', { fill: 'none', stroke: 'k', sw: 2 }),
  ...[['A', 0], ['B', 120], ['C', 240]].map(([n, deg]) => { const r = deg * Math.PI / 180; return circ(200 + 100 * Math.sin(r), 135 - 100 * Math.cos(r), 18, n, { fill: 'paper2', stroke: 'k', sw: 2 }); }),
  ...[['k1', 40], ['k2', 160], ['k3', 200], ['k4', 300]].map(([n, deg]) => { const r = deg * Math.PI / 180; return [circ(200 + 100 * Math.sin(r), 135 - 100 * Math.cos(r), 6, '', { fill: 'acc', stroke: 'acc' }), t(200 + 125 * Math.sin(r), 135 - 125 * Math.cos(r), n, { size: 11, c: 'acc' })]; }),
  t(200, 135, 'hash ring', { size: 12, c: 'mute' }),
  t(600, 40, 'Each key goes to the next server clockwise.', { size: 12, sans: true }),
  t(600, 70, 'k1 → B, k2 and k3 → C, k4 → A', { size: 12 }),
  t(600, 110, 'Add server D: only the keys between D and', { size: 12, sans: true }),
  t(600, 130, 'the server before it move, not almost all keys', { size: 12, sans: true }),
  t(600, 150, 'as with hash(key) mod N.', { size: 12, sans: true }),
  t(600, 190, 'Virtual nodes: each server takes many points', { size: 12, sans: true, c: 'mute' }),
  t(600, 210, 'on the ring, so load spreads evenly.', { size: 12, sans: true, c: 'mute' }),
);

F['k14-raft'] = svg(860, 260,
  ...[['follower', 120], ['candidate', 430], ['leader', 740]].map(([n, x]) => circ(x, 80, 48, n, { size: 12, stroke: n === 'leader' ? 'ok' : 'k', sw: 2.5 })),
  ar(170, 70, 380, 70, { c: 'k', label: 'no heartbeat: timeout', ls: 10 }),
  ar(480, 70, 690, 70, { c: 'ok', label: 'votes from a majority', ls: 10 }),
  curve(400, 122, 300, 170, 150, 125, { c: 'mute', label: 'sees a newer term', lx: 280, ly: 172, ls: 10 }),
  curve(720, 126, 450, 220, 140, 128, { c: 'mute', label: 'sees a newer term: steps down', lx: 440, ly: 205, ls: 10 }),
  t(430, 245, 'The leader appends entries to every log; an entry is committed once a majority has stored it.', { size: 12, sans: true }),
);

F['k15-own'] = svg(860, 260,
  box(20, 20, 200, 44, 'query: get / put / scan', { size: 12, w: 400 }),
  ar(220, 42, 268, 42, { c: 'k', sw: 2 }),
  box(270, 20, 180, 44, 'parser', { size: 12, stroke: 'k', sw: 2 }),
  ar(450, 42, 498, 42, { c: 'k', sw: 2 }),
  box(500, 20, 160, 44, 'executor', { size: 12, stroke: 'k', sw: 2 }),
  ar(580, 64, 580, 98, { c: 'k', sw: 2 }),
  box(440, 100, 280, 50, 'B+ tree index over pages', { size: 12, stroke: 'k', sw: 2 }),
  box(440, 170, 130, 44, 'pager + cache', { size: 11.5 }), box(590, 170, 130, 44, 'WAL + recovery', { size: 11.5 }),
  ar(505, 150, 505, 168, { c: 'k' }), ar(655, 150, 655, 168, { c: 'k' }),
  cyl(740, 100, 100, 110, 'db file', { sub: '+ log' }),
  t(200, 130, 'Build it in stages,\ntesting each one:', { size: 12, sans: true }),
  t(200, 185, '1 log · 2 pages · 3 tree\n4 recovery · 5 queries', { size: 12 }),
);

export default F;
