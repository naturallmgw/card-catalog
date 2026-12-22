import { svg, t, rect, box, ar, line, curve, circ, cyl, tbl, doc, path, C } from '../lib.mjs';
const F = {};

// s1: written order vs running order
const W = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT'];
const R = ['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY', 'LIMIT'];
const RN = ['find the rows', 'keep matching rows', 'make groups', 'keep matching groups', 'pick columns, compute', 'sort', 'cut to N rows'];
F['s1-order'] = svg(860, 325,
  t(150, 18, 'THE ORDER YOU WRITE IT', { size: 12, w: 700, c: 'acc' }), t(620, 18, 'THE ORDER IT RUNS', { size: 12, w: 700, c: 'acc' }),
  W.map((k, i) => box(90, 34 + i * 37, 120, 30, k, { size: 12.5 })),
  R.map((k, i) => [box(500, 34 + i * 37, 120, 30, k, { size: 12.5, fill: i === 4 ? 'paper2' : 'paper' }), t(632, 49 + i * 37, RN[i], { a: 'start', size: 11.5, c: 'mute' })]),
  W.map((k, i) => { const j = R.indexOf(k); return line(210, 49 + i * 37, 500, 49 + j * 37, { c: i === 0 ? 'acc' : 'line', sw: i === 0 ? 2 : 1.3 }); }),
  t(355, 312, 'so a column alias made in SELECT can\'t be used in WHERE: WHERE runs first', { size: 11.5, c: 'ink' }),
);

// s2: three-valued logic
const TV = ['TRUE', 'FALSE', 'UNKNOWN'];
const AND = [['TRUE', 'FALSE', 'UNKNOWN'], ['FALSE', 'FALSE', 'FALSE'], ['UNKNOWN', 'FALSE', 'UNKNOWN']];
const OR = [['TRUE', 'TRUE', 'TRUE'], ['TRUE', 'FALSE', 'UNKNOWN'], ['TRUE', 'UNKNOWN', 'UNKNOWN']];
const grid = (x, y, op, M) => [box(x, y, 90, 30, op, { fill: 'acc', c: 'paper' }), TV.map((v, i) => [box(x + 90 + i * 90, y, 90, 30, v, { size: 11.5, fill: 'paper2' }), box(x, y + 30 + i * 30, 90, 30, v, { size: 11.5, fill: 'paper2' })]),
  M.map((r, i) => r.map((v, j) => box(x + 90 + j * 90, y + 30 + i * 30, 90, 30, v, { size: 11.5, w: v === 'UNKNOWN' ? 700 : 400, c: v === 'UNKNOWN' ? 'rule' : v === 'TRUE' ? 'ok' : 'ink' })))];
F['s2-logic'] = svg(860, 210,
  grid(20, 20, 'AND', AND), grid(450, 20, 'OR', OR),
  t(430, 175, 'Any comparison with NULL is UNKNOWN.  WHERE keeps a row only when the condition is TRUE.', { size: 12.5, sans: true }),
  t(430, 198, 'NOT UNKNOWN is still UNKNOWN, so NOT doesn\'t bring those rows back.', { size: 12, sans: true, c: 'mute' }),
);

