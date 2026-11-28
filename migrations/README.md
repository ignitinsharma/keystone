# Phase 4B database upgrades

Before deploying against an existing database, run `phase-4b-tenants.sql`, then `phase-4b-maintenance.sql`, as the database migration role. They are safe to rerun and do not remove records. For a fresh database, `pnpm db:push` creates the current schema directly.

The tenant migration assigns an owner only when all existing leases identify the same property owner. Review and assign any unowned tenants explicitly before they appear in the tenant directory. Split shared legacy tenants by property owner and relink their leases before assigning owners. The demo seed assigns its tenants directly. Older completed maintenance requests use their creation date for ordering until they are reopened and completed again.
