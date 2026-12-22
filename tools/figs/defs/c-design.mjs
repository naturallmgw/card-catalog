import { svg, t, rect, box, ar, line, curve, circ, cyl, tbl, doc, path, C } from '../lib.mjs';
const F = {};

F['d1-json'] = svg(860, 250,
  tbl(20, 30, { name: 'book_meta', cols: ['book_id', 'meta (JSON)'], rows: [[1, '{"pages":324,"awards":["Pulitzer"]}'], [5, '{"pages":104,"lang":"bn","translator":…}'], [7, '{"pages":183,"series":"Earthsea"}']], widths: [70, 330] }),
  doc(480, 30, 360, ['{', '  "pages": 324,', '  "awards": ["Pulitzer"],', '  "first_edition": { "year": 1987,', '                     "publisher": "Knopf" }', '}'], { title: 'one value of meta', hl: { 1: C.ok, 3: C.ok } }),
  t(250, 150, "meta ->> '$.pages'                 → 324", { size: 12, a: 'middle' }),
  t(250, 172, "meta -> '$.first_edition.year'    → 1987", { size: 12 }),
  t(250, 194, "json_each(meta -> '$.awards')     → one row per award", { size: 12 }),
  t(430, 232, 'Fixed facts belong in columns; the JSON column holds the parts that really vary between rows.', { size: 11.5, c: 'mute', sans: true }),
);

F['d2-trigger'] = svg(860, 220,
  box(20, 40, 230, 50, 'UPDATE loans\nSET returned = …', { size: 12, w: 400 }),
  ar(250, 65, 320, 65, { c: 'acc', sw: 2 }),
  rect(322, 20, 250, 110, { fill: 'paper2', stroke: 'acc', sw: 2, r: 6 }), t(447, 38, 'TRIGGER loans_audit', { size: 12, w: 700, c: 'acc' }),
  t(447, 62, 'AFTER UPDATE ON loans', { size: 11.5 }), t(447, 82, 'FOR EACH ROW', { size: 11.5 }), t(447, 104, 'INSERT INTO loan_log …', { size: 11.5 }),
  ar(572, 75, 600, 75, { c: 'acc', sw: 2 }),
  tbl(602, 30, { name: 'loan_log', cols: ['loan', 'old → new', 'at'], rows: [[9, 'NULL → 12-20', '12-20 10:02'], [4, 'NULL → 12-21', '12-21 09:15']], widths: [44, 110, 80], size: 11 }),
  t(430, 165, 'The trigger runs inside the same transaction as the UPDATE:', { size: 12, sans: true }),
  t(430, 187, 'if the UPDATE is rolled back, so is the audit row. Every program that changes loans is recorded.', { size: 12, sans: true, c: 'mute' }),
);

F['d3-roles'] = svg(860, 250,
  box(20, 30, 150, 44, 'app_user', { sub: 'the web app' }), box(20, 100, 150, 44, 'reporter', { sub: 'dashboards' }), box(20, 170, 150, 44, 'admin', { sub: 'migrations only' }),
  box(260, 100, 150, 44, 'role: readonly', { fill: 'paper2' }),
  ar(170, 122, 258, 122, { label: 'member of', ls: 10 }),
  tbl(450, 20, { cols: ['table / view', 'app_user', 'readonly', 'admin'], rows: [['members', 'SELECT, INSERT, UPDATE', '–', 'ALL'], ['loans', 'SELECT, INSERT, UPDATE', '–', 'ALL'], ['books', 'SELECT', 'SELECT', 'ALL'], ['loan_stats (view)', 'SELECT', 'SELECT', 'ALL'], ['schema changes', 'no', 'no', 'yes']], widths: [115, 165, 70, 50], size: 10.5, rh: 24 }),
  ar(170, 52, 448, 70, { c: 'mute', dash: '4 3' }), ar(410, 122, 448, 130, { c: 'mute', dash: '4 3' }), ar(170, 192, 448, 160, { c: 'mute', dash: '4 3' }),
  t(430, 225, 'Least privilege: each login gets exactly what its job needs, and nothing more.', { size: 12, sans: true }),
);