// s3: sort and page
F['s3-page'] = svg(860, 270,
  t(130, 18, 'ORDER BY year DESC', { size: 12, w: 700, c: 'acc' }),
  ['2002 Kafka on the Shore', '1990 Moyurakkhi', '1987 Beloved', '1987 Norwegian Wood', '1985 Love in the Time…', '1977 Song of Solomon', '1974 The Dispossessed', '1972 Nondito Noroke', '1969 The Left Hand…'].map((s, i) => box(20, 30 + i * 25, 230, 23, s, { size: 11.5, w: 400, fill: i >= 3 && i < 6 ? 'paper2' : 'paper', stroke: i >= 3 && i < 6 ? 'acc' : 'line' })),
  path('M258,107 h14 v73 h-14', { c: 'acc', sw: 2 }), t(280, 143, 'LIMIT 3 OFFSET 3\n= page 2', { a: 'start', size: 12, c: 'acc', w: 700 }),
  t(270, 254, 'two books from 1987: add a tie-breaker (ORDER BY year DESC, id) or pages can swap rows', { a: 'start', size: 11, c: 'rule' }),
  rect(500, 30, 340, 200, { fill: 'paper2', stroke: 'line', r: 6 }), t(670, 50, 'WHY BIG OFFSETS GET SLOW', { size: 12, w: 700, c: 'acc' }),
  t(516, 78, 'OFFSET 100000 LIMIT 10', { a: 'start', size: 12, w: 700 }),
  t(516, 100, 'reads and throws away 100,000 rows,', { a: 'start', size: 11.5 }), t(516, 118, 'then returns 10', { a: 'start', size: 11.5 }),
  t(516, 152, 'keyset paging:', { a: 'start', size: 12, w: 700 }),
  t(516, 174, 'WHERE (year, id) < (1987, 12)', { a: 'start', size: 11.5 }), t(516, 192, 'ORDER BY year DESC, id DESC LIMIT 10', { a: 'start', size: 11.5 }),
  t(516, 212, 'jumps straight to the page via an index', { a: 'start', size: 11.5, c: 'ok' }),
);

// s4: CASE as a sorter
F['s4-case'] = svg(860, 240,
  tbl(20, 30, { name: 'loans', cols: ['id', 'days out'], rows: [[1, 13], [6, 25], [12, 16], [4, 'still out'], [5, 2]], widths: [40, 90] }),
  ar(155, 100, 250, 100, { c: 'acc', sw: 2 }),
  rect(252, 40, 300, 120, { fill: 'paper2', stroke: 'acc', sw: 2, r: 6 }),
  t(266, 60, 'CASE', { a: 'start', size: 12.5, w: 700, c: 'acc' }),
  t(280, 82, 'WHEN returned IS NULL THEN \'out\'', { a: 'start', size: 11.5 }),
  t(280, 102, 'WHEN days <= 14 THEN \'on time\'', { a: 'start', size: 11.5 }),
  t(280, 122, 'WHEN days <= 21 THEN \'late\'', { a: 'start', size: 11.5 }),
  t(280, 142, 'ELSE \'very late\'  END', { a: 'start', size: 11.5 }),
  ar(552, 70, 620, 50), ar(552, 90, 620, 95), ar(552, 120, 620, 140), ar(552, 145, 620, 185),
  box(622, 34, 210, 32, 'out: 4', { size: 12, w: 400 }), box(622, 79, 210, 32, 'on time: 1, 5', { size: 12, w: 400, stroke: 'ok' }), box(622, 124, 210, 32, 'late: 12', { size: 12, w: 400, stroke: 'brass' }), box(622, 169, 210, 32, 'very late: 6', { size: 12, w: 400, stroke: 'rule' }),
  t(400, 222, 'the first WHEN that is TRUE wins; rows that match none get ELSE (or NULL if there is no ELSE)', { size: 11.5, c: 'mute' }),
);

