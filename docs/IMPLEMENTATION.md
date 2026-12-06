# FoundIt — Implementation Plan

## Phase 0 — Planning (current)
- [x] Inspect repository and environment
- [x] Create AGENTS.md, README.md, all docs
- [ ] Review documentation consistency
- [ ] Present implementation plan (this doc)

## Phase 1 — Frontend scaffolding
- [ ] Initialize Next.js + TypeScript + Tailwind + shadcn/ui
- [ ] Configure design tokens (CSS variables per DESIGN.md)
- [ ] Build shared components: Button, Input, Card, Badge, Dialog, Sheet, ListingCard, SearchField
- [ ] Homepage per PRD §5.1
- [ ] Browse page with search/filters/sort/pagination per PRD §5.2
- [ ] Lost and found reporting forms (shared components) per PRD §5.3
- [ ] Item details page per PRD §5.4
- [ ] Claim flow per PRD §5.6
- [ ] User dashboard per PRD §5.9
- [ ] Development fixtures labeled clearly (no production mock data)
- [ ] Mobile + desktop screenshot inspection (360, 390, 768, 1024, 1440px)
- [ ] Fix visual defects

## Phase 2 — Backend (Supabase)
- [ ] Supabase project setup, env vars (never commit secrets)
- [ ] Database migrations: profiles, communities, community_memberships, items, item_images, item_private_details, claims, matches, notifications, moderation_reports, audit_logs
- [ ] RLS policies for all tables
- [ ] Supabase Auth: email magic links, optional Google
- [ ] Role assignment (user / moderator / admin) via profiles + admin-only assignment
- [ ] Image storage bucket + validation (size, type, metadata stripping)
- [ ] Service layer: item services, community services, claim services, auth helpers
- [ ] Security boundary tests (role escalation, unauthorized access)
- [ ] Remove/isolate dev fixtures

## Phase 3 — Matching and notifications
- [ ] Deterministic matching engine per MATCHING.md (weights, threshold 75, dedup)
- [ ] Match persistence (matches table, unique constraints)
- [ ] Notification delivery (in-app; email only via verified mechanism)
- [ ] Recovery tracking (claim status transitions, return confirmation)
- [ ] Unit tests for matching engine (ambiguous, incomplete reports)
- [ ] Duplicate match prevention tests

## Phase 4 — Integration
- [ ] Connect frontend flows to real backend services
- [ ] Remove production mock data / fixtures
- [ ] Verify end-to-end: lost report → found report → match → claim → approve → return confirmation
- [ ] Test security boundaries end-to-end

## Phase 5 — Moderation and QA
- [ ] Moderation interface: listing moderation, abuse reports, suspicious claims, community management, user moderation, audit logs, aggregate stats
- [ ] Run `pnpm lint`, `pnpm typecheck`, `pnpm test:unit`, `pnpm test:e2e`, `pnpm test:a11y`
- [ ] Fix verified defects (never disable failing tests)
- [ ] Accessibility audit (WCAG 2.2 AA)

## Phase 6 — Release preparation
- [ ] Complete README, `.env.example`, migration instructions, deployment docs
- [ ] Known limitations documented
- [ ] Realistic demo dataset without real personal information
- [ ] Final security review