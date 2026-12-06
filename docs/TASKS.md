# FoundIt — Tasks

## Phase 0 — Planning (completed)
- [x] Inspect repository and environment
- [x] Create AGENTS.md
- [x] Create README.md
- [x] Create docs/PRD.md
- [x] Create docs/DESIGN.md
- [x] Create docs/ARCHITECTURE.md
- [x] Create docs/IMPLEMENTATION.md
- [x] Create docs/DATABASE.md
- [x] Create docs/API.md
- [x] Create docs/SECURITY.md
- [x] Create docs/MATCHING.md
- [x] Create docs/TESTING.md
- [x] Create docs/TASKS.md
- [x] Create docs/DECISIONS.md
- [x] Create docs/MEMORY.md
- [x] Review documentation consistency
- [x] Present implementation plan

## Phase 1 — Frontend (completed)
- [x] Initialize Next.js + TypeScript + Tailwind project
- [x] Configure design tokens (CSS variables) per DESIGN.md
- [x] Install and configure shadcn/ui components
- [x] Build shared components (Button, Input, Label, Card, Badge, Dialog, Sheet, Separator, ScrollArea, Toast, SearchField)
- [x] Build homepage per PRD §5.1
- [x] Build browse page per PRD §5.2
- [x] Build reporting forms (lost + found) per PRD §5.3
- [x] Build item details page per PRD §5.4
- [x] Build claim flow per PRD §5.6
- [x] Build user dashboard per PRD §5.9
- [x] Build privacy and safety pages
- [x] Playwright screenshot inspection + visual fixes (5/5 tests pass)

## Phase 2 — Backend

- [x] Supabase configuration, migrations, and RLS
- [x] Magic-link callbacks, profiles, roles, and service layer
- [x] Private image storage and upload validation
- [x] SQL security boundary checks
- [ ] Verify Auth and Storage on a disposable Supabase instance

## Phase 3 — Matching and notifications

- [x] Deterministic scoring, persisted pairs, and deduplication
- [x] In-app alerts and recipient-only read tracking
- [x] Private evidence, authorized claim decisions, and return recording
- [x] Ambiguity, incomplete reports, unauthorized access, and replay tests

## Phase 4 — Integration

- [x] Connect reporting, browse, item details, claims, notifications, dashboard, and sign-in
- [x] Remove app imports of fixture data
- [x] Verify the recovery workflow in PostgreSQL
- [ ] Run authenticated browser recovery against Supabase

## Phase 5 — Moderation and QA

- [x] Scoped moderation queue and admin audit view
- [x] Design, accessibility, security, and performance review
- [x] Lint, typecheck, production build, unit, public browser, and axe checks
- [ ] Signed-in accessibility and production-like performance checks
- [x] Recent-account role administration and basic aggregate counts

## Phase 6 — Release preparation

- [x] Environment template, migration and deployment instructions, and local seed
- [x] Document known limitations and release gates
- [ ] Staging Supabase verification and deployment approval