// s5: grouping
F['s5-group'] = svg(860, 280,
  t(110, 16, '1. ROWS (after WHERE)', { size: 11.5, w: 700, c: 'acc' }),
  [['Fiction', 13], ['Fantasy', 16], ['Fiction', 17], ['Poetry', 2], ['Fiction', 25], ['Romance', 13], ['Fiction', 15], ['Fiction', 16]].map(([g, d], i) => box(20, 28 + i * 28, 180, 24, `${g}  ${d} days`, { size: 11.5, w: 400 })),
  ar(205, 140, 265, 140, { c: 'acc', sw: 2, label: 'GROUP BY\ngenre', ldy: 22, ls: 10 }),
  t(390, 16, '2. GROUPS', { size: 11.5, w: 700, c: 'acc' }),
  rect(270, 28, 240, 56, { fill: 'paper2', stroke: 'ink', r: 6 }), t(282, 44, 'Fiction', { a: 'start', w: 700, size: 12 }), t(282, 64, '17 · 13 · 25 · 15 · 16', { a: 'start', size: 11.5 }),
  rect(270, 92, 115, 46, { fill: 'paper2', stroke: 'ink', r: 6 }), t(280, 108, 'Fantasy', { a: 'start', w: 700, size: 11.5 }), t(280, 126, '16', { a: 'start', size: 11.5 }),
  rect(395, 92, 115, 46, { fill: 'paper2', stroke: 'ink', r: 6 }), t(405, 108, 'Poetry', { a: 'start', w: 700, size: 11.5 }), t(405, 126, '2', { a: 'start', size: 11.5 }),
  rect(270, 146, 115, 46, { fill: 'paper2', stroke: 'ink', r: 6 }), t(280, 162, 'Romance', { a: 'start', w: 700, size: 11.5 }), t(280, 180, '13', { a: 'start', size: 11.5 }),
  ar(515, 140, 575, 140, { c: 'acc', sw: 2, label: 'COUNT,\nAVG', ldy: 22, ls: 10 }),
  t(700, 16, '3. ONE ROW PER GROUP', { size: 11.5, w: 700, c: 'acc' }),
  tbl(580, 28, { cols: ['genre', 'loans', 'avg'], rows: [['Fiction', 5, 17.2], ['Fantasy', 1, 16], ['Poetry', 1, 2], ['Romance', 1, 13]], widths: [100, 70, 70], hl: { 0: C.ok } }),
  t(700, 170, 'HAVING COUNT(*) > 1', { size: 12, w: 700, c: 'acc' }), t(700, 190, 'then keeps only Fiction', { size: 11.5, c: 'mute' }),
  t(700, 225, 'WHERE filters rows before grouping;', { size: 11.5 }), t(700, 243, 'HAVING filters groups after.', { size: 11.5 }),
);

// s7: kinds of subquery
F['s7-sub'] = svg(860, 250,
  [['SCALAR', '(SELECT MAX(year) FROM books)', 'one value', 'use it like a number'], ['LIST', 'WHERE id IN (SELECT book_id FROM loans)', 'one column', 'membership test'], ['EXISTS', 'WHERE EXISTS (SELECT 1 FROM loans l WHERE l.member_id = m.id)', 'true or false', 'per outer row (correlated)'], ['TABLE', 'FROM (SELECT … GROUP BY …) AS t', 'a whole table', 'a derived table to query']].map(([k, code, gives, use], i) => [
    box(20, 18 + i * 56, 100, 44, k, { fill: 'acc', c: 'paper' }), box(126, 18 + i * 56, 480, 44, code, { size: 11.5, w: 400 }), ar(606, 40 + i * 56, 640, 40 + i * 56), box(642, 18 + i * 56, 200, 44, gives, { size: 12, sub: use })]),
);

// s8: set operations
const ven = (cx, cy, op, fillL, fillM, fillR, res) => [
  `<path d="M${cx - 30},${cy - 52} a60,60 0 1,0 0,104 a60,60 0 0,1 0,-104 z" style="fill:${fillL};stroke:none;fill-opacity:.35"/>`,
  `<path d="M${cx - 30},${cy - 52} a60,60 0 0,1 0,104 a60,60 0 0,1 0,-104 z" style="fill:${fillM};stroke:none;fill-opacity:.35"/>`,
  `<path d="M${cx - 30},${cy - 52} a60,60 0 1,1 0,104 a60,60 0 0,0 0,-104 z" style="fill:${fillR};stroke:none;fill-opacity:.35"/>`,
  circ(cx - 60, cy, 60, '', { fill: 'none' }), circ(cx, cy, 60, '', { fill: 'none' }), t(cx - 30, cy + 82, op, { size: 13, w: 700, c: 'acc' }), t(cx - 30, cy + 102, res, { size: 11, c: 'mute' })];
