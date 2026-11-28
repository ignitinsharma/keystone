<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Keystone

- **UI:** Always read [DESIGN.md](DESIGN.md) before touching UI. Render every photo with `next/image`.
- **Stack:** Use pnpm, Next.js App Router, strict TypeScript, Tailwind, shadcn/ui, Motion, and Lenis. Supabase, Drizzle, and Recharts are planned for later phases; add them only when the phase calls for them.
- **Boundaries:** Use Server Components by default. Add `"use client"` only where interaction, hooks, or browser APIs require it. Put mutations in Server Actions and validate input with Zod.
- **Code:** Avoid `any`; use explicit types or narrow `unknown`. Keep files small and focused. Every data list needs an actionable empty state, a loading skeleton, and an error state.
- **Commits:** Run `pnpm lint` and `pnpm build` before every commit. Use Conventional Commits and never commit secrets.
- **Cost:** Keep the app runnable on free tiers. Do not add paid services or paid APIs.
