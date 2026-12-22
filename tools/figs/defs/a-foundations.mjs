import { svg, t, rect, box, ar, line, curve, circ, cyl, tbl, doc, path, C } from '../lib.mjs';
const F = {};

// f1: where a database sits
F['f1-layers'] = svg(860, 350,
  t(140, 20, 'CLIENT / SERVER', { size: 12, w: 700, c: 'acc' }),
  box(20, 40, 110, 50, 'Web app', { sub: 'your code' }), box(20, 110, 110, 50, 'Phone app', { sub: 'your code' }), box(20, 180, 110, 50, 'Report tool', { sub: 'DBeaver, BI' }),
  ar(130, 65, 230, 120), ar(130, 135, 230, 135), ar(130, 205, 230, 150),
  t(180, 250, 'SQL over\nthe network', { size: 11, c: 'mute' }),
  rect(232, 40, 260, 250, { fill: 'paper2', stroke: 'acc', sw: 2, r: 8 }), t(362, 58, 'DATABASE SERVER', { size: 12, w: 700, c: 'acc' }),
  box(250, 75, 224, 34, 'Connections and security', { size: 12 }),
  box(250, 117, 224, 34, 'Parser and planner', { size: 12 }),
  box(250, 159, 224, 34, 'Executor', { size: 12 }),
  box(250, 201, 224, 34, 'Storage engine + cache', { size: 12 }),
  box(250, 243, 224, 34, 'Log, locks, transactions', { size: 12 }),
  ar(362, 290, 362, 304, { c: 'mute' }), cyl(312, 306, 100, 34, '', {}), t(420, 324, 'data files on disk', { size: 11, c: 'mute', a: 'start' }),
  line(540, 20, 540, 320, { c: 'line', dash: '5 5' }),
  t(700, 20, 'EMBEDDED', { size: 12, w: 700, c: 'acc' }),
  rect(590, 40, 250, 190, { fill: 'paper2', stroke: 'acc', sw: 2, r: 8 }), t(715, 58, 'ONE PROGRAM (a game, a phone app)', { size: 11, w: 700, c: 'ink' }),
  box(610, 75, 210, 44, 'Your code', { size: 12 }), ar(715, 119, 715, 143),
  box(610, 145, 210, 44, 'SQLite library', { size: 12, fill: 'paper', sub: 'a function call, no network' }),
  ar(715, 189, 715, 250), cyl(665, 250, 100, 40, 'save.db', { size: 12 }),
  t(715, 306, 'one file, one app', { size: 11, c: 'mute' }),
);

// f2: the same fact in eight data models
const card = (x, y, title, body) => [rect(x, y, 200, 150, { fill: 'paper', stroke: 'ink', r: 5 }), rect(x, y, 200, 24, { fill: 'acc', stroke: 'ink', r: 5 }), t(x + 10, y + 12, title, { a: 'start', size: 12, w: 700, c: 'paper' }), ...body];
F['f2-models'] = svg(860, 340,
  card(10, 10, 'RELATIONAL', [tbl(22, 44, { cols: ['member', 'book'], rows: [['Ayesha', 'Beloved'], ['Tanvir', 'Gitanjali']], widths: [76, 100], rh: 20, size: 11 }), t(110, 132, 'rows in tables, joined by keys', { size: 10, c: 'mute' })]),
  card(222, 10, 'DOCUMENT', [doc(232, 42, 180, ['{ member: "Ayesha",', '  loans: [', '    { book: "Beloved" } ] }'], { size: 11, lh: 16 }), t(322, 132, 'one object holds its parts', { size: 10, c: 'mute' })]),
  card(434, 10, 'KEY-VALUE', [box(446, 50, 80, 28, 'loan:1', { size: 11, fill: 'paper2' }), ar(526, 64, 552, 64), box(554, 50, 70, 28, '"Beloved"', { size: 11, w: 400 }), box(446, 88, 80, 28, 'member:1', { size: 11, fill: 'paper2' }), ar(526, 102, 552, 102), box(554, 88, 70, 28, '"Ayesha"', { size: 11, w: 400 }), t(534, 132, 'look up by key, very fast', { size: 10, c: 'mute' })]),
  card(646, 10, 'WIDE-COLUMN', [t(658, 52, 'partition: Ayesha', { a: 'start', size: 11, w: 700 }), tbl(658, 62, { cols: ['date ▼', 'book'], rows: [['12-01', 'Nondito'], ['11-05', 'Moyurakkhi']], widths: [70, 106], rh: 18, size: 10.5 }), t(746, 132, 'rows grouped and sorted per key', { size: 10, c: 'mute' })]),
  card(10, 180, 'GRAPH', [circ(55, 245, 26, 'Ayesha', { size: 10 }), circ(165, 245, 26, 'Beloved', { size: 10 }), ar(81, 245, 139, 245, { label: 'BORROWED', ls: 9 }), t(110, 302, 'nodes and relationships', { size: 10, c: 'mute' })]),
  card(222, 180, 'TIME-SERIES', [path('M240,280 L265,262 L290,270 L315,238 L340,250 L365,226 L392,240', { c: 'acc', sw: 2 }), line(240, 285, 400, 285, { c: 'mute', sw: 1 }), t(322, 302, 'loans per day, over time', { size: 10, c: 'mute' })]),
  card(434, 180, 'SEARCH', [t(446, 220, '"beloved" →', { a: 'start', size: 11, w: 700 }), t(446, 240, '   books 1, 16', { a: 'start', size: 11 }), t(446, 262, '"dream" →', { a: 'start', size: 11, w: 700 }), t(446, 282, '   books 16', { a: 'start', size: 11 }), t(534, 302, 'word → documents (inverted index)', { size: 10, c: 'mute' })]),
  card(646, 180, 'VECTOR', [circ(690, 250, 4, '', { fill: 'acc' }), circ(702, 258, 4, '', { fill: 'acc' }), circ(760, 230, 4, '', { fill: 'mute' }), circ(800, 270, 4, '', { fill: 'mute' }), circ(696, 240, 4, '', { fill: 'acc' }), circ(780, 262, 4, '', { fill: 'mute' }), circ(698, 250, 22, '', { fill: 'none', stroke: 'acc', dash: '3 3' }), t(746, 302, 'nearby = similar meaning', { size: 10, c: 'mute' })]),
);