F['s8-sets'] = svg(860, 240,
  ven(140, 90, 'UNION', C.acc, C.acc, C.acc, 'in either (duplicates removed)'), ven(450, 90, 'INTERSECT', 'transparent', C.acc, 'transparent', 'in both'), ven(760, 90, 'EXCEPT', C.acc, 'transparent', 'transparent', 'in the first, not the second'),
  t(45, 90, 'A', { size: 14, w: 700 }), t(175, 90, 'B', { size: 14, w: 700 }), t(355, 90, 'A', { size: 14, w: 700 }), t(485, 90, 'B', { size: 14, w: 700 }), t(665, 90, 'A', { size: 14, w: 700 }), t(795, 90, 'B', { size: 14, w: 700 }),
);

// s9: CREATE TABLE anatomy
F['s9-create'] = svg(860, 230,
  rect(20, 20, 520, 190, { fill: 'paper', stroke: 'ink', r: 6 }),
  t(36, 42, 'CREATE TABLE books (', { a: 'start', size: 13, w: 700 }),
  [['id', 'INT', 'PRIMARY KEY', 'identity'], ['title', 'VARCHAR(200)', 'NOT NULL', 'required text'], ['author_id', 'INT', 'REFERENCES authors(id)', 'link'], ['year', 'SMALLINT', '', 'optional'], ['copies', 'INT', 'NOT NULL DEFAULT 1', 'with a default']].map(([n, ty, rule], i) => [
    t(56, 68 + i * 24, n, { a: 'start', size: 12.5 }), t(160, 68 + i * 24, ty, { a: 'start', size: 12.5, c: 's', w: 700 }), t(290, 68 + i * 24, rule, { a: 'start', size: 12.5, c: 'rule' })]),
  t(36, 190, ');', { a: 'start', size: 13, w: 700 }),
  t(700, 50, 'name', { size: 12.5, w: 700 }), t(700, 68, 'what the column is called', { size: 11, c: 'mute' }),
  t(700, 100, 'type', { size: 12.5, w: 700, c: 's' }), t(700, 118, 'what may go in, how it is stored', { size: 11, c: 'mute' }),
  t(700, 150, 'rules', { size: 12.5, w: 700, c: 'rule' }), t(700, 168, 'keys, NOT NULL, DEFAULT, CHECK', { size: 11, c: 'mute' }),
  ar(640, 59, 548, 59, { c: 'mute' }), ar(640, 109, 548, 109, { c: 'mute' }), ar(640, 159, 548, 159, { c: 'mute' }),
);

// s10: constraints as door guards
F['s10-guards'] = svg(860, 250,
  [['INSERT a book with no title', 'NOT NULL', true], ['INSERT a member with a taken email', 'UNIQUE', true], ['UPDATE copies to -1', 'CHECK (copies >= 0)', true], ['INSERT a loan for book 999', 'FOREIGN KEY', true], ['INSERT a good loan', 'all rules pass', false]].map(([what, rule, no], i) => [
    box(20, 18 + i * 45, 290, 36, what, { size: 12, w: 400 }), ar(310, 36 + i * 45, 380, 36 + i * 45),
    box(382, 18 + i * 45, 200, 36, rule, { size: 12, fill: 'paper2' }), ar(582, 36 + i * 45, 640, 36 + i * 45, { c: no ? 'rule' : 'ok' }),
    box(642, 18 + i * 45, 200, 36, no ? 'refused, with an error' : 'stored', { size: 12, stroke: no ? 'rule' : 'ok', c: no ? 'rule' : 'ok' })]),
);