const node = (x, y, s, sub) => [box(x, y, 92, 38, s, { size: 11.5, sub, subsize: 10 })];
F['d4-trees'] = svg(860, 300,
  t(110, 16, 'ADJACENCY LIST', { size: 12, w: 700, c: 'acc' }),
  tbl(20, 28, { cols: ['id', 'name', 'parent'], rows: [[1, 'All', null], [2, 'Fiction', 1], [4, 'Sci-fi', 2], [8, 'Space opera', 4]], widths: [34, 100, 56], size: 11.5 }),
  t(110, 160, 'simple to change;\nreading a subtree needs recursion', { size: 11, c: 'mute' }),
  t(330, 16, 'NESTED SETS', { size: 12, w: 700, c: 'acc' }),
  tbl(240, 28, { cols: ['name', 'lft', 'rgt'], rows: [['All', 1, 18], ['Fiction', 2, 9], ['Sci-fi', 3, 8], ['Space opera', 4, 5]], widths: [100, 40, 40], size: 11.5 }),
  t(330, 160, 'subtree = lft BETWEEN 2 AND 9;\ninserts renumber many rows', { size: 11, c: 'mute' }),
  t(550, 16, 'CLOSURE TABLE', { size: 12, w: 700, c: 'acc' }),
  tbl(460, 28, { cols: ['ancestor', 'descendant', 'depth'], rows: [[1, 1, 0], [1, 2, 1], [1, 4, 2], [2, 4, 1], ['…', '…', '…']], widths: [70, 80, 50], size: 11.5 }),
  t(550, 182, 'every ancestor pair stored;\nfast reads, more rows', { size: 11, c: 'mute' }),
  t(760, 16, 'PATH (ltree)', { size: 12, w: 700, c: 'acc' }),
  tbl(680, 28, { cols: ['name', 'path'], rows: [['All', '1'], ['Fiction', '1.2'], ['Sci-fi', '1.2.4'], ['Space opera', '1.2.4.8']], widths: [90, 80], size: 11.5 }),
  t(765, 160, "subtree = path LIKE '1.2.%';\nmoving a branch rewrites paths", { size: 11, c: 'mute' }),
  rect(20, 220, 820, 60, { fill: 'paper2', stroke: 'line', r: 6 }),
  t(430, 240, 'All four store the same tree: All › Fiction › Sci-fi › Space opera', { size: 12.5, w: 700 }),
  t(430, 262, 'They differ in which question is cheap: read a subtree, find ancestors, insert, or move a branch.', { size: 11.5, c: 'mute' }),
);

F['d5-fts'] = svg(860, 230,
  doc(20, 30, 210, ['"The Dispossessed: an', ' ambiguous utopia,', ' dreaming of freedom"'], { title: 'document 9' }),
  ar(230, 70, 280, 70, { label: 'tokenise', ls: 10, ldy: 16 }),
  box(282, 40, 150, 60, 'the · dispossessed\nan · ambiguous\nutopia · dreaming…', { size: 10.5, w: 400 }),
  ar(432, 70, 482, 70, { label: 'stem, drop\nstop words', ls: 10, ldy: 26 }),
  box(484, 40, 130, 60, 'dispossess\nambigu · utopia\ndream · freedom', { size: 10.5, w: 400, fill: 'paper2' }),
  ar(614, 70, 664, 70, { label: 'index', ls: 10, ldy: 16 }),
  tbl(666, 20, { name: 'inverted index', cols: ['term', 'docs'], rows: [['dream', '9, 16'], ['freedom', '9'], ['utopia', '9, 16'], ['magic', '7, 11']], widths: [80, 90], size: 11 }),
  t(430, 170, "Query 'dreams of utopia' → stems dream, utopia → documents 9 and 16 → ranked by how well each matches", { size: 11.5, sans: true }),
  t(430, 195, 'MySQL: FULLTEXT + MATCH … AGAINST     PostgreSQL: tsvector + tsquery     SQLite: FTS4/FTS5', { size: 11.5, c: 'mute' }),
);

F['d6-ranges'] = svg(860, 230,
  t(30, 20, 'Room 2, 22 December', { a: 'start', size: 12, w: 700 }),
  line(120, 190, 820, 190, { c: 'mute' }), ...[9, 10, 11, 12, 13, 14, 15, 16].map((h, i) => [line(120 + i * 100, 186, 120 + i * 100, 194, { c: 'mute' }), t(120 + i * 100, 206, `${h}:00`, { size: 10.5, c: 'mute' })]),
  box(120, 40, 200, 34, "[09:00, 11:00)  book club", { size: 11.5, w: 400, stroke: 'ok' }),
  box(320, 84, 250, 34, "[11:00, 13:30)  study group", { size: 11.5, w: 400, stroke: 'ok' }),
  box(420, 128, 200, 34, "[12:00, 14:00)  refused", { size: 11.5, w: 400, stroke: 'rule', c: 'rule', fill: 'paper2' }),
  rect(420, 84, 150, 34, { fill: 'rule', stroke: 'none', op: 0.25, r: 0 }),
  t(700, 60, 'EXCLUDE USING gist', { a: 'start', size: 11.5, w: 700, c: 'acc' }), t(700, 78, '(room WITH =,', { a: 'start', size: 11 }), t(700, 94, ' during WITH &&)', { a: 'start', size: 11 }),
  t(700, 118, '&& = overlaps', { a: 'start', size: 11, c: 'mute' }),
);