// f3: tables, keys, NULL
F['f3-keys'] = svg(860, 290,
  tbl(20, 70, { name: 'authors', cols: ['id (PK)', 'name', 'country'], rows: [[1, 'Toni Morrison', 'USA'], [3, 'Rabindranath Tagore', 'India'], [10, 'Isaac Asimov', 'USA']], widths: [66, 160, 80], hl: { 0: C.acc } }),
  tbl(430, 70, { name: 'books', cols: ['id (PK)', 'title', 'author_id (FK)', 'year'], rows: [[1, 'Beloved', 1, 1987], [2, 'Song of Solomon', 1, 1977], [5, 'Gitanjali', 3, 1910], [17, 'Beowulf', null, 1000]], widths: [66, 150, 120, 54], hl: { 0: C.acc, 1: C.acc } }),
  curve(670, 70, 360, 10, 52, 68, { c: 'acc', sw: 2 }), t(360, 18, 'foreign key: books.author_id → authors.id', { size: 12, c: 'acc', w: 700 }),
  t(173, 200, 'primary key: one row, one id, never repeated', { size: 11.5, c: 'ink' }),
  t(626, 220, 'NULL = "we don\'t know" (no author on record)', { size: 11.5, c: 'mute' }),
  ar(640, 208, 640, 188, { c: 'mute' }),
  rect(20, 240, 820, 40, { fill: 'paper2', stroke: 'line', r: 4 }),
  t(430, 260, 'A table is a set of rows with the same columns.  Each column has a type.  Keys connect the tables.', { size: 12.5, sans: true }),
);

