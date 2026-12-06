# Dobinstal WorkSpace

Internal business management web app for Dobinstal (HVAC/installation company). This is the **MVP core**: authentication, dashboard, customer/CRM management, task management with workflow automation, projects with material lists and document export, quick notes, financial tracking, and a fully extensible settings system (no hardcoded business lists).

## Tech stack

- **Next.js 16** (App Router, Turbopack, React 19) — see `AGENTS.md` for Next 16 breaking-change notes (`cookies()`/`params` are async, `proxy.ts` instead of `middleware.ts`, etc.)
- **PostgreSQL** via **Prisma 6** (deliberately pinned below Prisma 7, which requires a different config/driver-adapter model)
- **Custom session auth** — JWT (`jose`) in an httpOnly cookie + `bcryptjs`, following Next's recommended Data Access Layer pattern (no `next-auth` dependency)
- **Tailwind CSS v4** (CSS-first theme in `src/app/globals.css`) + hand-built Radix UI primitives (`src/components/ui`) in the shadcn/ui style
- **@react-pdf/renderer** and **xlsx (SheetJS)** for document export (PDF / Excel / CSV)
- **pnpm** workspaces

## 1. Installation (local development)

Prerequisites: Node.js 20+, pnpm, and a PostgreSQL server (local or remote).

```bash
pnpm install
```

Create `.env` from the template and fill in real values:

```bash
cp .env.example .env
```

```
DATABASE_URL="postgresql://user:password@localhost:5432/dobinstal_workspace"
SESSION_SECRET="<32+ random characters — generate with: openssl rand -base64 32>"
```

Create the database schema and seed baseline data (admin user + all default configurable lists — statuses, sources, categories, priorities, payment methods, units):

```bash
pnpm db:migrate     # applies prisma/migrations, prompts for a dev DB if needed
pnpm db:seed
```

The seed creates an admin login:

- **Email:** `admin@dobinstal.ro` (override with `SEED_ADMIN_EMAIL`)
- **Password:** `Dobinstal2024!` (override with `SEED_ADMIN_PASSWORD`)

**Change this password immediately after first login in any shared or production environment.** There is no "forgot password" flow yet (see Limitations) — to reset it directly, update it via `pnpm db:studio` or re-run the seed against a fresh database.

Start the dev server:

```bash
pnpm dev
```

Visit `http://localhost:3000` — it redirects to `/login`.

## 2. Deployment

The app is a standard Next.js app and can be deployed anywhere Next.js runs as a Node server (it uses dynamic, authenticated rendering throughout, so a static/edge-only host will not work for most pages).

1. Provision a PostgreSQL database. The spec's intended target is **Supabase** — create a project there and copy its connection string into `DATABASE_URL`. Any managed Postgres works the same way (Neon, RDS, a self-hosted instance, etc.).
2. Set environment variables on the host: `DATABASE_URL`, `SESSION_SECRET` (use a strong, unique value — not the dev default), optionally `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` for the first deploy only.
3. Run migrations against the production database before first boot:
   ```bash
   pnpm prisma migrate deploy
   pnpm db:seed   # first deploy only, to create the initial admin + default option lists
   ```
4. Build and start:
   ```bash
   pnpm build
   pnpm start
   ```
