# FoundIt

> **Project Status: Not Completed (Work in Progress)** — Core UI and Cloudflare Workers (`vinext`) configuration are in place, while full Supabase migration setup, production authentication, and end-to-end verification remain to be completed.

Lost something? Let's find it.

FoundIt is a community-powered lost-and-found platform that connects people who lose belongings with people who find them. Initially targeted at colleges and campuses, architected to support additional communities without major rewrites.

## Planned / Future Changes

- **Authentication & Sign-in**: Replace the basic magic-link sign-in with full Email/Password sign-in & sign-up, password reset, OAuth providers, and live signed-in/sign-out state in the navbar.
- **Supabase Database Setup**: Apply all migrations (`001`–`004`) to the production Supabase project, configure custom SMTP / Auth URL allowlists, and verify RLS policies and storage uploads.
- **Cloudflare Workers Production Deployment**: Configure production environment variables/secrets (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) on Cloudflare Workers and validate all routes end-to-end.
- **QA & Testing**: Run full E2E (`test:e2e`) and accessibility (`test:a11y`) suites against a live Supabase instance.

## Tech stack

- Next.js App Router, TypeScript strict mode
- Tailwind CSS, shadcn/ui
- Supabase PostgreSQL, Auth, Storage, Realtime
- Zod, Lucide React, Vitest, Playwright
- Vercel-compatible deployment

## Getting started

Use Node.js 20.19 or newer. Install the Supabase CLI and a compatible Docker runtime for local services. Apply the migrations to a disposable Supabase instance before running the complete workflow.

```bash
npm ci
supabase start
supabase migration up --local
cp .env.example .env.local
npm run dev
```

Populate the environment file with the Supabase URL and public key, the site URL, and the service-role key for trusted maintenance and integration tests. Open http://localhost:3000 and use the local mail inbox shown by Supabase. A main campus is created automatically. The optional SQL seed adds a demo community and a matching pair of listings to a disposable database. Apply it with psql only on local data.

## Verification and deployment

```bash
npm run lint
npm run typecheck
npm run test:unit
npx playwright install chromium
npm run test:e2e
npm run test:a11y
npm run build
```

Use TESTING.md for PostgreSQL and authenticated browser tests. Use AUDIT.md for release gates and known limits.

For staging, apply migrations 001–004 in order to a fresh project or apply pending migrations to a backed-up project. Review existing privileged roles and memberships first. Configure confirmed email and a site-specific /auth/callback allowlist in Supabase, and set environment variables in the host before building. Keep the service-role key in server-only secrets. Bootstrap the first administrator through trusted database tooling and assign community moderation through membership records. Verify the complete recovery and upload flows on staging before any production deployment.

## Documentation

| Document | Purpose |
|---|---|
| `AGENTS.md` | Persistent development instructions |
| `docs/PRD.md` | Product requirements and acceptance criteria |
| `docs/DESIGN.md` | Design system, tokens, accessibility |
| `docs/ARCHITECTURE.md` | System architecture |
| `docs/DATABASE.md` | Schema, migrations, RLS policies |
| `docs/API.md` | API route contracts |
| `docs/SECURITY.md` | Security model and limitations |
| `docs/MATCHING.md` | Matching engine specification |
| `docs/AUDIT.md` | Release audit, verification boundaries, and outstanding gates |
| `docs/TESTING.md` | Test strategy |
| `docs/TASKS.md` | Phase task list |
| `docs/DECISIONS.md` | Decisions and tradeoffs |
| `docs/MEMORY.md` | Session memory |

## Phases

- Phase 0 — Planning (docs)
- Phase 1 — Frontend
- Phase 2 — Backend (Supabase)
- Phase 3 — Matching and notifications
- Phase 4 — Integration
- Phase 5 — Moderation and QA
- Phase 6 — Release preparation

## License

MIT