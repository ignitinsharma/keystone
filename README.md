# Keystone

Keystone pairs a public rental listings site with a workspace for managing properties, leases, rent, and maintenance.

Click **Try the demo** on the login page; no sign-up or credentials needed.

## Screenshots

Live screenshots are pending verification of the production URL.

## What it does

- **Public site:** Animated landing page, listings with URL-driven filters, property details, and visit requests.
- **Manager workspace:** Dashboard KPIs and a revenue chart, property and unit management with image upload, tenants and leases, a rent ledger with optimistic mark-as-paid, a maintenance kanban board, and an inquiry inbox.

A visit request submitted on a property page appears in the inbox of the manager who owns that property.

## Tech stack

Next.js 16 App Router with Cache Components, TypeScript, Tailwind CSS, shadcn/ui, Motion, Lenis, Supabase Postgres, Auth and Storage, Drizzle, Recharts, and Vercel. The demo runs on free tiers.

## Decisions and trade-offs

- [`DESIGN.md`](DESIGN.md) and the [`AGENTS.md`](AGENTS.md) gate keep styles and interaction patterns consistent.
- All nine tables have RLS enabled with no policies, so client database access is denied by default. Server-side manager reads and writes use `requireManager()` and are scoped to the signed-in owner.
- Cache Components reuse public listing data; session and other request-time reads run only where needed.
- Overdue payments and expiring leases derive their status from dates so those labels stay current without scheduled writes.
- Optimistic rent updates give immediate feedback and roll back if the server rejects the change.
- A honeypot catches basic form spam without asking visitors to solve a CAPTCHA.
- A scheduled GitHub Actions keep-alive calls `/api/health` to reduce the risk of a Supabase free-tier pause. Set the repository variable `APP_URL` to the deployed origin to enable it.
- Realistic seed data and one-click demo login make it possible to try the workspace without setting up an account.

## Performance and accessibility

Phase 5 local Lighthouse results: `/`, `/properties`, and a property detail page each scored **100 Accessibility** and **100 Best Practices**. Live mobile performance has not been measured because the production URL has not been verified.

## Data model

| Table | Purpose |
| --- | --- |
| `profiles` | Supabase Auth identities with names and app roles. |
| `properties` | Owned rental listings, addresses, amenities, and publication state. |
| `property_images` | Ordered gallery images for each property. |
| `units` | Rentable spaces with layout, rent, and occupancy status. |
| `tenants` | Manager-scoped tenant contact records and archive dates. |
| `leases` | Tenant-to-unit agreements with dates, rent, and deposit. |
| `rent_payments` | Scheduled lease installments and payment records. |
| `maintenance_requests` | Unit tasks with priority, workflow status, and completion time. |
| `inquiries` | Property visit requests with contact details and follow-up status. |

## Local setup

Prerequisites: Node.js 24, pnpm 11, and a dedicated Supabase Free project.

```sh
git clone https://github.com/ignitinsharma/keystone.git
cd keystone
pnpm install
cp .env.example .env
```

Fill in `.env` using [`.env.example`](.env.example): `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DEMO_MANAGER_EMAIL`, and `DEMO_MANAGER_PASSWORD`.

```sh
pnpm db:push
pnpm db:seed
pnpm dev
```

Open `http://localhost:3000`. Other scripts: `pnpm lint` checks ESLint, `pnpm build` builds for production, `pnpm start` serves the production build, and `pnpm db:check-rls` verifies the nine tables' RLS configuration. `pnpm db:reset` is an alias for `pnpm db:seed`; run either only against the demo database because it replaces application data and resets the demo account password.

## Project structure

```text
src/
  app/          Public and manager routes, route handlers
  components/   Public and manager views, shared UI
  lib/          Database schema and queries, auth, shared logic
migrations/     Database migrations
scripts/        Database setup, demo seed, and RLS checks
public/         Static assets
.github/        Keep-alive workflow
```

## Known limitations

- A unit becomes vacant only through the explicit **End lease** action.
- Rent installments are scheduled up to 12 months ahead.
- The inquiry inbox shows the latest 100 requests.
- A payment gateway, tenant portal, and dark mode were out of scope for the one-day build.
- The first request after a long idle period may be slower on free tiers.

## How it was built

Built in one day with OpenCode and GPT models, guided by a written `DESIGN.md` and `AGENTS.md`, with phase-by-phase prompts and verification against the hosted database.

## Credits

Photos by photographers on [Unsplash](https://unsplash.com/). UI and motion libraries: [shadcn/ui](https://ui.shadcn.com/), [Lucide](https://lucide.dev/), [Motion](https://motion.dev/), and [Lenis](https://lenis.dev/).
