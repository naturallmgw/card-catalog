import { svg, t, rect, box, ar, line, curve, circ, cyl, tbl, doc, path, C } from '../lib.mjs';
const F = {};

F['m1-docs'] = svg(860, 250,
  t(150, 16, 'SQL: a row in a table', { size: 12, w: 700, c: 'acc' }),
  tbl(20, 28, { name: 'books', cols: ['id', 'title', 'author_id', 'genre'], rows: [[7, 'A Wizard of Earthsea', 4, 'Fantasy']], widths: [34, 160, 70, 70] }),
  tbl(20, 110, { name: 'book_tags', cols: ['book_id', 'tag'], rows: [[7, 'magic'], [7, 'young-adult']], widths: [70, 110] }),
  t(620, 16, 'MongoDB: one document in a collection', { size: 12, w: 700, c: 'acc' }),
  doc(430, 28, 400, ['{', '  _id: 7,', '  title: "A Wizard of Earthsea",', '  author: { name: "Ursula K. Le Guin", born: 1929 },', '  genre: "Fantasy",', '  tags: ["magic", "young-adult"]', '}'], { title: 'db.books', hl: { 3: C.ok, 5: C.ok } }),
  ar(372, 80, 426, 80, { c: 'mute', dash: '4 3' }),
  t(430, 226, 'Nested objects and arrays live inside the document, so one read returns the whole book.', { size: 12, sans: true }),
);

F['m2-crud'] = svg(860, 210,
  ...[['insertOne', 'add a document', 'ok'], ['find', 'read matching ones', 's'], ['updateOne', 'change fields', 'brass'], ['deleteOne', 'remove it', 'rule']].map(([n, s, c], i) => box(20 + i * 210, 30, 190, 56, n, { sub: s, stroke: c, sw: 2 })),
  doc(20, 110, 820, ['db.books.insertOne({ title: "Dune", year: 1965 })      db.books.find({ year: { $gt: 1960 } })',
    'db.books.updateOne({ title: "Dune" }, { $set: { copies: 2 } })      db.books.deleteOne({ title: "Dune" })'], {}),
  t(430, 190, 'Filters are documents too: { field: value } means "where field equals value".', { size: 12, sans: true, c: 'mute' }),
);

F['m3-query'] = svg(860, 230,
  doc(20, 20, 380, ['db.books.find(', '  { year: { $gte: 1960, $lt: 1980 },', '    "author.country": "USA",', '    tags: "magic" },', '  { title: 1, year: 1, _id: 0 }', ')'], { title: 'filter, then projection', hl: { 1: C.s, 2: C.s, 3: C.s, 4: C.ok } }),
  box(450, 24, 390, 40, '$gte / $lt: a range on one field', { size: 12, w: 400 }),
  box(450, 74, 390, 40, '"author.country": dot notation reaches inside', { size: 12, w: 400 }),
  box(450, 124, 390, 40, 'tags: "magic": matches if the array contains it', { size: 12, w: 400 }),
  box(450, 174, 390, 40, 'projection: which fields come back', { size: 12, w: 400, stroke: 'ok' }),
  t(210, 200, 'all conditions in one filter are ANDed', { size: 11.5, c: 'mute', sans: true }),
);

F['m4-update'] = svg(860, 240,
  doc(20, 30, 300, ['{ _id: 3, name: "Nusrat",', '  list: ["Beloved", "Gitanjali"],', '  visits: 4 }'], { title: 'before' }),
  doc(540, 30, 300, ['{ _id: 3, name: "Nusrat",', '  list: ["Beloved", "Gitanjali",', '         "Beowulf"],', '  visits: 5 }'], { title: 'after', hl: { 2: C.ok, 3: C.ok } }),
  ar(330, 80, 530, 80, { c: 'acc', sw: 2 }),
  doc(330, 120, 200, ['updateOne({ _id: 3 }, {', '  $push: { list: "Beowulf" },', '  $inc: { visits: 1 } })'], { size: 11 }),
  t(430, 222, 'Update operators change parts of a document in place; the rest stays as it was.', { size: 12, sans: true }),
);

