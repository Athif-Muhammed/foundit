# FoundIt — Decisions and Tradeoffs

## 1. Supabase as backend (chosen)
Reason: integrated PostgreSQL, Auth, Storage, Realtime; RLS for authorization; Vercel-compatible. Avoids building custom auth/API infrastructure.
Tradeoff: vendor lock-in; mitigated by service layer abstraction.

## 2. Next.js App Router + Server Actions (chosen)
Reason: server-side data fetching and mutations align with server-side authorization preference; reduces client bundle.
Tradeoff: learning curve; form handling via Server Actions.

## 3. shadcn/ui (chosen)
Reason: copy/paste components, full control, accessible primitives, Tailwind-native.
Tradeoff: requires customization to build FoundIt identity (done per DESIGN.md).

## 4. Deterministic matching, no paid AI (chosen)
Reason: per PRD non-goals; cost control; transparency; auditable scores.
Tradeoff: lower recall than ML; mitigated by human review and configurable thresholds.

## 5. Private details in separate table (chosen)
Reason: clean separation of public listing data from sensitive ownership evidence; simpler RLS.
Tradeoff: additional join when both needed by authorized viewer.

## 6. Soft delete for items (chosen)
Reason: referential integrity for claims, matches, audit logs; recovery possible.
Tradeoff: storage cost; purged per retention policy.

## 7. No testimonials / statistics on homepage (chosen)
Reason: avoids fabricating social proof; aligns with PRD.
Tradeoff: less initial social proof; addressed via clear value proposition.

## 8. Email magic links + optional Google (chosen)
Reason: no password management; simple onboarding for campus users.
Tradeoff: email deliverability dependency; no SMS fallback in MVP.

## 9. Vitest + Playwright (chosen)
Reason: per stack; Vitest fast unit, Playwright realistic E2E incl. accessibility and screenshots.

## 10. Single campus community to start (chosen)
Reason: scope control; architecture community_id-ready for expansion.
Tradeoff: multi-community features (membership rules) built but lightly tested initially.

## Phase 3–6 implementation decisions

- PostgreSQL generates matches inside report creation. Exact normalized category and approximate location checks fit the text-only schema. Radius matching and sibling taxonomies require structured metadata.
- Approving a claim resolves its found listing. A separate confirmation records when the item was returned. The claimant can resolve their lost report from the dashboard.
- Claim and match notifications commit alongside state changes. Match replay preserves existing suggestions and alerts.
- Browser uploads go directly to private Storage. Report publication verifies images and stores image links and private details transactionally.
- Public and dashboard reads use the session client and RLS. Authenticated browser tests use disposable accounts on local Supabase.
