# FoundIt — Architecture

## 1. High-level architecture

Monolithic Next.js App Router application with Supabase as the backend (PostgreSQL, Auth, Storage, Realtime). Server-side authorization preferred; database RLS as the authority. Client is a thin presentation layer.

```
browser
  └─ Next.js App Router (React Server Components + Server Actions)
        ├─ UI layer (shadcn/ui, Tailwind)
        ├─ Service layer (Zod validation, business rules)
        └─ Supabase client (anon key, server-side service role where required)
              ├─ PostgreSQL (RLS policies)
              ├─ Auth (magic links, optional Google)
              ├─ Storage (signed URLs, RLS)
              └─ Realtime (notifications, match alerts)
```

## 2. Layering and boundaries

| Layer | Responsibility |
|---|---|
| App Router routes / pages | Routing, layout, data fetching, Server Actions entrypoints |
| UI components | Presentation only, no business logic |
| Services (`lib/services/*`) | Business rules, validation, authorization checks, Supabase calls |
| Zod schemas | Input validation at API boundaries |
| Supabase RLS | Final authorization enforcement |
| Database functions | Transactional state transitions (claim approval, recovery) |

Client components never call Supabase directly with service-role credentials. Service-role key used only in server actions / route handlers.

## 3. Data flow

- Browsing uses server-rendered, paginated Supabase reads with RLS.
- Reporting uploads images directly into private, owner-scoped Storage paths. A Server Action validates the files, then invokes a database transaction for the listing, private detail, image references, candidate matching, and alerts.
- Claim submission, approval, rejection, cancellation, and confirmation use authenticated database functions. Notification inserts commit with the related action.
- Recovery is recorded when an authorized reviewer confirms the return after approval.

## 4. Authorization model

- Public: read approved public listings only.
- Authenticated user: write own reports/claims, read own private data.
- Community moderator: moderate within own community.
- Platform administrator: cross-community moderation, user management.
- Authorization enforced in Server Actions (session check) AND Supabase RLS policies. UI hiding is never sufficient.

## 5. Storage

- Item images: Supabase Storage bucket `item-images`, public read for approved listing images, signed URLs for private/evidence images if ever needed.
- Image validation: size ≤ 5MB, types image/jpeg, image/png, image/webp. Metadata stripped on upload where supported.
- No private documents stored publicly.

## 6. Realtime

- The dashboard reads persisted in-app alerts. Realtime alert delivery is a future extension.
- Optional: live listing updates on browse page.

## 7. Deployment

- Vercel-compatible (Next.js App Router).
- Environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server only).
- Build: `pnpm build`. Dev: `pnpm dev`.

## 8. Technical risks

| Risk | Mitigation |
|---|---|
| Supabase dependency | Documented migration path abstracted behind service layer |
| RLS misconfiguration | Security review + test suite for role escalation |
| Image metadata leakage | Strip metadata; validate file types/sizes |
| False positive matches | Category constraints, configurable threshold, human review required |
| Claim fraud | Private evidence review by moderators, never auto-approve |

## 9. Directory structure (planned)

```
app/                # App Router routes
components/         # Shared UI components
lib/                # Supabase client, utils, services, validations
hooks/              # React hooks
supabase/           # Migrations, seed, types
tests/              # Vitest unit tests
e2e/                # Playwright tests
docs/               # Documentation