F['m5-model'] = svg(860, 260,
  t(140, 16, 'EMBED', { size: 12, w: 700, c: 'acc' }),
  doc(20, 28, 250, ['{ _id: 3, name: "Nusrat",', '  address: { city: "Dhaka",', '             road: "12" },', '  phones: ["017…", "018…"] }'], { size: 11.5 }),
  t(140, 130, 'one-to-few, read together\n(address, phones)', { size: 11, c: 'mute' }),
  t(430, 16, 'REFERENCE', { size: 12, w: 700, c: 'acc' }),
  doc(300, 28, 260, ['loans: { _id: 16, book_id: 9,', '        member_id: 3, … }'], { size: 11.5 }),
  doc(300, 90, 260, ['members: { _id: 3, name: … }'], { size: 11.5 }),
  ar(430, 74, 430, 88, { c: 'mute' }),
  t(430, 150, 'one-to-many that grows,\nor shared by many documents', { size: 11, c: 'mute' }),
  t(720, 16, 'EXTENDED REFERENCE', { size: 12, w: 700, c: 'acc' }),
  doc(590, 28, 250, ['loans: { _id: 16,', '  member: { id: 3,', '            name: "Nusrat" },', '  book: { id: 9, title: … } }'], { size: 11.5, hl: { 2: C.ok } }),
  t(715, 130, 'a reference plus the few fields\nyou show, copied in', { size: 11, c: 'mute' }),
  rect(20, 190, 820, 54, { fill: 'paper2', stroke: 'line', r: 6 }),
  t(430, 208, 'Design for the reads your app does most. Data that is read together is stored together.', { size: 12.5, w: 700 }),
  t(430, 228, 'Unbounded arrays (every loan a member ever made) belong in their own collection.', { size: 11.5, c: 'mute' }),
);

F['m7-lookup'] = svg(860, 230,
  doc(20, 30, 230, ['{ _id: 16, book_id: 9,', '  member_id: 3 }'], { title: 'loans' }),
  doc(20, 130, 230, ['{ _id: 9, title: "The', '  Dispossessed", … }'], { title: 'books' }),
  box(300, 60, 220, 90, '', { stroke: 'acc', sw: 2 }), t(410, 80, '$lookup', { w: 700 }), t(410, 108, 'from: books\nlocalField: book_id\nforeignField: _id   as: book', { size: 10.5, c: 'mute' }),
  ar(250, 60, 298, 90, { c: 'mute' }), ar(250, 160, 298, 120, { c: 'mute' }),
  ar(520, 105, 568, 105, { c: 'acc', sw: 2 }),
  doc(570, 50, 270, ['{ _id: 16, book_id: 9,', '  member_id: 3,', '  book: [ { _id: 9,', '    title: "The Dispossessed" } ] }'], { title: 'joined', hl: { 2: C.ok, 3: C.ok } }),
  t(430, 210, '$lookup is a left outer join; the matches arrive as an array, so $unwind usually follows.', { size: 12, sans: true }),
);

F['m8-esr'] = svg(860, 240,
  doc(20, 24, 400, ['db.loans.find({ "member.id": 3,', '               loaned: { $gte: ISODate("2026-10-01") } })', '        .sort({ "book.title": 1 })'], { title: 'the query' }),
  box(460, 18, 120, 66, 'E', { sub: 'equality\nmember.id', subsize: 10.5, stroke: 'ok', sw: 2 }),
  box(590, 18, 120, 66, 'S', { sub: 'sort\nbook.title', subsize: 10.5, stroke: 's', sw: 2 }),
  box(720, 18, 120, 66, 'R', { sub: 'range\nloaned', subsize: 10.5, stroke: 'brass', sw: 2 }),
  box(460, 100, 380, 44, '{ "member.id": 1, "book.title": 1, loaned: 1 }', { size: 12, w: 700, fill: 'paper2' }),
  t(650, 160, 'index fields in Equality, Sort, Range order', { size: 11.5, c: 'mute' }),
  box(20, 120, 190, 44, 'IXSCAN → FETCH', { stroke: 'ok', sw: 2, sub: 'with the index' }),
  box(230, 120, 190, 44, 'COLLSCAN + SORT', { stroke: 'rule', sw: 2, sub: 'without it' }),
  t(430, 214, 'explain("executionStats") shows which plan ran and how many keys and documents it examined.', { size: 12, sans: true }),
);

