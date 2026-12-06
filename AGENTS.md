# FoundIt — Development Instructions

FoundIt is a community-powered lost-and-found platform (Next.js App Router, TypeScript, Tailwind, shadcn/ui, Supabase).

## Stack

- Next.js App Router (App Router), TypeScript strict mode
- Tailwind CSS, shadcn/ui (customized design tokens)
- Supabase PostgreSQL, Auth, Storage, Realtime
- Zod (validation), Lucide React (icons), Vitest (unit), Playwright (E2E)
- Vercel-compatible deployment

## Key files

- `docs/PRD.md` — product requirements and acceptance criteria
- `docs/DESIGN.md` — design system (tokens, typography, a11y)
- `docs/ARCHITECTURE.md` — architecture, layering, boundaries
- `docs/DATABASE.md` — schema, migrations, RLS
- `docs/API.md` — route contracts
- `docs/SECURITY.md` — security model, limitations
- `docs/MATCHING.md` — matching engine specification
- `docs/TESTING.md` — test strategy and commands
- `docs/TASKS.md` — phase task list (maintain after each phase)
- `docs/DECISIONS.md` — architectural decisions and tradeoffs
- `docs/MEMORY.md` — session memory, last completed work, next steps

## Working rules

1. Read `AGENTS.md` and the relevant doc before changing code.
2. Read relevant documentation before implementing features.
3. Preserve existing user changes; do not overwrite them.
4. Prefer simplicity, server-side authorization, reusable components.
5. Do not add comments to code unless asked.
6. Verify official APIs rather than inventing them.
7. Avoid unnecessary dependencies, microservices, background workers, state libraries, paid APIs.
8. Do not commit secrets; never store credentials in docs or code.
9. Do not silently change scope; ask before destructive ops, paid services, or public production deployment.
10. Do not claim tests passed unless executed successfully.
11. Update `docs/TASKS.md` and `docs/MEMORY.md` after every phase.
12. Record significant decisions and tradeoffs in `docs/DECISIONS.md`.

## Commands

- `pnpm dev` — dev server
- `pnpm build` — production build
- `pnpm lint` — lint (eslint)
- `pnpm typecheck` — tsc noEmit
- `pnpm test:unit` — vitest
- `pnpm test:e2e` — playwright
- `pnpm test:a11y` — axe/playwright accessibility checks

## Environment

Required variables (never commit real values):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server only)

See `.env.example` (create from docs examples; do not commit secrets).

## Phases

- Phase 0 (completed): planning — docs complete, implementation plan presented.
- Phase 1 (completed): frontend scaffolding, components, pages.
- Phase 2: Supabase config, migrations, auth, RLS, services.
- Phase 3: matching engine and notifications.
- Phase 4: integration, remove mocks.
- Phase 5: moderation + QA.
- Phase 6: release prep.

See `docs/TASKS.md` for per-phase tasks.