F['d7-utf8'] = svg(860, 230,
  tbl(20, 20, { cols: ['character', 'example', 'UTF-8 bytes', "MySQL 'utf8' (utf8mb3)", 'utf8mb4'], rows: [['Latin letter', 'a', 1, 'yes', 'yes'], ['Accented letter', 'é', 2, 'yes', 'yes'], ['Bangla letter', 'অ', 3, 'yes', 'yes'], ['Emoji', '📚', 4, 'NO: error or ??', 'yes'], ['Some CJK (rare)', '𠀋', 4, 'NO', 'yes']], widths: [150, 90, 110, 200, 100], hl: { 3: C.rule, 4: C.rule }, size: 12, rh: 26 }),
  t(430, 200, "MySQL's old 'utf8' stores at most 3 bytes per character. utf8mb4 is real UTF-8 and the default since MySQL 8.0.", { size: 11.5, sans: true }),
);

F['d8-nplus1'] = svg(860, 250,
  t(210, 18, 'N + 1 QUERIES', { size: 12, w: 700, c: 'rule' }),
  box(20, 30, 380, 30, 'SELECT * FROM loans WHERE returned IS NULL   (1)', { size: 11, w: 400 }),
  ...[0, 1, 2, 3].map((i) => box(40 + i * 12, 70 + i * 30, 340, 26, `SELECT title FROM books WHERE id = ?   (${i + 2})`, { size: 10.5, w: 400, stroke: 'rule' })),
  t(210, 205, '… one more round trip per row: 7 loans = 8 queries,\n10,000 loans = 10,001 queries', { size: 11, c: 'rule' }),
  t(640, 18, 'ONE QUERY', { size: 12, w: 700, c: 'ok' }),
  box(450, 30, 380, 70, 'SELECT l.*, b.title\nFROM loans l JOIN books b ON b.id = l.book_id\nWHERE l.returned IS NULL', { size: 11, w: 400, stroke: 'ok' }),
  t(640, 120, 'one round trip, whatever the number of rows', { size: 11, c: 'ok' }),
  line(430, 10, 430, 230, { c: 'line', dash: '5 5' }),
  t(640, 170, 'sargable:  WHERE loaned >= \'2026-11-01\'', { size: 11.5, c: 'ok' }), t(640, 192, 'not:  WHERE YEAR(loaned) = 2026', { size: 11.5, c: 'rule' }),
);

F['d9-partitions'] = svg(860, 230,
  box(20, 20, 260, 44, 'SELECT … FROM loans\nWHERE loaned >= \'2026-06-01\'', { size: 11, w: 400 }),
  rect(320, 20, 520, 160, { fill: 'paper2', stroke: 'ink', r: 6 }), t(580, 38, 'loans  (PARTITION BY RANGE (loaned))', { size: 12, w: 700 }),
  ...[['p2023', 'mute'], ['p2024', 'mute'], ['p2025', 'mute'], ['p2026', 'ok']].map(([n, c], i) => [cyl(340 + i * 125, 60, 105, 90, n, { sub: i === 3 ? 'scanned' : 'pruned', size: 12 }), i < 3 ? line(345 + i * 125, 140, 440 + i * 125, 70, { c: 'rule', sw: 1.5 }) : '']),
  t(430, 205, 'Partition pruning: the planner skips partitions that can\'t hold matching rows. Archiving a year = detaching one partition.', { size: 11.5, sans: true }),
);

F['d10-star'] = svg(860, 280,
  box(330, 100, 200, 90, '', { fill: 'paper2', stroke: 'acc', sw: 2 }), t(430, 116, 'fact_loans', { size: 13, w: 700, c: 'acc' }), t(430, 138, 'date_key, book_key,', { size: 11 }), t(430, 154, 'member_key, branch_key', { size: 11 }), t(430, 172, 'days_out, late_fee', { size: 11, w: 700 }),
  box(40, 20, 200, 60, 'dim_date', { sub: 'day, month, year, weekday' }), box(620, 20, 200, 60, 'dim_book', { sub: 'title, author, genre' }),
  box(40, 210, 200, 60, 'dim_member', { sub: 'city, age band, joined year' }), box(620, 210, 200, 60, 'dim_branch', { sub: 'name, district' }),
  line(240, 50, 330, 115), line(620, 50, 530, 115), line(240, 240, 330, 175), line(620, 240, 530, 175),
  t(430, 230, 'facts: things that happened, with numbers', { size: 11, c: 'mute' }), t(430, 248, 'dimensions: how you slice them', { size: 11, c: 'mute' }),
);

export default F;
