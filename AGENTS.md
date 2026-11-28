Before writing or editing any UI code, read DESIGN.md. If a token, pattern or component you need is not in DESIGN.md, add it to DESIGN.md first, in the same commit. Never hardcode hex colors or arbitrary px values in components; use the semantic tokens. Your final report must list which DESIGN.md rules you applied.

# Keystone

- Use pnpm, Next.js App Router, strict TypeScript, Tailwind, shadcn/ui, Motion, Lenis, Supabase, and Drizzle; add Recharts only when the phase calls for it.
- Default to Server Components. Add `"use client"` only for interaction, hooks, or browser APIs. Validate Server Action mutations with Zod. Render photos with `next/image`.
- Cache Components is enabled. Request-time values (dates, cookies, user data, live counts) must be read after `await connection()` or in a Suspense-wrapped dynamic component.
  Cache public data with `'use cache'` plus `cacheLife`; route segment config like `revalidate` is not used.
- Avoid `any`; narrow `unknown`. Keep files small and focused. Every data list needs an actionable empty state, a loading skeleton, and an error state.
- Manager queries and mutations must call `requireManager()` first, validate inputs with Zod, and scope reads and writes to the signed-in owner's properties because Drizzle bypasses RLS.
- Run `pnpm lint` and `pnpm build` before every commit. Use Conventional Commits. Never commit secrets or add paid services or APIs.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