5. Put the app behind HTTPS (required for the session cookie's `Secure` flag and for the PWA/service worker to register). Any reverse proxy or platform-level TLS termination (Vercel, Fly.io, a VPS with Caddy/nginx, etc.) works.

There is no CI/CD pipeline configured in this repository yet — set one up in your hosting platform of choice (e.g. a GitHub Action that runs `pnpm build` and deploys on push to `main`).

## 3. Backup & recovery

All application data lives in the PostgreSQL database — there is no other datastore to back up (no file uploads yet; see Limitations).

- **Backup:** use your database provider's standard backup mechanism. Supabase, Neon, and RDS all offer automatic daily snapshots plus point-in-time recovery; enable this in the provider's dashboard. For a self-hosted Postgres, schedule `pg_dump`:
  ```bash
  pg_dump "$DATABASE_URL" -Fc -f "dobinstal-$(date +%F).dump"
  ```
- **Recovery:** restore the dump into a fresh database, then point `DATABASE_URL` at it:
  ```bash
  pg_restore -d "$DATABASE_URL" dobinstal-2026-01-01.dump
  ```
- **Schema migrations** are tracked in `prisma/migrations/` and committed to the repo, so the schema itself can always be rebuilt from scratch with `prisma migrate deploy` — only the data needs a separate backup strategy.
- The `CompanySettings` row and all `ConfigOption` rows (the configurable lists under Settings) are regular data rows — a database backup covers them; there is no separate export/import for configuration yet.

## 4. Testing

- **Type safety:** `npx tsc --noEmit -p .` — run this after any change; the project currently type-checks clean.
- **Linting:** `pnpm lint` (ESLint, flat config in `eslint.config.mjs`).
- **Manual/browser verification:** there is no automated test suite (unit or e2e) yet. During development, functionality was verified with ad-hoc Playwright scripts driving a real browser against the dev server (login → navigate every route → exercise a feature's full form-submit round trip → confirm zero console/page errors and the expected DB state). Adding a proper Playwright test suite under a `tests/` or `e2e/` directory, plus unit tests for the pure logic in `src/lib/pricing.ts`, `src/lib/validation.ts`, and the automation engine in `src/lib/automation.ts`, is recommended as a next step.
- **Database sanity check:** `pnpm db:studio` opens Prisma Studio, a GUI for inspecting/editing rows directly — useful for verifying seed data or debugging without writing SQL.

## 5. Feature list (what's implemented in this MVP)

- **Authentication** — email/password login, JWT session cookie, route protection via `proxy.ts` (redirects unauthenticated users to `/login` and logged-in users away from it)
- **Dashboard** — daily overview with open-task summary and quick actions (new task, new customer, quick note)
- **Customers / CRM**
  - Full customer list with search (name/phone/location/email) and status-filter chips
  - Customer detail page: editable profile, multiple additional phone numbers (add/remove), status with full automation, acquisition source, communication-history log, linked projects/tasks/notes tabs
  - Status-change automation: changing a customer's status can automatically create or resolve a follow-up task (configured per status in Settings)
- **Tasks**
  - Task list with priority, due date, subtasks, linking to a customer and/or project
  - Workflow automation engine: project/customer status changes create idempotent "automation tasks" (one live task per automation key — changing status again resolves the old one and creates the next, never duplicating)
- **Projects** (nested under a customer)
  - Work categories, status (separate from customer status, with its own automation), description
  - **Material lists**: multiple named lists per project, inline-editable line items (product picker, quantity, unit, selling price, discount %, VAT %), live net/gross totals
  - **Document export**: 4 PDF templates (customer quotation, supplier material request, internal installation checklist, internal financial report — each shows a different subset of data per the privacy rules in the spec) plus CSV and Excel (`.xlsx`) export of the same data
  - **Site visits** section (scheduling, type, price from the configurable `SITE_VISIT_TYPE` list)
  - **Financials**: payments against the computed project total, outstanding balance tracking
- **Products** — central product database with purchase/selling price history, category, unit; used by the material-list item picker
- **Notes** — quick typed notes with autosave, convertible to a task, assignable to a customer and/or project
- **Finances (global)** — cross-project totals: total value, paid, outstanding balance; recent payments feed
- **Settings** — fully extensible configuration for every list the app uses: customer statuses, project statuses, acquisition sources, work categories, task priorities, site-visit types (with price), payment methods, product categories, units, document categories. Every one of these is a `ConfigOption` row editable from the UI — nothing is hardcoded as an enum in the code.
- **Search** — global search page across customers/projects
- **PWA scaffolding** — web app manifest, custom icons generated from the Dobinstal logo, and a service worker (network-first navigation, cache-first static assets, offline fallback page) are in place, though full offline data sync is not yet implemented (see Limitations)

## 6. Known limitations / not yet implemented

These were explicitly scoped out of this MVP pass and are the natural next phase:

- **File/document uploads** — no attachment storage yet (contracts, photos, floor-plan files). The `Attachment` model exists in the schema but nothing writes to it yet.
- **Floor plan management** — no floor-plan viewer/annotation UI.
- **Handwritten / Apple-Pencil-style notes** — only typed notes exist; no drawing canvas.
- **Offline support** — the service worker caches static assets and shows an offline fallback page, but there is no IndexedDB-backed offline data store or conflict-resolution sync yet. The app requires a live connection to read/write data.
- **Push notifications** — not implemented.
- **Multi-language UI** — all UI copy is Hungarian-only right now. The spec calls for Hungarian-primary with Romanian/English support; no i18n framework is wired in yet.
- **Contracts / e-signature workflow** — not implemented.
- **Password reset / "forgot password"** — not implemented; an admin must reset a password directly in the database (see Installation) until this is built.
- **Automated test suite** — no unit or e2e tests are checked into the repo yet (see Testing above).
- **Supabase-specific features** (e.g. Supabase Auth, Storage, Realtime) are not used — the app talks to Postgres through Prisma only, so it will work unmodified against any Postgres provider, not just Supabase.
- **Drag-and-drop reordering** of Settings option lists — the `reorderConfigOptions` server action exists but no UI calls it yet; options are currently ordered by their stored `sortOrder` and edited one at a time.

## Project structure

```
prisma/                  schema.prisma, migrations, seed.ts
src/app/                 routes (App Router) — (app)/ is the authenticated shell, login/ is public
src/components/          UI, grouped by feature (customers, tasks, projects, products, notes, settings, ...)
src/lib/actions/         Server Actions (one file per feature domain)
src/lib/                 db client, session/auth, validation (Zod), config-options helper, automation engine,
                         pricing (pure, client-safe), PDF templates, dashboard/export queries
public/                  PWA manifest, service worker, offline page, brand icons
proxy.ts                 route-protection (Next 16's replacement for middleware.ts)
AGENTS.md                Next.js 16 upgrade/compatibility notes — read this before modifying framework-level code
```