F['m9-txn'] = svg(860, 230,
  rect(20, 20, 520, 160, { fill: 'paper2', stroke: 'acc', sw: 2, r: 8, dash: '6 4' }),
  t(280, 38, 'session.withTransaction( … )', { size: 12.5, w: 700, c: 'acc' }),
  box(40, 60, 230, 50, 'orders.insertOne(…)', { size: 12 }),
  box(290, 60, 230, 50, 'stock.updateOne(… $inc: -1)', { size: 12 }),
  t(280, 140, 'both commit, or neither does', { size: 12, w: 700 }),
  box(580, 30, 260, 44, 'writeConcern: "majority"', { size: 12, sub: 'acknowledged by most members' }),
  box(580, 90, 260, 44, 'readConcern: "majority"', { size: 12, sub: 'read only what can\'t be rolled back' }),
  box(580, 150, 260, 44, 'one document: always atomic', { size: 12, stroke: 'ok', sw: 2 }),
  t(430, 214, 'Model so most changes touch one document; use transactions for the few that can\'t.', { size: 12, sans: true }),
);

F['m10-replica'] = svg(860, 285,
  cyl(330, 30, 180, 80, 'PRIMARY', { sub: 'takes all writes', fill: 'paper2' }),
  cyl(80, 150, 170, 70, 'SECONDARY', { sub: 'copies the oplog' }),
  cyl(600, 150, 170, 70, 'SECONDARY', { sub: 'copies the oplog' }),
  ar(360, 105, 230, 152, { label: 'oplog', ls: 11, ldx: -20 }), ar(480, 105, 620, 152, { label: 'oplog', ls: 11, ldx: 20 }),
  line(250, 190, 600, 190, { c: 'mute', dash: '4 3' }), t(425, 178, 'heartbeats', { size: 10.5, c: 'mute' }),
  t(425, 250, 'If the primary stops answering, the others hold an election', { size: 12, sans: true }),
  t(425, 270, 'and a secondary with the newest data becomes primary, usually within seconds.', { size: 12, sans: true, c: 'mute' }),
);

F['m11-shard'] = svg(860, 260,
  box(330, 14, 200, 44, 'mongos router', { fill: 'paper2', sub: 'knows which shard has what' }),
  box(620, 14, 220, 44, 'config servers', { sub: 'chunk ranges' }),
  line(530, 36, 618, 36, { c: 'mute', dash: '4 3' }),
  ...[['shard A', 'member_id\nMinKey … 2000'], ['shard B', '2000 … 4000'], ['shard C', '4000 … MaxKey']].map(([n, s], i) => [cyl(60 + i * 270, 120, 200, 76, n, { sub: s.replace('\n', ' ') }), ar(430, 58, 160 + i * 270, 118, { c: 'mute' })]),
  t(430, 228, 'A query with the shard key goes to one shard; a query without it goes to every shard.', { size: 12, sans: true }),
  t(430, 246, 'The balancer moves chunks to keep shards even.', { size: 11.5, c: 'mute', sans: true }),
);

F['m12-driver'] = svg(860, 220,
  box(20, 40, 170, 60, 'your app', { sub: 'Node, Python, …' }),
  box(240, 32, 180, 76, 'driver', { sub: 'pool, BSON, retries', subsize: 10.5, fill: 'paper2' }),
  cyl(480, 30, 170, 80, 'MongoDB', { sub: 'replica set' }),
  ar(190, 70, 238, 70), ar(420, 62, 478, 62, { label: 'queries', ls: 10 }), ar(478, 86, 420, 86, { label: 'cursors', ls: 10, ldy: 12 }),
  box(690, 20, 150, 44, 'Mongoose', { sub: 'schemas, models', subsize: 10 }),
  box(690, 80, 150, 44, 'change stream', { sub: 'live events', subsize: 10, stroke: 'ok', sw: 2 }),
  ar(650, 95, 688, 102, { c: 'ok' }),
  t(430, 170, 'Create one client when the app starts and reuse it; the driver pools connections for you.', { size: 12, sans: true }),
  t(430, 192, 'A change stream lets the app react to inserts and updates as they happen.', { size: 12, sans: true, c: 'mute' }),
);