// f4: ER diagram with crow's feet
const crow = (x, y, dir) => { const d = dir; return [line(x, y, x + 14 * d, y - 9), line(x, y, x + 14 * d, y + 9), line(x, y, x + 14 * d, y)]; };
const bar = (x, y) => line(x, y - 9, x, y + 9);
F['f4-er'] = svg(860, 300,
  box(20, 40, 140, 90, '', { fill: 'paper' }), rect(20, 40, 140, 26, { fill: 'acc' }), t(90, 53, 'MEMBER', { c: 'paper', w: 700 }), t(32, 82, 'id', { a: 'start', size: 12 }), t(32, 100, 'name', { a: 'start', size: 12 }), t(32, 118, 'city', { a: 'start', size: 12 }),
  box(330, 40, 160, 90, '', {}), rect(330, 40, 160, 26, { fill: 'acc' }), t(410, 53, 'LOAN', { c: 'paper', w: 700 }), t(342, 82, 'id', { a: 'start', size: 12 }), t(342, 100, 'member_id, book_id', { a: 'start', size: 12 }), t(342, 118, 'loaned, returned', { a: 'start', size: 12 }),
  box(660, 40, 160, 90, '', {}), rect(660, 40, 160, 26, { fill: 'acc' }), t(740, 53, 'BOOK', { c: 'paper', w: 700 }), t(672, 82, 'id', { a: 'start', size: 12 }), t(672, 100, 'title, year', { a: 'start', size: 12 }), t(672, 118, 'author_id', { a: 'start', size: 12 }),
  line(160, 85, 330, 85), bar(172, 85), bar(178, 85), crow(330, 85, -1), t(245, 70, 'has', { size: 11, c: 'mute' }), t(245, 100, 'one member : many loans', { size: 10.5, c: 'mute' }),
  line(490, 85, 660, 85), bar(648, 85), bar(642, 85), crow(490, 85, 1), t(575, 70, 'of', { size: 11, c: 'mute' }),
  box(660, 200, 160, 70, '', {}), rect(660, 200, 160, 26, { fill: 'acc' }), t(740, 213, 'AUTHOR', { c: 'paper', w: 700 }), t(672, 244, 'id, name, country', { a: 'start', size: 12 }),
  line(740, 130, 740, 200), crow(740, 130, 0), line(731, 144, 740, 130), line(749, 144, 740, 130), line(740, 144, 740, 130), bar(740, 188), t(752, 165, 'many books :\none author', { size: 10.5, c: 'mute', a: 'start' }),
  box(330, 200, 160, 70, '', {}), rect(330, 200, 160, 26, { fill: 'brass' }), t(410, 213, 'BOOK_TAG', { c: 'paper', w: 700 }), t(342, 244, 'book_id, tag', { a: 'start', size: 12 }),
  line(490, 235, 610, 235), line(610, 235, 610, 115), line(610, 115, 660, 115), bar(648, 115), crow(490, 235, 1), t(550, 222, 'junction', { size: 10.5, c: 'mute' }), t(560, 250, 'one book : many tags', { size: 10.5, c: 'mute' }),
  box(20, 200, 220, 70, 'many-to-many =\ntwo one-to-many links\nthrough a junction table', { size: 11.5, w: 400, fill: 'paper2', stroke: 'line' }),
);

// f5: normalisation
F['f5-normal'] = svg(860, 330,
  tbl(20, 20, { name: 'loans_sheet (one big table)', cols: ['member', 'city', 'book', 'author', 'country'], rows: [['Ayesha', 'Dhaka', 'Beloved', 'Toni Morrison', 'USA'], ['Ayesha', 'Dhka', 'Moyurakkhi', 'Humayun Ahmed', 'Bangladesh'], ['Tanvir', 'Chattogram', 'Beloved', 'Toni Morison', 'USA']], widths: [70, 90, 100, 120, 92], hl: { 1: C.rule, 2: C.rule }, acc: 'rule' }),
  t(256, 140, 'the same facts typed again and again, so they drift: "Dhka", "Morison"', { size: 11.5, c: 'rule' }),
  ar(256, 158, 256, 186, { c: 'acc', sw: 2 }),
  tbl(20, 190, { name: 'members', cols: ['id', 'name', 'city'], rows: [[1, 'Ayesha', 'Dhaka'], [2, 'Tanvir', 'Chattogram']], widths: [34, 70, 96] }),
  tbl(236, 190, { name: 'loans', cols: ['member_id', 'book_id'], rows: [[1, 1], [1, 14], [2, 1]], widths: [86, 74] }),
  tbl(412, 190, { name: 'books', cols: ['id', 'title', 'author_id'], rows: [[1, 'Beloved', 1], [14, 'Moyurakkhi', 7]], widths: [34, 96, 80] }),
  tbl(640, 190, { name: 'authors', cols: ['id', 'name'], rows: [[1, 'Toni Morrison'], [7, 'Humayun Ahmed']], widths: [34, 166] }),
  t(430, 315, 'each fact stored once; a change is made in one place', { size: 12, c: 'ok', w: 700 }),
  rect(560, 20, 280, 120, { fill: 'paper2', stroke: 'line', r: 5 }),
  t(700, 38, 'THE THREE ANOMALIES', { size: 11.5, w: 700, c: 'rule' }),
  t(574, 62, 'update: change a city in one row only', { a: 'start', size: 11 }),
  t(574, 86, 'insert: can\'t add an author with no loan', { a: 'start', size: 11 }),
  t(574, 110, 'delete: last loan gone = author forgotten', { a: 'start', size: 11 }),
);