// s11: changing data
F['s11-change'] = svg(860, 240,
  tbl(20, 20, { name: 'books (before)', cols: ['id', 'title', 'copies'], rows: [[1, 'Beloved', 2], [5, 'Gitanjali', 2], [17, 'Beowulf', 1]], widths: [40, 120, 70] }),
  tbl(600, 20, { name: 'books (after)', cols: ['id', 'title', 'copies'], rows: [[1, 'Beloved', 3], [5, 'Gitanjali', 2], [18, 'Ice Candy Man', 1]], widths: [40, 120, 70], hl: { 0: C.brass, 2: C.ok } }),
  box(290, 20, 270, 30, 'UPDATE … SET copies = 3 WHERE id = 1', { size: 11, w: 400, stroke: 'brass' }),
  box(290, 60, 270, 30, 'DELETE … WHERE id = 17', { size: 11, w: 400, stroke: 'rule' }),
  box(290, 100, 270, 30, 'INSERT … VALUES (18, \'Ice Candy Man\', 1)', { size: 11, w: 400, stroke: 'ok' }),
  ar(255, 75, 286, 75, { c: 'mute' }), ar(562, 75, 596, 75, { c: 'mute' }),
  rect(20, 160, 820, 64, { fill: 'paper2', stroke: 'line', r: 6 }),
  t(430, 180, 'UPSERT: insert, or update if the key already exists', { size: 12.5, w: 700, c: 'acc' }),
  t(430, 204, 'MySQL: ON DUPLICATE KEY UPDATE      PostgreSQL / SQLite: ON CONFLICT (id) DO UPDATE', { size: 11.5 }),
);

// s12: two sessions and a lock
F['s12-locks'] = svg(860, 280,
  t(250, 18, 'SESSION A', { size: 12, w: 700, c: 'acc' }), t(610, 18, 'SESSION B', { size: 12, w: 700, c: 'acc' }), line(430, 10, 430, 270, { c: 'line', dash: '5 5' }),
  [['BEGIN', ''], ['SELECT copies FROM books\nWHERE id = 7 FOR UPDATE  → 1', ''], ['', 'BEGIN'], ['', 'SELECT … FOR UPDATE\n(waits for A\'s lock)'], ['UPDATE copies = 0;  INSERT loan\nCOMMIT', ''], ['', '… now sees copies = 0\nno copy left: ROLLBACK']].map(([a, b], i) => [
    a ? box(90, 30 + i * 40, 320, 34, a, { size: 11, w: 400 }) : '', b ? box(450, 30 + i * 40, 320, 34, b, { size: 11, w: 400, stroke: i === 3 ? 'rule' : 'ink' }) : '']),
  t(40, 47, 't1', { size: 11, c: 'mute' }), t(40, 247, 't6', { size: 11, c: 'mute' }), ar(40, 60, 40, 236, { c: 'mute' }),
);

// s13: recursive CTE over an org chart
F['s13-tree'] = svg(860, 250,
  circ(170, 40, 24, 'Rina', { size: 11 }), circ(90, 120, 24, 'Kabir', { size: 11 }), circ(250, 120, 24, 'Lina', { size: 11 }), circ(50, 200, 24, 'Omar', { size: 11 }), circ(130, 200, 24, 'Sara', { size: 11 }), circ(250, 200, 24, 'Tom', { size: 11 }),
  line(155, 58, 105, 101), line(185, 58, 235, 101), line(80, 142, 60, 178), line(100, 142, 120, 178), line(250, 144, 250, 176),
  rect(330, 20, 510, 210, { fill: 'paper2', stroke: 'line', r: 6 }),
  t(346, 40, 'WITH RECURSIVE chain AS (', { a: 'start', size: 12, w: 700 }),
  t(362, 62, 'SELECT id, name, 0 AS depth FROM staff WHERE boss IS NULL', { a: 'start', size: 11 }), t(760, 62, '← anchor', { a: 'start', size: 11, c: 'acc' }),
  t(362, 82, 'UNION ALL', { a: 'start', size: 11 }),
  t(362, 102, 'SELECT s.id, s.name, c.depth + 1 FROM staff s', { a: 'start', size: 11 }), t(362, 120, '  JOIN chain c ON s.boss = c.id', { a: 'start', size: 11 }), t(760, 112, '← repeats', { a: 'start', size: 11, c: 'acc' }),
  t(346, 140, ')  SELECT * FROM chain;', { a: 'start', size: 12, w: 700 }),
  t(346, 170, 'round 0: Rina    round 1: Kabir, Lina    round 2: Omar, Sara, Tom', { a: 'start', size: 11.5, c: 'ink' }),
  t(346, 194, 'stops when a round adds no new rows', { a: 'start', size: 11.5, c: 'mute' }),
);

