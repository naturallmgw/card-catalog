import { svg, t, rect, box, ar, line, curve, circ, cyl, tbl, doc, path, C } from '../lib.mjs';
const F = {};

F['x1-sqlite'] = svg(860, 230,
  box(20, 40, 180, 64, 'your app', { sub: 'a game, phone app, …', subsize: 10.5 }),
  box(230, 40, 190, 64, 'SQLite library', { sub: 'linked into the app', fill: 'paper2', stroke: 'x', sw: 2 }),
  ar(200, 72, 228, 72, { c: 'x', sw: 2 }),
  cyl(470, 30, 150, 84, 'library.db', { sub: 'one file' }),
  ar(420, 72, 468, 72, { c: 'x', sw: 2 }),
  box(660, 30, 180, 36, 'library.db-wal', { size: 11.5, w: 400, sub: '', dash: '4 3' }), box(660, 78, 180, 36, 'no server, no port', { size: 11.5, w: 400, stroke: 'ok' }),
  t(430, 160, 'No separate database server: the engine runs inside your program and the database is a single file you can copy.', { size: 12, sans: true }),
  t(430, 184, 'Used in every phone, every browser, many games and countless desktop apps.', { size: 12, sans: true, c: 'mute' }),
);

F['x2-redis'] = svg(860, 250,
  t(430, 16, 'Every value lives in memory under a key; the value has one of these types', { size: 12, sans: true, c: 'mute' }),
  ...[['string', 'session:1 → "ayesha"'], ['hash', 'book:7 → { title, copies }'], ['list', 'recent → [15, 7, 3]'], ['set', 'tags:7 → { magic, young-adult }'], ['sorted set', 'board → maya 150, rafi 135, …']].map(([k, s], i) => [box(20, 32 + i * 40, 150, 32, k, { size: 12, stroke: 'x', sw: 2 }), t(190, 48 + i * 40, s, { a: 'start', size: 12 })]),
  box(560, 40, 280, 54, 'cache-aside', { sub: 'GET → miss → read database → SET EX 300', subsize: 10.5 }),
  box(560, 104, 280, 54, 'leaderboard', { sub: 'ZINCRBY on every point · ZREVRANGE top 10', subsize: 10.5 }),
  box(560, 168, 280, 54, 'rate limit, sessions, queues', { sub: 'INCR + EXPIRE · SET EX · LPUSH / BRPOP', subsize: 10.5 }),
);

F['x3-graph'] = svg(860, 260,
  circ(90, 70, 36, 'Ayesha', { size: 11.5, stroke: 'x', sw: 2 }), circ(90, 190, 36, 'Nusrat', { size: 11.5, stroke: 'x', sw: 2 }),
  circ(330, 70, 40, 'One\nHundred\nYears', { size: 10.5 }), circ(330, 190, 40, 'Gitanjali', { size: 11 }), 
  circ(720, 70, 40, 'García\nMárquez', { size: 11, fill: 'paper2' }), circ(720, 190, 40, 'Tagore', { size: 11, fill: 'paper2' }),
  ar(126, 70, 288, 70, { label: 'BORROWED', ls: 10 }), ar(122, 175, 292, 82, { label: 'BORROWED', ls: 10, ldx: -40, ldy: 8 }), ar(126, 190, 288, 190, { label: 'BORROWED', ls: 10, ldy: 12 }),
  
  ar(370, 70, 678, 70, { label: 'WRITTEN_BY', ls: 10 }), ar(370, 190, 678, 190, { label: 'WRITTEN_BY', ls: 10, ldy: 12 }),
  t(430, 245, '(:Member)-[:BORROWED]->(:Book)<-[:BORROWED]-(:Member): relationships are stored, so following them is cheap.', { size: 11.5, sans: true }),
);

F['x4-cassandra'] = svg(860, 250,
  tbl(20, 20, { name: 'messages_by_conversation', cols: ['conversation_id', 'sent_at ↓', 'from', 'text'], rows: [['c42', '10:03', 'maya', 'see you'], ['c42', '10:01', 'rafi', 'ok!'], ['c42', '09:58', 'maya', 'lunch?']], widths: [120, 90, 60, 90], hl: { 0: C.x, 1: C.x, 2: C.x } }),
  t(200, 140, 'partition key: conversation_id  ·  clustering column: sent_at', { size: 11, c: 'mute' }),
  ...[0, 1, 2].map((i) => cyl(470 + i * 130, 30, 110, 70, `node ${i + 1}`, { sub: i === 1 ? 'c42 lives here' : '' })),
  curve(380, 40, 560, -10, 655, 28, { c: 'x', dash: '4 3' }),
  t(640, 130, 'hash(conversation_id) picks the node;\nrows inside a partition are kept sorted', { size: 11, c: 'mute' }),
  t(430, 200, 'One table per query: "latest messages in a conversation" reads one partition, already in order.', { size: 12, sans: true }),
  t(430, 222, 'No joins: if another screen needs the data another way, you write it to another table too.', { size: 12, sans: true, c: 'mute' }),
);

F['x5-search'] = svg(860, 250,
  box(20, 40, 170, 60, 'PostgreSQL', { sub: 'source of truth', subsize: 10.5 }),
  ar(190, 70, 260, 70, { label: 'change\nevents', ls: 10, ldy: -20, c: 'x' }),
  box(262, 40, 170, 60, 'sync', { sub: 'CDC, queue or job', subsize: 10.5 }),
  ar(432, 70, 500, 70, { c: 'x' }),
  cyl(502, 26, 180, 90, 'search index', { sub: 'Elasticsearch / OpenSearch' }),
  box(700, 40, 140, 60, 'search box', { sub: 'typos, facets', subsize: 10.5 }), ar(698, 70, 684, 70, { c: 'mute' }),
  tbl(20, 130, { cols: ['term', 'postings'], rows: [['wizard', 'doc 7 (tf 2)'], ['dream', 'doc 14, doc 16'], ['magic', 'doc 3, doc 7']], widths: [90, 140], size: 11.5 }),
  t(580, 160, 'BM25 score ≈ how rare the word is (idf)', { size: 12 }), t(580, 182, '× how often it appears in this document (tf, with diminishing returns)', { size: 11.5 }), t(580, 204, '÷ adjusted for document length', { size: 11.5, c: 'mute' }),
);

