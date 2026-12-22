// The sample library used by every playground: the same data as SQL tables and as MongoDB collections.
export const authors = [
  [1,'Toni Morrison','USA',1931],[2,'Gabriel García Márquez','Colombia',1927],[3,'Rabindranath Tagore','India',1861],
  [4,'Ursula K. Le Guin','USA',1929],[5,'Chinua Achebe','Nigeria',1930],[6,'Haruki Murakami','Japan',1949],
  [7,'Humayun Ahmed','Bangladesh',1948],[8,'Jane Austen','UK',1775],[9,'Begum Rokeya','Bangladesh',1880],
  [10,'Isaac Asimov','USA',1920],
];
export const books = [
  [1,'Beloved',1,1987,'Fiction',2],[2,'Song of Solomon',1,1977,'Fiction',1],
  [3,'One Hundred Years of Solitude',2,1967,'Fiction',3],[4,'Love in the Time of Cholera',2,1985,'Fiction',1],
  [5,'Gitanjali',3,1910,'Poetry',2],[6,'The Home and the World',3,1916,'Fiction',1],
  [7,'A Wizard of Earthsea',4,1968,'Fantasy',2],[8,'The Left Hand of Darkness',4,1969,'Science fiction',1],
  [9,'The Dispossessed',4,1974,'Science fiction',1],[10,'Things Fall Apart',5,1958,'Fiction',2],
  [11,'Kafka on the Shore',6,2002,'Fiction',1],[12,'Norwegian Wood',6,1987,'Fiction',2],
  [13,'Nondito Noroke',7,1972,'Fiction',1],[14,'Moyurakkhi',7,1990,'Fiction',2],
  [15,'Pride and Prejudice',8,1813,'Romance',2],[16,"Sultana's Dream",9,1905,'Science fiction',1],
  [17,'Beowulf',null,1000,'Poetry',1],
];
export const members = [
  [1,'Ayesha Rahman','Dhaka','2024-01-15'],[2,'Tanvir Hasan','Chattogram','2024-03-02'],
  [3,'Nusrat Jahan','Dhaka','2024-06-20'],[4,'Rafi Ahmed','Sylhet','2025-01-10'],
  [5,'Maya Chowdhury','Dhaka','2025-04-05'],[6,'Sam Lee','Khulna','2025-09-01'],
];
export const loans = [
  [1,3,1,'2026-09-01','2026-09-14'],[2,7,1,'2026-09-15','2026-10-01'],[3,1,2,'2026-09-03','2026-09-20'],
  [4,10,2,'2026-10-02',null],[5,5,3,'2026-09-10','2026-09-12'],[6,3,3,'2026-10-05','2026-10-30'],
  [7,12,4,'2026-10-11',null],[8,15,5,'2026-10-20','2026-11-02'],[9,7,5,'2026-11-03',null],
  [10,14,1,'2026-11-05','2026-11-20'],[11,8,3,'2026-11-10',null],[12,3,4,'2026-11-12','2026-11-28'],
  [13,16,2,'2026-11-15',null],[14,11,5,'2026-11-25',null],[15,13,1,'2026-12-01',null],
];

const q = (v) => v === null ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
const ins = (t, rows) => `INSERT INTO ${t} VALUES\n` + rows.map((r) => `  (${r.map(q).join(', ')})`).join(',\n') + ';';

export const SCHEMA = `CREATE TABLE authors (
  id      INTEGER PRIMARY KEY,
  name    TEXT NOT NULL,
  country TEXT,
  born    INTEGER
);
CREATE TABLE books (
  id        INTEGER PRIMARY KEY,
  title     TEXT NOT NULL,
  author_id INTEGER REFERENCES authors(id),
  year      INTEGER,
  genre     TEXT,
  copies    INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE members (
  id     INTEGER PRIMARY KEY,
  name   TEXT NOT NULL,
  city   TEXT,
  joined TEXT
);
CREATE TABLE loans (
  id        INTEGER PRIMARY KEY,
  book_id   INTEGER NOT NULL REFERENCES books(id),
  member_id INTEGER NOT NULL REFERENCES members(id),
  loaned    TEXT NOT NULL,
  returned  TEXT
);`;

export const SQL_SETUP = [SCHEMA, ins('authors', authors), ins('books', books), ins('members', members), ins('loans', loans)].join('\n');

const TAGS = {
  1: ['classic', 'prize-winner'], 2: ['classic', 'prize-winner'], 3: ['classic', 'magic-realism', 'prize-winner'],
  4: ['romance'], 5: ['poetry', 'prize-winner', 'classic'], 6: ['classic', 'politics'], 7: ['magic', 'young-adult'],
  8: ['classic', 'prize-winner'], 9: ['politics', 'prize-winner'], 10: ['classic', 'history'], 11: ['magic-realism'],
  12: ['romance'], 13: ['family'], 14: ['humour', 'mystery'], 15: ['classic', 'romance', 'humour'],
  16: ['classic', 'feminism'], 17: ['classic', 'epic'],
};

// MongoDB shape: authors embedded in books, a copy of the title, genre and member name kept in each loan.
const D = (s) => (s ? new Date(s + 'T00:00:00Z') : null);
export function mongoCollections() {
  const A = Object.fromEntries(authors.map(([id, name, country, born]) => [id, { name, country, born }]));
  const B = Object.fromEntries(books.map(([id, title, a, year, genre]) => [id, { title, genre, year, a }]));
  const M = Object.fromEntries(members.map(([id, name, city]) => [id, { name, city }]));
  return {
    books: books.map(([id, title, a, year, genre, copies]) => ({ _id: id, title, author: a ? { ...A[a] } : null, year, genre, copies, tags: TAGS[id] })),
    members: members.map(([id, name, city, joined]) => ({ _id: id, name, city, joined: D(joined) })),
    loans: loans.map(([id, b, m, lo, re]) => ({
      _id: id,
      book: { id: b, title: B[b].title, genre: B[b].genre },
      member: { id: m, name: M[m].name, city: M[m].city },
      loaned: D(lo), returned: D(re),
      days: re ? Math.round((D(re) - D(lo)) / 864e5) : null,
    })),
  };
}

// Extra data some lessons need. "big" adds a 200,000-row table for timing indexes.
export const EXTRA = {
  big: `CREATE TABLE readings (id INTEGER PRIMARY KEY, sensor INTEGER, value REAL, taken TEXT);
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 200000)
INSERT INTO readings SELECT i, (i * 7919) % 5000, ((i * 104729) % 10000) / 100.0, date('2026-01-01', '+' || (i % 365) || ' days') FROM n;`,
};