// s14: window functions
F['s14-window'] = svg(860, 260,
  tbl(20, 20, { cols: ['member', 'loaned', 'ROW_NUMBER', 'running count', 'LAG(loaned)'], rows: [['Ayesha', '09-01', 1, 1, null], ['Ayesha', '09-15', 2, 2, '09-01'], ['Ayesha', '11-05', 3, 3, '09-15'], ['Ayesha', '12-01', 4, 4, '11-05'], ['Tanvir', '09-03', 1, 1, null], ['Tanvir', '10-02', 2, 2, '09-03'], ['Tanvir', '11-15', 3, 3, '10-02']], widths: [90, 80, 110, 120, 110], hl: { 0: C.acc, 1: C.acc, 2: C.acc, 3: C.acc } }),
  path('M534,46 h16 v88 h-16', { c: 'acc', sw: 2 }), t(560, 90, 'PARTITION BY member', { a: 'start', size: 12, c: 'acc', w: 700 }), t(560, 108, 'numbering restarts per member', { a: 'start', size: 11, c: 'mute' }),
  t(560, 150, 'ORDER BY loaned', { a: 'start', size: 12, w: 700 }), t(560, 168, 'decides the order inside each partition', { a: 'start', size: 11, c: 'mute' }),
  t(430, 222, 'Unlike GROUP BY, every row stays: the window function adds a column computed from the row\'s neighbours.', { size: 11.5, sans: true }),
);

// s15: an index next to its table
F['s15-index'] = svg(860, 270,
  tbl(20, 30, { name: 'idx_year', cols: ['year', 'row'], rows: [[1000, 17], [1813, 15], [1905, 16], [1910, 5], [1916, 6], [1958, 10], ['…', '…']], widths: [80, 70], acc: 'brass', hl: { 3: C.ok } }),
  tbl(470, 30, { name: 'books (stored in any order)', cols: ['row', 'title', 'year'], rows: [[1, 'Beloved', 1987], [5, 'Gitanjali', 1910], [6, 'The Home and the World', 1916], [10, 'Things Fall Apart', 1958], [15, 'Pride and Prejudice', 1813], [16, "Sultana's Dream", 1905], [17, 'Beowulf', 1000]], widths: [46, 200, 64], hl: { 1: C.ok } }),
  curve(150, 118, 300, 120, 470, 98, { c: 'ok', sw: 2 }),
  t(300, 100, 'WHERE year = 1910:', { size: 11.5, w: 700, c: 'ok' }), t(300, 146, 'find 1910 in the sorted index,\nthen fetch row 5', { size: 11, c: 'mute' }),
  t(430, 250, 'Without the index: SCAN books (read every row).  With it: SEARCH books USING INDEX idx_year (year=?)', { size: 11.5, sans: true }),
);

// s16: dialects
F['s16-dialects'] = svg(860, 250,
  tbl(20, 15, { cols: ['', 'MySQL', 'PostgreSQL', 'SQLite', 'SQL Server'], rows: [['quote a name', '`order`', '"order"', '"order"', '[order]'], ['first 5 rows', 'LIMIT 5', 'LIMIT 5', 'LIMIT 5', 'TOP 5'], ['auto id', 'AUTO_INCREMENT', 'IDENTITY', 'INTEGER PK', 'IDENTITY'], ['join text', 'CONCAT(a,b)', 'a || b', 'a || b', 'a + b'], ['now', 'NOW()', 'now()', "datetime('now')", 'GETDATE()'], ['true', 'TRUE (= 1)', 'true', '1', '1 (bit)'], ['upsert', 'ON DUPLICATE KEY', 'ON CONFLICT', 'ON CONFLICT', 'MERGE'], ['case-sensitive =', 'no (by default)', 'yes', 'yes', 'no (by default)']], widths: [150, 160, 160, 160, 160], rh: 26, size: 12, acc: 's' }),
);

export default F;
