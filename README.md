# Keystone

Keystone is a property management web app for rental listings and day-to-day operations.

**Stack:** Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Motion, Lenis, Lucide, Drizzle ORM, and Supabase Postgres, Auth, and Storage.

## Local setup

Create a dedicated Supabase Free project for the demo. Copy `.env.example` to `.env` and fill in these values locally:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection URL for the app; use the transaction pooler for serverless hosting. |
| `DIRECT_URL` | Direct Postgres URL for Drizzle Kit, or the session pooler URL if you need IPv4. |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon or publishable key. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side service role key used to create the demo account and Storage bucket. |
| `DEMO_MANAGER_EMAIL` | A dedicated demo account email, never a real manager account. |
| `DEMO_MANAGER_PASSWORD` | A password for the shared demo account. |

```sh
pnpm install
pnpm db:push
pnpm db:seed
pnpm db:check-rls
pnpm dev
```

Run `db:seed` and its alias `db:reset` only against the dedicated demo database: both replace the application data and reset the demo account’s password. The RLS check verifies all nine application tables have RLS enabled and no policies in the connected database.

## Demo access

Open `/login` and choose **Try the demo**. The button signs you in as the seeded manager, Aarav Mehta. To end the session, use **Sign out** in the manager toolbar. `/design` is available without signing in.

For a deployed demo, set the GitHub repository variable `APP_URL` to the public app URL. The keep-alive workflow calls `/api/health`, which returns the property count on success or HTTP 503 when the database is unavailable.
