# FoundIt session memory

Phase 1 screens now read and write Supabase through the App Router. Migrations 002–004 add deterministic matches, in-app alerts, claim review, return tracking, profile provisioning, private storage policies, and scoped moderation. The dashboard supports claims, alerts, and listing resolution and removal. Historical Phase 1 fixture data is in the test tree.

The database workflow covers tied suggestions, replay, weak matches, cross-community and unauthorized access, competing claims, approval, and return. See TESTING.md and README.md for checks and setup. Authenticated browser recovery requires disposable Supabase. This workspace has no configured Supabase credentials or working Docker daemon.

See AUDIT.md for rollout gates.

Final local checks passed for lint, TypeScript, the production build, 56 Vitest tests, 60 default Playwright tests, six standalone accessibility checks, and the PostgreSQL recovery and access-control workflow. The dependency audit reported zero known vulnerabilities.