// f6: the local setup
F['f6-setup'] = svg(860, 300,
  rect(10, 10, 840, 280, { fill: 'paper2', stroke: 'line', r: 8 }), t(30, 30, 'YOUR COMPUTER', { a: 'start', size: 12, w: 700, c: 'acc' }),
  rect(470, 40, 360, 235, { fill: 'paper', stroke: 'acc', sw: 2, r: 8, dash: '6 4' }), t(650, 58, 'DOCKER (or native installs)', { size: 12, w: 700, c: 'acc' }),
  cyl(560, 72, 180, 52, 'MySQL 8 · port 3306', { size: 12 }), cyl(560, 138, 180, 52, 'PostgreSQL 17 · port 5432', { size: 12 }), cyl(560, 204, 180, 52, 'MongoDB 8 · port 27017', { size: 12 }),
  box(30, 82, 230, 34, 'mysql  (command line)', { size: 12, fill: 'paper' }), box(30, 148, 230, 34, 'psql  (command line)', { size: 12, fill: 'paper' }), box(30, 214, 230, 34, 'mongosh  (command line)', { size: 12, fill: 'paper' }),
  ar(260, 99, 558, 99, { c: 'mute', label: 'localhost:3306', ldy: -9 }), ar(260, 165, 558, 165, { c: 'mute', label: 'localhost:5432', ldy: -9 }), ar(260, 231, 558, 231, { c: 'mute', label: 'localhost:27017', ldy: -9 }),
  box(30, 40, 230, 30, 'DBeaver · Compass (graphical)', { size: 11.5, fill: 'paper', w: 400 }), ar(260, 55, 468, 55, { c: 'mute', dash: '4 3', label: 'any of them', ldy: -8 }),
);

// f7: a transfer with and without a transaction
F['f7-transfer'] = svg(860, 300,
  t(210, 18, 'WITHOUT A TRANSACTION', { size: 12, w: 700, c: 'rule' }),
  box(20, 40, 380, 40, 'Ayesha 500  ·  Tanvir 100', { size: 13 }),
  ar(210, 80, 210, 104), box(20, 106, 380, 40, '1. take 200 from Ayesha  →  300', { size: 12.5, w: 400 }),
  ar(210, 146, 210, 170), box(20, 172, 380, 40, 'power cut!', { size: 13, fill: 'rule', c: 'paper' }),
  ar(210, 212, 210, 236, { dash: '4 3', c: 'mute' }), box(20, 238, 380, 40, 'Ayesha 300 · Tanvir 100: 200 has vanished', { size: 12.5, stroke: 'rule' }),
  t(640, 18, 'WITH A TRANSACTION', { size: 12, w: 700, c: 'ok' }),
  box(450, 40, 380, 40, 'BEGIN', { size: 13, fill: 'paper2' }),
  ar(640, 80, 640, 104), box(450, 106, 380, 40, '1. take 200 from Ayesha   2. give 200 to Tanvir', { size: 12, w: 400 }),
  ar(640, 146, 640, 170), box(450, 172, 380, 40, 'COMMIT: both changes, or none', { size: 13, fill: 'ok', c: 'paper' }),
  ar(640, 212, 640, 236), box(450, 238, 380, 40, 'crash before COMMIT → rolled back to 500 · 100', { size: 12, stroke: 'ok' }),
);

// f8: SQL or NoSQL
F['f8-choose'] = svg(860, 300,
  t(210, 18, 'RELATIONAL: split, then join', { size: 12, w: 700, c: 's' }),
  tbl(20, 34, { name: 'orders', cols: ['id', 'customer_id'], rows: [[7, 3]], widths: [50, 110], acc: 's' }),
  tbl(210, 34, { name: 'order_items', cols: ['order_id', 'product', 'qty'], rows: [[7, 'Pen', 2], [7, 'Ink', 1]], widths: [70, 70, 46], acc: 's' }),
  ar(180, 80, 208, 80, { c: 's' }),
  t(210, 160, 'any question, any order, strict schema,\ntransactions across tables', { size: 11.5, c: 'mute' }),
  t(640, 18, 'DOCUMENT: keep it together', { size: 12, w: 700, c: 'm' }),
  doc(470, 34, 340, ['{ _id: 7, customer: { id: 3, name: "Rafi" },', '  items: [ { product: "Pen", qty: 2 },', '           { product: "Ink", qty: 1 } ] }'], { size: 11.5 }),
  t(640, 160, 'one read for the whole order, flexible shape,\nbut other questions get harder', { size: 11.5, c: 'mute' }),
  line(430, 10, 430, 190, { c: 'line', dash: '5 5' }),
  t(210, 210, 'SCALE UP', { size: 12, w: 700 }), box(150, 225, 120, 60, 'one bigger\nserver', { size: 12, w: 400 }),
  t(640, 210, 'SCALE OUT', { size: 12, w: 700 }), box(500, 235, 80, 45, 'shard 1', { size: 12, w: 400 }), box(600, 235, 80, 45, 'shard 2', { size: 12, w: 400 }), box(700, 235, 80, 45, 'shard 3', { size: 12, w: 400 }),
  t(430, 260, 'both kinds\ncan do both', { size: 11, c: 'mute' }),
);

export default F;