F['x6-timeseries'] = svg(860, 240,
  path('M30,150 L60,120 L90,140 L120,90 L150,110 L180,70 L210,100 L240,60 L270,95 L300,80 L330,120 L360,100 L390,130', { c: 'x', sw: 1.5 }),
  ...[30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390].map((x, i) => circ(x, [150, 120, 140, 90, 110, 70, 100, 60, 95, 80, 120, 100, 130][i], 3, '', { fill: 'x', stroke: 'x' })),
  t(210, 180, 'raw readings: every second, kept 7 days', { size: 11.5, c: 'mute' }),
  ar(410, 110, 470, 110, { c: 'x', sw: 2, label: 'downsample', ls: 10 }),
  rect(480, 80, 50, 70, { fill: 'paper2' }), rect(540, 60, 50, 90, { fill: 'paper2' }), rect(600, 95, 50, 55, { fill: 'paper2' }), rect(660, 70, 50, 80, { fill: 'paper2' }),
  t(600, 180, 'hourly avg, min, max: kept 2 years', { size: 11.5, c: 'mute' }),
  t(430, 215, 'Time-series databases partition by time, compress hard, and drop or roll up old data automatically.', { size: 12, sans: true }),
);

F['x7-vectors'] = svg(860, 260,
  line(60, 220, 420, 220, { c: 'mute' }), line(60, 220, 60, 30, { c: 'mute' }),
  ...[['Earthsea', 130, 70, 'x'], ['Left Hand of\nDarkness', 200, 100, 'x'], ['Dispossessed', 175, 150, 'x'], ['Beloved', 340, 180, 'ink'], ['Pride and\nPrejudice', 380, 110, 'ink']].map(([n, x, y, c]) => [circ(x, y, 6, '', { fill: c, stroke: c }), t(x + 12, y, n, { a: 'start', size: 11 })]),
  circ(150, 115, 6, '', { fill: 'acc', stroke: 'acc' }), t(140, 104, 'query', { size: 11, c: 'acc', a: 'end' }),
  circ(150, 115, 58, '', { fill: 'none', stroke: 'acc', dash: '5 4' }),
  t(240, 245, 'embeddings: similar meaning → nearby points', { size: 11.5, c: 'mute' }),
  box(480, 30, 360, 50, 'text → embedding model → [0.12, -0.53, … 1,536 numbers]', { size: 11.5, w: 400 }),
  box(480, 96, 360, 50, 'nearest neighbours: smallest distance (cosine, L2)', { size: 11.5, w: 400, stroke: 'x', sw: 2 }),
  box(480, 162, 360, 50, 'HNSW index: approximate, fast, tunable recall', { size: 11.5, w: 400 }),
);

F['x8-dynamo'] = svg(860, 245,
  tbl(20, 20, { name: 'library (one table)', cols: ['PK', 'SK', 'data'], rows: [['MEMBER#3', 'PROFILE', 'name: Nusrat, city: Dhaka'], ['MEMBER#3', 'LOAN#2026-09-10#5', 'book: Gitanjali'], ['MEMBER#3', 'LOAN#2026-10-05#6', 'book: One Hundred Years…'], ['MEMBER#3', 'LOAN#2026-11-10#11', 'book: Left Hand…, out'], ['BOOK#7', 'META', 'title: A Wizard of Earthsea']], widths: [100, 170, 220], size: 11.5, hl: { 0: C.x, 1: C.x, 2: C.x, 3: C.x } }),
  t(670, 40, 'Query PK = MEMBER#3', { size: 12, w: 700 }), t(670, 60, '→ the profile and every loan,', { size: 11.5 }), t(670, 78, 'sorted by SK, in one request', { size: 11.5 }),
  t(670, 112, 'SK begins_with "LOAN#2026-11"', { size: 12, w: 700 }), t(670, 132, '→ November loans only', { size: 11.5 }),
  t(430, 200, 'Design from the access patterns: list them first, then choose keys so each is one Query.', { size: 12, sans: true }),
  t(430, 224, 'No joins and no ad-hoc queries: a new question may need a new index (GSI).', { size: 12, sans: true, c: 'mute' }),
);

F['x9-choose'] = svg(860, 260,
  box(320, 14, 220, 44, 'What does the app need?', { fill: 'paper2' }),
  ...[['relationships,\ntransactions, reports', 'PostgreSQL / MySQL'], ['flexible documents,\nevolving shape', 'MongoDB'], ['speed in memory,\ncache, counters', 'Redis'], ['search, typos,\nfacets', 'Elasticsearch'], ['huge write volume,\nknown queries', 'Cassandra / DynamoDB']].map(([q, a], i) => [
    ar(430, 58, 90 + i * 170, 92, { c: 'mute' }), box(15 + i * 170, 94, 150, 54, q, { size: 11, w: 400 }), ar(90 + i * 170, 148, 90 + i * 170, 170, { c: 'x' }), box(15 + i * 170, 172, 150, 36, a, { size: 11.5, stroke: 'x', sw: 2 })]),
  t(430, 236, 'Most apps start with one relational database and add others only for a job it does badly.', { size: 12, sans: true }),
);

export default F;
