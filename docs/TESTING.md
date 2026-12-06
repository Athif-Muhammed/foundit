# FoundIt — Testing Strategy

## 1. Test tools

- Unit: Vitest
- E2E: Playwright
- Accessibility: axe + Playwright

## 2. Unit test areas

- Matching engine scoring (all weights, thresholds, edge cases, incomplete reports, duplicates).
- Zod validation schemas.
- State transition logic (item status, claim status).
- Utility functions (text normalization, date proximity).

## 3. E2E test journeys

- Authentication: sign in (magic link), sign out, protected routes redirect.
- Item creation: lost report, found report, image upload validation (size/type), validation errors.
- Search and filtering: keyword, type, category, community, location, date, sort, pagination.
- Matching score calculations via seeded data.
- Duplicate match prevention.
- Claim submission and unauthorized claim access (403).
- Claim approval by moderator; rejection; cancellation.
- Recovery confirmation (mark returned).
- Community isolation (user cannot see restricted community listings without membership).
- Role escalation prevention (user cannot set own role to admin).
- Listing expiration (expired status not shown as active).
- Deletion (soft delete, own data deletion).
- Mobile responsiveness at 360, 390, 768, 1024, 1440px.
- Complete journey: lose report → found report → match → claim → approve → return confirmation.

## 4. Accessibility tests

- WCAG 2.2 AA contrast on key pages.
- Keyboard navigation (Tab order, focus visible).
- Form labels and validation messages.
- Dialog/trap focus.
- Touch targets ≥ 44px.
- Reduced motion.

## 5. Security tests

- Unauthorized access to private claim details (403).
- Role escalation attempts.
- Upload validation (oversized, wrong file type).
- Public endpoints do not return private fields.
- RLS bypass attempts via client.

## 6. Commands

- `pnpm test:unit` — vitest
- `pnpm test:e2e` — playwright
- `pnpm test:a11y` — axe/playwright
- `pnpm lint` — eslint
- `pnpm typecheck` — tsc noEmit

## 7. Rule

Do not disable failing tests to achieve a successful build. Fix verified defects.
## 8. Recovery and release verification

The default browser suite checks public pages across five viewport widths and includes an axe project. Install Chromium first with the Playwright installer. The production build reports route sizes.

Run the transactional database suite against a disposable Supabase database after applying the migrations.

```bash
psql "$FOUNDIT_LOCAL_DATABASE_URL" -v ON_ERROR_STOP=1 -f tests/database/workflow.sql
```

The suite runs as real PostgreSQL roles, simulates Auth subject claims, and rolls back its records. An embedded PostgreSQL run can use minimal Auth and Storage schemas. Such a run covers RLS and SQL but does not cover Supabase service endpoints.

Run the authenticated browser test with a disposable local Supabase instance. Export NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in the test process. The test creates confirmed accounts and a community, then removes its data.

```bash
FOUNDIT_RUN_RECOVERY=1 npm run test:e2e -- --project recovery
```

The test exercises reporting, match alerts, private evidence, approval, and confirmation from two browser sessions. Check email delivery and the Auth callback separately with the local mail inbox.
