# FoundIt release audit

## Design and accessibility

- Replaced fixture-driven listings, hard-coded communities, and inert controls with server-backed reads and form actions. Added empty states, field labels, visible status text, keyboard focus, and 44 px primary button targets.
- Removed third-party runtime font requests. The interface uses the system sans-serif stack and preserves the existing color palette.
- Chromium smoke coverage spans public pages at 360, 390, 768, 1024, and 1440 px. Axe checks cover the public home, browse, sign-in, privacy, and safety pages. Keyboard coverage verifies sign-in focus order.
- Signed-in screens, assistive-technology testing, and non-Chromium engines require additional verification before release.

## Security

- Claim writes use authenticated PostgreSQL RPCs. Evidence reads use row-level security. Claim submission derives the actor from the session, and decisions verify the actor and claim transition with the item locked. Return records preserve review details.
- Restricted listings and image metadata follow membership and reporter visibility. PostgreSQL owns match and notification writes. Recipients can update only the read flag on their own alerts.
- Image objects are private. Owners upload to their own paths. Report publication validates size and header signatures. The app signs visible image URLs for five minutes. Previously issued signed URLs remain valid for their lifetime.
- Browser responses include HSTS in production, framing restrictions, MIME sniffing protection, and a referrer policy. The CSP covers framing, object embeds, and base URLs. A stricter script policy and application-wide abuse throttling remain rollout work.
- The SQL workflow checks actor spoofing, private evidence, direct writes, cross-community moderation, role escalation, notification integrity, and recovery. The embedded PostgreSQL runtime uses minimal Auth and Storage schemas. It exercises the migration SQL and RLS.
- Review existing moderator and administrator assignments before upgrading any database that was reachable under migration 001.

## Performance

- Public listing reads paginate with stable ordering. Dashboard queries are parallel and capped. Images are signed in one request and loaded lazily. Browsing filters on title, category, and approximate location, with latest results first.
- A candidate index narrows matching by community, report type, category, and location. A transaction lock serializes matching per community.
- Production latency, Core Web Vitals, and database plans under realistic traffic require a representative deployment. Substring search and transaction-serialized matching merit profiling at that scale.

## Release gates

- Run authenticated browser recovery against disposable Supabase. Verify magic-link delivery, storage uploads and signed URLs, and the moderation console.
- Validate migrations against a staging copy before applying them to a populated database.
- Configure Auth email delivery and callback allowlists, abuse throttling, and retention.
- Bootstrap the first administrator and assign community moderation membership with trusted database tooling. The admin console shows recent accounts, role changes, active listing counts, and recorded returns. Broader analytics, realtime delivery, automatic listing expiration, and orphaned-upload cleanup are pending.

## Verification results

- ESLint, TypeScript, and the production build passed. The build reported 103 kB of shared first-load JavaScript and 153 kB for each report route.
- Vitest passed all 56 unit tests.
- Playwright passed all 60 default tests. The separate accessibility run passed all six tests.
- All four migrations, the transactional recovery and access-control SQL, and two successive demo-seed runs passed in embedded PostgreSQL.
- The dependency audit reported zero known vulnerabilities after applying patched packages.
- Authenticated browser recovery, real magic-link delivery, real object delivery, and production performance remain unverified in this workspace.
