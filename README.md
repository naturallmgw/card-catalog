# Card Catalog (working title)

A course in databases, filed like a library card catalogue: SQL with MySQL and PostgreSQL, MongoDB, other databases, and how databases work underneath.

- 7 drawers, 79 modules: `src/data/curriculum.js`
- Lessons: `src/pages/lessons/*.mdx` (joins, aggregation, btree so far)
- Playgrounds run in the browser: SQLite compiled to WebAssembly (sql.js) for SQL, and Mingo for MongoDB queries
- Widgets: `src/scripts/` (sqlpg.js, mongopg.js, btree.js); shared behaviour in site.js
- Styles: `public/styles.css`, light "reading room" and dark "archive" themes

## Run it

```
npm ci
npm run dev      # http://localhost:4321/card-catalog/
npm run build    # output in dist/
```

## Add a lesson

1. Write `src/pages/lessons/<slug>.mdx` with frontmatter: layout, title, track, module, meta, lede, and optionally next.
2. Put `<slug>` in that module's sixth field in `src/data/curriculum.js`.

Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.
