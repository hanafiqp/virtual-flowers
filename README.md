# Virtual Flowers

Arrange a digital bouquet and send it as a link. Free, no sign-up.

- `/create`: drag flowers on a canvas, or use **Auto-arrange** and **Surprise me**. Pick a theme, wrap and ribbon. Write a message or generate one from the theme (Indonesian or English).
- Saving gives two links: a share link `/b/<slug>` and a secret edit link `/b/<slug>/edit#t=<token>` (shown once; only its hash is stored).
- `/b/<slug>`: the recipient opens a gift, the bouquet grows in, then the card. They can reply with a bouquet or report it. Three reports from different visitors hide it.
- `/for/<key>`: the first version's hand-made bouquets (e.g. `shark-flower`), unchanged.

## Florist flow (default)

`/create` walks through five steps: paper, flowers (real cut-out photos), ribbon, card, send. These bouquets are saved with `style = 'photo'`. Bouquets made with the first, drawn editor keep `style = 'svg'` and still open and edit as before.

Photos come from Wikimedia Commons; sources, authors and licences are in `public/flowers/CREDITS.md`. Keep that file when adding photos.

## Run locally

Needs Node 20.9+ and PostgreSQL (15 or newer).

```sh
cp .env.example .env.local        # then set IP_HASH_SALT to a long random string
createdb virtual_flowers_dev
createdb virtual_flowers_test     # used only by tests
npm install
npm run db:migrate
DATABASE_URL=postgres://localhost:5432/virtual_flowers_test node scripts/migrate.mjs
npm run dev
npm test                          # unit + database tests
```

## Deploy (Vercel + Neon, both free plans)

1. In Vercel, the Neon integration sets `DATABASE_URL`. Use the **pooled** connection string.
2. Add `IP_HASH_SALT` for **both Production and Preview** (at least 32 random characters, e.g. `openssl rand -hex 24`; the server refuses to start without it) in Vercel → Settings → Environment Variables.
3. Run the migrations against Neon (needed again for `002_bouquet_style.sql` before deploying the florist flow) with the **direct** (non-pooled) URL, (the script refuses the `-pooler` host): `DATABASE_URL=<neon direct url> node scripts/migrate.mjs`.
4. Deploy.

Free-plan notes: Vercel Hobby is for non-commercial use only. Paid "Pro" features later mean moving to a paid Vercel plan. Neon Free does not bill overages; writes fail when the 1 GB limit is reached.

## Code map

- `src/lib/bouquet/catalog.ts`: flowers, wraps, ribbons, themes. IDs are stored in the database: add, never rename.
- `src/lib/bouquet/schema.ts`: validation for everything saved.
- `src/lib/bouquet/arrange.ts`, `messages.ts`: auto-arrange, Surprise me, message templates.
- `src/lib/bouquet/repo.ts`: database access. `db/migrations/`: schema.
- `src/components/bouquet/`: SVG flowers and the bouquet renderer.
- `src/components/editor/`, `src/components/recipient/`: the two main screens.
- `src/i18n/dict.ts`: all interface text in both languages.

## Deploying the florist flow (order matters)

1. Run `db/migrations/002_bouquet_style.sql` on Neon **before** merging: `DATABASE_URL='<neon direct url>' node scripts/migrate.mjs`. Old code keeps working after it (the new column defaults to `'svg'`). New code without it fails on every bouquet page.
2. Merge; Vercel deploys.
3. Rollback: safe only until the first photo bouquet is saved. After that, older code cannot render `satin-*` ribbons, so fix forward instead.
4. Previews: give Vercel Preview its own Neon branch/database so photo bouquets made on a preview never reach production data.

## Moderation

Three reports from different visitors hide a bouquet. To restore one after checking it, in the Neon SQL editor:

```sql
UPDATE bouquets SET hidden = false WHERE slug = '<slug>';
DELETE FROM reports WHERE slug = '<slug>';
```
