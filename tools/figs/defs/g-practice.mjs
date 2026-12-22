import { svg, t, rect, box, ar, line, curve, circ, cyl, tbl, doc, path, C } from '../lib.mjs';
const F = {};

F['p1-driver'] = svg(860, 250,
  box(20, 30, 170, 60, 'your app', { sub: 'Python, JS, Java, C#', subsize: 10.5 }),
  ar(190, 60, 238, 60, { c: 'p', sw: 2 }),
  box(240, 30, 170, 60, 'driver', { sub: 'speaks the wire protocol', subsize: 10.5, stroke: 'p', sw: 2 }),
  ar(410, 60, 458, 60, { c: 'p', sw: 2 }),
  rect(460, 20, 200, 200, { fill: 'paper2', stroke: 'p', sw: 2 }), t(560, 38, 'connection pool', { size: 12.5, w: 700 }),
  ...[0, 1, 2, 3].map((i) => box(480, 56 + i * 40, 160, 30, i < 2 ? 'busy' : 'idle', { size: 11.5, w: 400, fill: i < 2 ? 'paper' : 'bg', stroke: i < 2 ? 'p' : 'mute' })),
  ...[0, 1].map((i) => ar(640, 71 + i * 40, 718, 110, { c: 'p' })),
  cyl(720, 50, 120, 120, 'database', { sub: 'max 100 conns' }),
  t(115, 150, 'connection string:', { size: 11.5, c: 'mute' }),
  t(115, 172, 'postgres://app@db:5432/library', { size: 11 }),
  t(225, 210, 'prepared statement: the SQL is sent once\nwith ? placeholders, then only the values', { size: 11.5, sans: true }),
);

F['p2-injection'] = svg(860, 270,
  rect(20, 20, 400, 230, { fill: 'paper', stroke: 'rule', sw: 2 }), t(220, 40, 'string concatenation', { size: 13, w: 700, c: 'rule' }),
  t(30, 70, '"... WHERE name = \'" + input + "\'"', { size: 11.5, a: 'start' }),
  t(30, 100, 'input:  x\' OR \'1\'=\'1', { size: 12, a: 'start', c: 'mute' }),
  ar(220, 115, 220, 140, { c: 'rule' }),
  rect(30, 145, 380, 44, { fill: 'paper2', stroke: 'rule', dash: '4 3' }),
  t(220, 167, "WHERE name = 'x' OR '1'='1'", { size: 12, w: 700 }),
  t(220, 220, 'the input became code: every row matches', { size: 12, sans: true, c: 'rule' }),
  rect(440, 20, 400, 230, { fill: 'paper', stroke: 'ok', sw: 2 }), t(640, 40, 'parameterised query', { size: 13, w: 700, c: 'ok' }),
  t(450, 70, '"... WHERE name = ?"   [input]', { size: 11.5, a: 'start' }),
  t(450, 100, 'input:  x\' OR \'1\'=\'1', { size: 12, a: 'start', c: 'mute' }),
  ar(640, 115, 640, 140, { c: 'ok' }),
  rect(450, 145, 380, 44, { fill: 'paper2', stroke: 'ok', dash: '4 3' }),
  t(640, 167, "name equals the text  x' OR '1'='1", { size: 12, w: 700 }),
  t(640, 220, 'the input stays data: no row matches', { size: 12, sans: true, c: 'ok' }),
);