F['m6-pipeline'] = svg(860, 225,
  ...[['db.loans', '15 documents', 'paper2'], ['$match', 'returned ≠ null\n→ 8 documents', 'paper'], ['$group', 'by book.genre\n→ 4 documents', 'paper'], ['$sort', 'loans, most first\n→ 4 documents', 'paper'], ['$project', 'rename, round\n→ 4 documents', 'paper']].map(([n, s, f], i) => [box(20 + i * 168, 40, 140, 74, n, { sub: s, subsize: 10.5, fill: f, stroke: i ? 'm' : 'ink', sw: i ? 2 : 1.5 }), i < 4 ? ar(160 + i * 168, 77, 186 + i * 168, 77, { c: 'm', sw: 2 }) : '']),
  doc(540, 128, 300, ['{ genre: "Fiction", loans: 5, avgDays: 17.2 }', '{ genre: "Fantasy", loans: 1, avgDays: 16 }', '{ genre: "Poetry", loans: 1, avgDays: 2 }', '{ genre: "Romance", loans: 1, avgDays: 13 }'], { size: 11 }),
  t(280, 160, 'Each stage takes the documents the one before it', { size: 12, sans: true }),
  t(280, 180, 'passes on, does one job, and hands its output on.', { size: 12, sans: true }),
  t(280, 204, 'The collection itself is never changed.', { size: 12, sans: true, c: 'mute' }),
);

F['s6-join'] = svg(860, 275,
  tbl(20, 20, { name: 'members', cols: ['id', 'name'], rows: [[1, 'Ayesha'], [4, 'Rafi'], [6, 'Sam']], widths: [34, 90] }),
  tbl(200, 20, { name: 'loans', cols: ['id', 'member_id', 'book'], rows: [[1, 1, 3], [2, 1, 7], [7, 4, 12]], widths: [34, 80, 50] }),
  ar(145, 82, 196, 82, { c: 'mute', dash: '4 3' }), t(200, 140, 'ON members.id = loans.member_id', { size: 11, c: 'mute' }),
  t(560, 14, 'INNER JOIN', { size: 12, w: 700, c: 'acc' }),
  tbl(440, 26, { cols: ['name', 'loan', 'book'], rows: [['Ayesha', 1, 3], ['Ayesha', 2, 7], ['Rafi', 7, 12]], widths: [90, 50, 50], hl: {} }),
  t(560, 136, 'LEFT JOIN', { size: 12, w: 700, c: 'acc' }),
  tbl(440, 148, { cols: ['name', 'loan', 'book'], rows: [['Ayesha', 1, 3], ['Ayesha', 2, 7], ['Rafi', 7, 12], ['Sam', null, null]], widths: [90, 50, 50], hl: { 3: C.ok } }),
  t(745, 60, 'one row per\nmatching pair', { size: 11, c: 'mute' }),
  t(745, 205, 'Sam has no loans:\nkept, with NULLs', { size: 11, c: 'mute' }),
  t(200, 200, 'A join builds new, wider rows by pairing rows up.', { size: 12, sans: true }),
  t(200, 222, "Ayesha's row pairs with each of her loans (two shown here).", { size: 12, sans: true, c: 'mute' }),
);

F['k4-btree'] = svg(860, 250,
  box(360, 16, 140, 40, '40 | 80', { fill: 'paper2', sub: 'root', subsize: 10 }),
  box(110, 96, 140, 40, '15 | 27', { fill: 'paper2' }), box(360, 96, 140, 40, '52 | 66', { fill: 'paper2' }), box(610, 96, 140, 40, '91 | 99', { fill: 'paper2' }),
  ar(390, 56, 190, 94, { c: 'mute' }), ar(430, 56, 430, 94, { c: 'mute' }), ar(470, 56, 670, 94, { c: 'mute' }),
  ...[['3 8 12', 20], ['15 21', 110], ['27 33', 200], ['40 47', 290], ['52 58 61', 380], ['66 72', 470], ['80 85', 560], ['91 94', 650], ['99 104', 740]].map(([k, x]) => box(x, 176, 84, 34, k, { size: 11.5, w: 400 })),
  ...[20, 110, 200, 290, 380, 470, 560, 650].map((x) => ar(x + 84, 193, x + 90, 193, { c: 'k' })),
  ...[[180, 62], [180, 152], [180, 242], [430, 332], [430, 422], [430, 512], [680, 602], [680, 692], [680, 782]].map(([x1, x2]) => ar(x1, 136, x2, 174, { c: 'line' })), ar(430, 136, 422, 174, { c: 'acc', sw: 2 }), ar(430, 56, 430, 94, { c: 'acc', sw: 2 }),
  t(625, 36, 'find 58: root → middle → leaf', { size: 12, c: 'acc', w: 700 }),
  t(430, 232, 'Inner nodes hold signposts; every key lives in a leaf, and the leaves are linked in order for range scans.', { size: 11.5, sans: true }),
);

export default F;
