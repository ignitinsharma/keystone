# Keystone

Keystone is a rental listings site for visitors and a workspace for property managers to handle listings, leases, rent, maintenance and visit requests.

[Live demo](https://keystone-rust-five.vercel.app) · [Source](https://github.com/ignitinsharma/keystone)

Click 'Try the demo' on the login page. No sign-up needed.

## Table of contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [How it works](#how-it-works)
- [Routes](#routes)
- [Data model](#data-model)
- [Caching and performance](#caching-and-performance)
- [Security model](#security-model)
- [Design system](#design-system)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Testing](#testing)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Key decisions and trade-offs](#key-decisions-and-trade-offs)
- [Known limitations and next steps](#known-limitations-and-next-steps)
- [How it was built](#how-it-was-built)
- [Credits](#credits)

## Overview

Visitors can find a rental and request a visit without an account. Property managers sign in to work with their own properties and records. The demo opens a shared manager workspace with seeded data.

| Public site | Manager workspace |
| --- | --- |
| Browse featured rentals and listings by city. | See occupancy, rent collected this month, overdue rent, open maintenance and new inquiries. |
| Search listings and filter by city, type, bedrooms and rent range. Sort by newest or rent. | Create and edit listings and units. Upload, reorder and choose a cover photo. |
| Open a property gallery, review unit details and amenities, and follow an OpenStreetMap link. | Add tenants, create or renew leases, and record rent in a monthly ledger. |
| Request a visit with contact details, a message and an optional date. | Move maintenance cards through a board and track visit requests in the inbox. |

## Screenshots

| Public listings on desktop | Manager dashboard on mobile |
| --- | --- |
| ![Desktop listings filtered to Pune](docs/screenshots/desktop-listings-filtered.webp) | ![Mobile manager dashboard](docs/screenshots/mobile-dashboard.webp) |

| Screen | Desktop | Mobile |
| --- | --- | --- |
| Landing | [Hero mid-scroll](docs/screenshots/desktop-landing-hero.webp) | [Landing](docs/screenshots/mobile-landing.webp) |
| Listings | [Filtered listings](docs/screenshots/desktop-listings-filtered.webp) | [Listings](docs/screenshots/mobile-listings.webp) |
| Property | [Property detail](docs/screenshots/desktop-property-detail.webp) | [Property detail](docs/screenshots/mobile-property-detail.webp) |
| Workspace | [Dashboard](docs/screenshots/desktop-dashboard.webp) | [Dashboard](docs/screenshots/mobile-dashboard.webp) |
| Properties | [Properties table](docs/screenshots/desktop-properties-table.webp) | |
| Rent | [Rent ledger](docs/screenshots/desktop-rent-ledger.webp) | |
| Maintenance | [Maintenance board](docs/screenshots/desktop-maintenance-board.webp) | |
| Tenants | [Tenant roster](docs/screenshots/desktop-tenants.webp) | |

## How it works

### Visitor journey

The landing page links to featured homes and filtered listings. Listing filters are stored in the URL. Rent sorting and price filters use the lowest rent across a property's units.

```mermaid
flowchart LR
    A["Open the home page"] --> B["Browse featured homes"]
    A --> C["Search or choose a city"]
    C --> D["Filter and sort listings"]
    B --> E["Open a property"]
    D --> E
    E --> F["Review photos, units and location"]
    F --> G["Request a visit"]
```

### Inquiry flow

The visit form accepts requests for published listings. The sidebar badge counts inquiries currently marked **New** across the signed-in manager's properties. The dashboard shows up to five recent inquiries.

```mermaid
sequenceDiagram
    participant V as Visitor
    participant A as Server action
    participant D as Database
    participant M as Manager
    V->>A: Submit a visit request
    alt Honeypot is filled
        A-->>V: Return success without inserting a row
    else Honeypot is empty
        A->>A: Validate contact fields and optional date
        alt Validation fails
            A-->>V: Return field errors
        else Validation passes
            A->>D: Insert a new inquiry if the listing is published
            D-->>A: Return the insert result
            A-->>V: Confirm success or show an error
        end
    end
    M->>D: Open inbox and read new count via server queries
    D-->>M: Return owned inquiries and sidebar count
    M->>A: Change inquiry status
    A->>D: Update the inquiry under the owner scope
    A-->>M: Revalidate workspace and refresh the badge
```

### Property publishing

A listing requires a title, type, address, city, state and status. The form defaults to Apartment and Draft. Description, amenities and map coordinates are optional. Coordinates must be entered as a pair. If omitted, supported cities use a built-in city point. Other listings link to an address search.

A published listing can start with no units or photos. The public page can show **Price on request** and **Photos coming soon**. Editing the title can change the public slug.

```mermaid
flowchart TD
    A["Save property details"] --> B["Create or update the listing and slug"]
    B --> C{"Listing status"}
    C -->|Draft| D["Visible in the workspace"]
    C -->|Published| E["Eligible for public listings"]
    B --> F["Add or edit units"]
    F --> G["Recalculate occupancy for published listings"]
    B --> H["Upload a photo"]
    H --> I["Validate format and size"]
    I --> J["Store the file and save gallery order"]
    D --> K["Invalidate the properties cache tag"]
    E --> K
    G --> K
    J --> K
```

### Tenants, leases and rent

Creating a lease requires a vacant unit and a tenant in the manager's directory. It marks the unit occupied and creates pending rent installments in the same transaction. A tenant with lease history is archived when removed, once none of that tenant's leases are current.

Each initial installment falls on the lease start day or the final day of a shorter month. Creation includes the start month and up to 12 subsequent months, with a maximum of 13 installments and no due date after the lease end. Renewing a current lease adds missing installments after its old end date through its new end date. Renewal uses the original day of the month and has no equivalent month cap.

```mermaid
flowchart TD
    A["Add tenant"] --> B["Select a vacant unit and create a lease"]
    B --> C["Mark the unit occupied and schedule rent"]
    C --> D["Open the monthly rent ledger"]
    D --> E["Mark paid or unpaid immediately in the UI"]
    E --> F{"Server update saved"}
    F -->|Yes| G["Keep the change"]
    F -->|No| H["Restore the prior state and show an error"]
    C --> I["Renew a current lease"]
    I --> J["Extend the term and add missing installments"]
    C --> K["End the lease"]
    K --> L["Remove future unpaid installments"]
    L --> M["Vacate the unit if no current lease remains"]
```

**End lease** keeps paid installments and unpaid installments already due. Managers can undo a payment mark or mark a payment unpaid from its row menu. A future paid installment on an ended lease cannot be marked unpaid.

### Derived statuses

Lease and rent labels use today's date in `Asia/Kolkata`. The rules below run in order for each record. [Status helpers](src/lib/status.ts)

| Record | Condition | Status shown |
| --- | --- | --- |
| Rent payment | Stored status is `paid`. | Paid |
| Rent payment | Otherwise, the due date is before today. | Overdue |
| Rent payment | Otherwise, the due date is today or later. | Pending |
| Lease | Stored status is `ended` or the end date is before today. | Ended |
| Lease | Otherwise, the end date is at most 30 days away, including today. | Expiring |
| Lease | Otherwise, the end date is more than 30 days away. | Active |

### Maintenance flow

A request starts in **Open**. Managers can drag the card with a pointer, touch or keyboard, or choose a destination in **Move to**. The board moves the card immediately and restores its previous state on a failed save. Moving into **Done** records a completion time. Moving out clears it.

```mermaid
stateDiagram-v2
    state "In progress" as InProgress
    [*] --> Open
    Open --> InProgress
    Open --> Done
    InProgress --> Done
    InProgress --> Open
    Done --> Open
    Done --> InProgress
```

### Authentication and authorization

**Try the demo** calls a Server Action that signs in with the configured shared Supabase Auth account. The Auth SSR client writes session cookies and redirects to `/app`. Proxy checks the session and redirects anonymous workspace requests to `/login`. Manager queries and mutations call `requireManager()`, which checks the application's manager role. Queries and writes scope records to the signed-in owner, directly or through a property relationship.

```mermaid
flowchart LR
    A["Try the demo"] --> B["Server Action signs in with Supabase Auth"]
    B --> C["Write session cookies"]
    C --> D["Proxy checks the session"]
    D --> E["Manager guard checks the profile role"]
    E --> F["Run owner-scoped queries and mutations"]
    D -->|No valid session| G["Redirect to login"]
```

### System architecture

Next.js serves the public site and workspace. Server Components render data, Server Actions handle mutations, and a route handler checks the database. Server-side Drizzle queries run against Supabase Postgres. Listing uploads use Supabase Storage.

```mermaid
flowchart LR
    B["Browser"] --> N["Next.js app"]
    V["Vercel hosting target"] --> N
    N --> R["Server Components"]
    N --> A["Server Actions"]
    N --> H["Health route handler"]
    R --> D["Drizzle"]
    A --> D
    H --> D
    D --> P["Supabase Postgres"]
    A --> S["Supabase Storage"]
    A --> U["Supabase Auth"]
    G["GitHub Actions keep-alive"] --> H
```

## Routes

<details>
<summary>Public routes and metadata</summary>

| Path | Purpose | Data or rendering |
| --- | --- | --- |
| `/` | Home, featured homes, city links and inventory counts. | Cached public queries. |
| `/properties` | Search, filters, sorting and pagination. | Request URL selects cached query results. |
| `/properties/[slug]` | Property detail, gallery and inquiry form. | Cached detail data. Proxy checks the slug on document requests so missing or draft listings can return HTTP 404. |
| `/login` | Manager sign-in and demo access. | Session check at request time. |
| `/design` | Shared component and token reference. | Static. |
| `/request-a-visit` | Legacy URL redirects to `/properties`. | Temporary redirect in Next.js config. |
| `/api/health` | Database check and total property count, including drafts. | Request-time, `no-store`. HTTP 503 if the query fails. |
| `/sitemap.xml` | Home, listings and published property URLs. | Uses cached slug data. |
| `/robots.txt` | Crawler rules and sitemap URL. | Metadata route. |
| `/opengraph-image`, `/twitter-image`, `/icon.svg` | Social preview and site icon. | File-based metadata. |

</details>

<details>
<summary>Manager routes</summary>

| Path | Purpose | Data or rendering |
| --- | --- | --- |
| `/app` | KPI cards, six months of rent collected, overdue items and recent inquiries. | Request-time data in Suspense boundaries. |
| `/app/properties` | Search, filter and manage listings. | Request-time and paginated. |
| `/app/properties/new` | Create a listing. | Form inside the request-time manager guard. |
| `/app/properties/[id]` | Edit a property, its units and its gallery. | Request-time lookup scoped to the owner. |
| `/app/tenants` | Tenant directory and lease tab, including lease payment details. | Request-time. |
| `/app/rent` | Rent ledger by due month, with status filters and payment actions. | Request-time. |
| `/app/maintenance` | Maintenance board and request editor. | Request-time. |
| `/app/inquiries` | Inbox, status filters and inquiry details. | Request-time. |
| `/app/[...missing]` | Workspace not-found fallback. | Uses the protected workspace shell. |

</details>

<details>
<summary>Server Actions by area</summary>

| Area | Actions |
| --- | --- |
| Authentication | `signIn`, `demoLogin`, `signOut` |
| Visit requests | `createInquiry`, `updateInquiryStatus` |
| Properties | `createProperty`, `updateProperty`, `deleteProperty` |
| Units | `saveUnit`, `deleteUnit` |
| Photos | `uploadPropertyImage`, `changePropertyImage` |
| Tenants | `saveTenant`, `deleteTenant` |
| Leases | `createLease`, `renewLease`, `endLease` |
| Rent | `setRentPaid` |
| Maintenance | `createRequest`, `updateRequest`, `moveRequest`, `deleteRequest` |

</details>

## Data model

A property belongs to a manager profile. The demo profile uses the UUID of its Supabase Auth account. Tenants have a nullable owner foreign key for legacy data. New tenant records receive the signed-in manager's ID. [Drizzle schema](src/lib/db/schema.ts)

```mermaid
erDiagram
    profiles ||--o{ properties : owns
    profiles |o--o{ tenants : owns
    properties ||--o{ property_images : has
    properties ||--o{ units : contains
    properties ||--o{ inquiries : receives
    units ||--o{ leases : has
    tenants ||--o{ leases : signs
    leases ||--o{ rent_payments : schedules
    units ||--o{ maintenance_requests : has
```

| Table | Stores |
| --- | --- |
| `profiles` | User roles and manager identity linked to Supabase Auth. |
| `properties` | Manager-owned listings, publication status and location. |
| `property_images` | Ordered listing photos and cover selection. |
| `units` | Rental units, floor areas, monthly rent and occupancy. |
| `tenants` | Manager-owned tenant records and contact details. |
| `leases` | Tenancy agreements, dates, monthly rent and deposit. |
| `rent_payments` | Lease installments, due dates and payment status. |
| `maintenance_requests` | Unit repair requests, priority and board status. |
| `inquiries` | Public visit requests and manager follow-up status. |

<details>
<summary>Postgres enums</summary>

| Enum | Stored values |
| --- | --- |
| `profile_role` | `manager`, `tenant` |
| `property_type` | `apartment`, `villa`, `studio`, `house`, `pg` |
| `property_status` | `available`, `partially_occupied`, `fully_occupied`, `draft` |
| `unit_status` | `vacant`, `occupied`, `maintenance` |
| `lease_status` | `active`, `expiring`, `ended` |
| `rent_status` | `paid`, `pending`, `overdue` |
| `maintenance_priority` | `low`, `medium`, `high`, `urgent` |
| `maintenance_status` | `open`, `in_progress`, `done` |
| `inquiry_status` | `new`, `contacted`, `closed` |

</details>

The seed creates or updates one demo manager and populates 12 properties (11 published, one draft) across seven cities, 36 units, 24 tenants, 23 leases, 147 rent payment rows, 13 maintenance requests and nine inquiries. It checks 38 candidate photo URLs and requires at least three verified photos per listing. A successful seed can therefore store 36 to 38 photo rows. [Seed script](scripts/seed.ts), [photo fixtures](scripts/fixtures/photos.ts)

## Caching and performance

- Public listing queries use `'use cache'` with a 300-second stale window, 300-second revalidation and 3,600-second expiry. The sitemap slug query uses the `minutes` profile.
- All public property queries use the `properties` tag. A detail query also gets `property:<slug>`, with the slug portion capped at 180 characters. Listing, unit and photo writes and lease creation or ending call `updateTag("properties")` and revalidate the `/app` layout. Renewal revalidates the workspace.
- Workspace data, auth cookies, dashboard counts and date calculations are read at request time. The health handler queries Postgres on each call.
- Property images use `next/image`. The config allows Unsplash photos and public objects at the configured Supabase Storage origin. Detail pages use an ordered gallery with a placeholder when photos are missing.
- The dashboard defers the client-side Recharts import until idle, with a timeout fallback. The maintenance route dynamically imports its dnd-kit board. The public layout imports Lenis after the initial render and respects reduced motion.

[Public query cache](src/lib/db/queries/properties.ts), [invalidation helpers](src/lib/actions/manager-action.ts), [Next.js config](next.config.ts)

### Production mobile Lighthouse

Single-run Lighthouse 13.6.0 results from the public Vercel deployment on November 29, 2026. LCP is Largest Contentful Paint.

| Page | Performance | Accessibility | Best Practices | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| Landing | 68 | 100 | 100 | 100 | 6.21 s |
| Listings | 94 | 100 | 100 | 100 | 3.12 s |
| Aravalli Terrace | 89 | 100 | 100 | 100 | 3.12 s |

## Security model

- The proxy checks Supabase Auth claims. `requireManager()` verifies the account has a manager profile. Each manager data path applies owner scoping because server-side Drizzle access bypasses RLS.
- The schema enables RLS on all nine tables and defines zero policies. The intended database configuration denies direct access through ordinary client roles. `pnpm db:check-rls` verifies the table settings on the connected database.
- Server mutations validate input with Zod. The public inquiry action checks publication and inserts in one SQL statement. A filled honeypot returns success without a write.
- The Supabase service role stays server-side for administrative operations such as seeding the demo user and writing to Storage. Uploaded photos are publicly readable from the `property-images` bucket.
- Responses set `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` and a permissions policy that disables camera, microphone and geolocation.
- `/app` and `/login` use `noindex, nofollow` and `private, no-store`. Access control comes from the session, role and owner checks.

<details>
<summary>Input and list limits</summary>

| Area | Enforced limit |
| --- | --- |
| Photos | One JPEG, PNG or WebP per action, with a nonempty file and a matching file signature. At most 4 MiB per file and eight photos per property. Server Action body limit is 4,400,000 bytes. |
| Search | Trimmed and collapsed whitespace, capped at 80 characters. Text entry is debounced by 300 ms. |
| Public listings | Nine results per page. Bedrooms range from 0 to 30. Each rent bound accepts whole rupees from 0 to 100,000,000. |
| Manager listings | Ten results per page. Both listings pages accept page numbers from 1 to 100,000 and clamp to the last available page. |
| Property fields | Title up to 120 characters, address 250, city and state 80 each, description 5,000. Up to 30 amenities of 60 characters each. Latitude and longitude bounds are ±90 and ±180 degrees. |
| Unit fields | Label up to 60 characters. Bedrooms and bathrooms 0 to 30; area 1 to 1,000,000 square feet; rent 0 to 100,000,000 rupees. |
| Tenant and inquiry contact | Name 2–80 characters, email up to 254, phone 10 digits with optional `+91`. |
| Visit inquiry | Message 10–500 characters. Optional date must be today or later in India time. There is no application-level submission rate limiter. |
| Sign-in | Email up to 254 characters; password 1–256 characters. The seed accepts demo passwords of 6–72 characters. |
| Lease | Dates from 1900 through 9998 with end after start. Positive whole-rupee rent, nonnegative deposit, each at most 2,147,483,647. |
| Inbox | Up to 100 newest matching rows. |
| Maintenance | Title 2–120 characters, description 1–3,000. Done shows the latest 20 matching cards by default, with **Show all** available. |

</details>

## Design system

A written design file gives each screen the same rules for warm neutral surfaces, restrained coral, Fraunces public headings and Inter UI text. Shared controls use consistent sizes and keyboard focus treatments. Statuses include text labels. Public and manager screens have layouts for small displays, and motion respects reduced-motion preferences.

The UI-edit gate requires reading the design file first and recording a new token or pattern there before using it. This keeps visual decisions available across implementation phases. [Design system](DESIGN.md), [agent instructions](AGENTS.md)

## Tech stack

| Area | Choice | Why it is used here |
| --- | --- | --- |
| Application | Next.js 16 App Router with Cache Components, React 19, TypeScript | Server rendering, cached public queries, Server Actions and typed components. |
| UI | Tailwind CSS 4, shadcn/ui, Base UI, Lucide, Sonner | Semantic styles, shared controls, icons and feedback. |
| Motion | Motion, Lenis | Landing effects and smooth scrolling on the public site. |
| Data | Supabase Postgres, Drizzle ORM, Postgres.js | Schema, scoped queries and transactions. |
| Session and files | Supabase Auth, SSR helpers and Storage | Cookie-backed login and property photo uploads. |
| Validation | Zod | Form and filter parsing. |
| Manager interactions | Recharts, dnd-kit | Revenue chart and draggable maintenance cards. |
| Verification | ESLint, Node test runner, Playwright | Linting, unit tests and browser checks. |
| Hosting | Vercel Hobby, Supabase Free | Production hosting, database, authentication and image storage on free tiers. |

## Getting started

Use Node.js 24, the pinned pnpm version in [package.json](package.json), and a dedicated Supabase project.

```sh
git clone https://github.com/ignitinsharma/keystone.git
cd keystone
pnpm install
cp .env.example .env
```

Configure `.env` using [the template](.env.example). Keep the app and script settings pointed at the same demo project.

| Name | Purpose | Visibility |
| --- | --- | --- |
| `DATABASE_URL` | Runtime Postgres connection. A transaction pooler is suitable for serverless hosting. Also used by seed and RLS check. | Secret |
| `DIRECT_URL` | Schema push and database-backed tests. Use a direct connection or session pooler. | Secret |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin for metadata and sitemap. Defaults to the local origin. | Public |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Auth endpoint and public image origin. | Public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase public client key for Auth. | Public |
| `SUPABASE_SERVICE_ROLE_KEY` | Seed administration and server-side Storage writes. | Secret |
| `DEMO_MANAGER_EMAIL` | Shared demo Auth identity configured on the server. | Private |
| `DEMO_MANAGER_PASSWORD` | Password used by the server-side demo sign-in. | Secret |

```sh
pnpm db:push
pnpm db:seed
pnpm db:check-rls
pnpm dev
```

Open the local app at `http://localhost:3000`. **Run `db:seed` and `db:reset` only on the dedicated demo database.** Both replace data in eight application tables and create or update the demo manager's account, password and profile. The seed also ensures the public image bucket exists.

<details>
<summary>Package scripts</summary>

| Script | What it does |
| --- | --- |
| `pnpm dev` | Starts the Next.js development server. |
| `pnpm build` | Creates the production build. |
| `pnpm start` | Serves the production build. |
| `pnpm lint` | Runs ESLint. |
| `pnpm db:push` | Checks `DIRECT_URL` and pushes the Drizzle schema. |
| `pnpm db:seed` | Replaces demo data and prepares demo auth and Storage. |
| `pnpm db:reset` | Runs `db:seed`. |
| `pnpm db:check-rls` | Checks for RLS enabled with zero policies on all nine tables. |
| `pnpm test:unit` | Runs the Node test runner through tsx. |
| `pnpm test:e2e` | Runs the Playwright suite against a running app. |

</details>

## Testing

`pnpm test:unit` covers optional property fields, paired and bounded coordinates, search normalization, multi-word matching and escaped SQL wildcard patterns.

To run the browser suite, start the seeded app and install Playwright Chromium. The config defaults to the local app. Set `BASE_URL` to target another running instance. Database-backed tests use `DIRECT_URL` and expect the database to match the app under test. Some tests write and clean up prefixed test records, so point them at a dedicated test or demo database.

```sh
pnpm exec playwright install chromium
pnpm test:e2e
```

Playwright covers public search and city counts, gallery and mobile sheets, 404s, login and sign-out, dashboard totals, manager filters, property creation, inquiry delivery, rent persistence and maintenance moves. It also captures desktop and mobile views during the suite. [Unit tests](tests), [browser tests](e2e), [Playwright config](playwright.config.ts)

## Deployment

For a Vercel Hobby deployment, configure `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DEMO_MANAGER_EMAIL` and `DEMO_MANAGER_PASSWORD`. Keep `DIRECT_URL` wherever schema setup runs. Push and seed the demo database before building because public routes and static parameters read listing data.

Set the GitHub repository variable `APP_URL` to the deployment origin. The keep-alive workflow calls `/api/health` on `17 8 */3 * *` and can also run manually. It skips the request when `APP_URL` is unset. The health route queries Postgres, creating database activity for a Free project that might otherwise pause after a week of low activity. [Workflow](.github/workflows/keep-alive.yml), [Supabase project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)

## Project structure

```text
src/
  app/             Public and manager routes, metadata and health handler
  components/      Public screens, workspace tools and shared controls
  lib/
    actions/       Server Actions
    auth/          Session and manager checks
    db/            Drizzle schema, queries and write helpers
    validation/    Zod schemas
  proxy.ts         Cookie-backed session redirects and property slug checks
scripts/           Schema, seed, RLS checks and test database helpers
migrations/        SQL upgrades for existing databases
tests/             Node unit tests
e2e/               Playwright browser tests
.github/workflows/ Scheduled health check
docs/screenshots/  Desktop and mobile production screenshots
```

## Key decisions and trade-offs

| Decision | Reason | Trade-off |
| --- | --- | --- |
| Start listings as drafts by default. | Managers can work on the listing, photos and units before publishing. | Published listings can be incomplete, so public details need price and photo fallbacks. |
| Cache public queries under a shared tag. | One tag refreshes home, listings and detail data after inventory changes. | A small inventory edit invalidates other cached property data. |
| Derive overdue and expiring labels at read time. | Labels follow the calendar without scheduled status updates. | Lease expiry and unit occupancy can diverge until a manager acts. |
| Apply optimistic rent and maintenance changes. | The ledger and board reflect the user's action while the server works. | A rejected write needs a rollback and visible feedback. |
| Share URL-driven search and filters. | Visitors and managers can bookmark a view and navigate with browser history. | The app validates query parameters and debounces text input. |
| Add a honeypot to visit requests. | It filters simple bots without making visitors solve a challenge. | It catches submissions that fill the hidden field. |
| Use a shared demo account. | Reviewers can explore write flows with one click. | Visitors who use demo login can affect the same records. |

## Known limitations and next steps

- A lease expiring on the calendar does not automatically vacate its unit. **End lease** handles vacancy and future unpaid installments. The unit editor also allows direct changes to unit status.
- A new lease schedules the start month plus up to 12 subsequent months. Renewing a current lease can extend the schedule beyond the initial cap.
- The inbox displays the 100 newest matches for the current filters. It has no pagination.
- The one-day scope excluded a payment gateway, tenant self-service, dark mode and automated email notifications. Rent records and inquiry follow-up are managed manually.
- Demo users share seeded records and edits. A cold start can add latency to the first request after an idle period.

Possible next steps are to paginate the inbox, clarify how long leases extend their payment schedules, isolate demo writes per reviewer, and send an email when a new inquiry arrives.

## How it was built

I built Keystone in phases with OpenCode and GPT models. The assignment allowed AI tools. I used [DESIGN.md](DESIGN.md) for UI decisions and [AGENTS.md](AGENTS.md) for implementation rules. I checked the flows against a hosted database and a real browser as the project progressed.

## Credits

Seed property photography comes from Unsplash. The UI uses shadcn/ui, Base UI, Lucide and Sonner. Motion and Lenis support the landing interactions. Recharts renders the revenue chart and dnd-kit handles the maintenance board.