F['p3-orm'] = svg(860, 280,
  box(20, 30, 180, 56, 'Member object', { sub: 'member.loans', subsize: 11 }),
  ar(200, 58, 258, 58, { c: 'p', sw: 2, both: true }),
  box(260, 30, 180, 56, 'ORM', { sub: 'maps classes ↔ tables', subsize: 10.5, stroke: 'p', sw: 2 }),
  ar(440, 58, 498, 58, { c: 'p', sw: 2, both: true }),
  box(500, 30, 340, 56, 'SQL', { sub: 'SELECT … FROM members / loans', subsize: 10.5 }),
  t(220, 130, 'N + 1 queries (lazy loading in a loop)', { size: 12.5, w: 700, c: 'rule' }),
  rect(20, 145, 400, 120, { fill: 'paper', stroke: 'rule' }),
  t(30, 165, 'SELECT * FROM members;            -- 1', { size: 11, a: 'start' }),
  ...[1, 2, 3].map((i) => t(30, 165 + i * 22, `SELECT * FROM loans WHERE member_id = ${i};`, { size: 11, a: 'start' })),
  t(30, 253, '… one more per member: 6 members, 7 queries', { size: 11, a: 'start', c: 'mute' }),
  t(640, 130, 'eager loading: 1 or 2 queries', { size: 12.5, w: 700, c: 'ok' }),
  rect(440, 145, 400, 120, { fill: 'paper', stroke: 'ok' }),
  t(450, 175, 'SELECT * FROM members;', { size: 11, a: 'start' }),
  t(450, 200, 'SELECT * FROM loans', { size: 11, a: 'start' }),
  t(450, 222, '  WHERE member_id IN (1, 2, 3, 4, 5, 6);', { size: 11, a: 'start' }),
  t(450, 250, 'or one JOIN', { size: 11, a: 'start', c: 'mute' }),
);

F['p4-expand'] = svg(860, 250,
  line(30, 120, 830, 120, { c: 'mute', sw: 2 }),
  ...[['1 expand', 'ADD COLUMN email_address'], ['2 write both', 'app writes old and new'], ['3 backfill', 'copy old rows in batches'], ['4 read new', 'app reads email_address'], ['5 stop old', 'app writes only new'], ['6 contract', 'DROP COLUMN email']].map(([a, b], i) => [
    circ(80 + i * 140, 120, 9, '', { fill: i === 0 || i === 5 ? 'p' : 'paper', stroke: 'p', sw: 2 }),
    t(80 + i * 140, i % 2 ? 160 : 80, a, { size: 12.5, w: 700, c: 'p' }),
    t(80 + i * 140, i % 2 ? 182 : 58, b, { size: 10.5 }),
  ]),
  t(430, 225, 'Every step is a separate deploy, and the app works with the schema before and after each one.', { size: 12, sans: true }),
);

F['p5-pitr'] = svg(860, 230,
  line(30, 110, 830, 110, { c: 'ink', sw: 2 }),
  ...['Sun', 'Mon', 'Tue', 'Wed', 'Thu'].map((d, i) => [line(60 + i * 180, 104, 60 + i * 180, 116, { sw: 1.5 }), t(60 + i * 180, 130, d, { size: 11.5, c: 'mute' })]),
  box(30, 40, 120, 40, 'full backup', { size: 11.5, stroke: 'p', sw: 2 }), ar(60, 80, 60, 103, { c: 'p' }),
  rect(60, 95, 680, 8, { fill: 'p', stroke: 'none', r: 2, op: 0.5 }), t(400, 82, 'WAL / binlog / oplog archived continuously', { size: 11.5 }),
  line(645, 60, 645, 160, { c: 'rule', sw: 2, dash: '5 3' }), t(645, 172, 'Wed 14:03', { size: 11.5, c: 'rule', w: 700 }), t(645, 190, 'DELETE without WHERE', { size: 11, c: 'rule' }),
  line(630, 60, 630, 110, { c: 'ok', sw: 2 }), t(560, 48, 'restore to 14:02', { size: 11.5, c: 'ok', w: 700 }),
  t(430, 215, 'Restore the last full backup, then replay the log up to just before the mistake.', { size: 12, sans: true }),
);

F['p6-metrics'] = svg(860, 240,
  ...[['queries / s', '1,240', 'mute'], ['p95 latency', '38 ms', 'ok'], ['connections', '92 / 100', 'rule'], ['cache hit ratio', '99.2 %', 'ok'], ['replication lag', '0.4 s', 'ok'], ['disk used', '71 %', 'brass']].map(([n, v, c], i) => {
    const x = 20 + (i % 3) * 280, y = 20 + Math.floor(i / 3) * 100;
    return [rect(x, y, 260, 84, { fill: 'paper', stroke: c === 'mute' ? 'ink' : c, sw: 2 }), t(x + 14, y + 22, n, { size: 12, a: 'start', c: 'mute' }), t(x + 14, y + 54, v, { size: 26, a: 'start', w: 700, c: c === 'mute' ? 'ink' : c })];
  }),
  t(430, 222, 'Connections near the limit is the warning here: alert before it reaches 100.', { size: 12, sans: true }),
);

F['p7-managed'] = svg(860, 270,
  rect(20, 20, 400, 230, { fill: 'paper2', stroke: 'p', sw: 2 }), t(220, 42, 'the provider does', { size: 13, w: 700, c: 'p' }),
  ...['hardware, disks and networking', 'installing and patching the database', 'automated backups and snapshots', 'failover to a standby', 'metrics and logs collected'].map((s, i) => t(40, 78 + i * 34, '✓ ' + s, { size: 12, a: 'start' })),
  rect(440, 20, 400, 230, { fill: 'paper', stroke: 'ink', sw: 2 }), t(640, 42, 'still your job', { size: 13, w: 700 }),
  ...['schema, indexes and slow queries', 'who can connect, and from where', 'testing restores, choosing retention', 'choosing instance size and costs', 'upgrading major versions on time'].map((s, i) => t(460, 78 + i * 34, '• ' + s, { size: 12, a: 'start' })),
);

F['p8-test'] = svg(860, 230,
  ...[['start database', 'container or temp file'], ['run migrations', 'same as production'], ['each test', 'BEGIN … ROLLBACK'], ['tear down', 'container removed']].map(([a, b], i) => [
    box(20 + i * 212, 40, 186, 64, a, { sub: b, subsize: 10.5, stroke: i === 2 ? 'p' : 'ink', sw: i === 2 ? 2 : 1.5 }),
    i < 3 ? ar(206 + i * 212, 72, 230 + i * 212, 72, { c: 'p', sw: 2 }) : '',
  ]),
  curve(510, 104, 530, 160, 470, 104, { c: 'p', label: 'once per test', lx: 500, ly: 150 }),
  t(430, 195, 'Each test sees the same clean data, and the real database catches what a fake would miss.', { size: 12, sans: true }),
);

F['p9-library'] = svg(860, 300,
  t(200, 22, 'relational: six tables', { size: 13, w: 700, c: 'p' }),
  ...[['members', 20, 40], ['books', 160, 40], ['copies', 300, 40], ['loans', 90, 150], ['holds', 230, 150], ['fines', 90, 240]].map(([n, x, y]) => box(x, y, 110, 40, n, { size: 12, stroke: 'p' })),
  ar(270, 60, 298, 60, { c: 'mute', label: '1:N', ls: 10 }), ar(355, 80, 160, 148, { c: 'mute' }), ar(75, 80, 130, 148, { c: 'mute' }),
  ar(75, 80, 270, 148, { c: 'mute', dash: '4 3' }), ar(215, 80, 285, 148, { c: 'mute', dash: '4 3' }), ar(145, 190, 145, 238, { c: 'mute' }),
  line(440, 20, 440, 285, { c: 'line', sw: 1.5, dash: '4 3' }),
  t(650, 22, 'documents: three collections', { size: 13, w: 700, c: 'm' }),
  doc(460, 40, 180, ['{ _id: 1, name: "Ayesha",', '  holds: [ ... ],', '  fines: [ ... ] }'], { title: 'members', acc: 'm', size: 11 }),
  doc(660, 40, 180, ['{ _id: 3, title: ...,', '  copies: [ ... ] }'], { title: 'books', acc: 'm', size: 11 }),
  doc(560, 150, 200, ['{ book_id: 3, member_id: 1,', '  member: { name: ... },', '  returned: null }'], { title: 'loans', acc: 'm', size: 11 }),
  t(650, 270, 'Same features, different trade-offs.', { size: 12, sans: true }),
);

export default F;
