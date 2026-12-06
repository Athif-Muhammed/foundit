# FoundIt — Security Model

## 1. Principles

- All user input is untrusted.
- Authorization enforced on the server and in the database (RLS), never solely via hidden UI controls.
- Service-role credentials never exposed to the client.
- Public data separated from private ownership verification data.
- No exact residential addresses, private contact info, or sensitive ownership evidence exposed publicly.
- No unsafe meetings between strangers encouraged; safe handover guidance provided.

## 2. Controls

| Control | Implementation |
|---|---|
| Input validation | Zod schemas at every Server Action entrypoint; field-level errors |
| Authentication | Supabase Auth (email magic links, optional Google); sessions server-side |
| Authorization | Server Action session checks + Supabase RLS policies on every table |
| Role enforcement | profiles.role set only by administrators; users cannot self-escalate |
| RLS | Enabled on profiles, communities, memberships, items, images, private details, claims, matches, notifications, reports, audit logs |
| Rate limiting | Middleware/edge config on auth and write endpoints |
| Upload validation | Max 5MB per image; types jpeg/png/webp only; metadata stripped where supported |
| Storage | Protected private storage; signed URLs where required; public bucket only for approved listing images |
| XSS / UGC | Safe rendering of user-generated content; no dangerouslySetInnerHTML; CSP headers |
| Security headers | CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, HSTS (production) |
| Abuse reporting | moderation_reports table; review workflow |
| Deletion | Account and listing deletion; soft deletes where referential integrity needed |
| Retention | Documented retention policy; deleted data purged per schedule |

## 3. Private data handling

- `item_private_details` stored separately from `items`, accessible only to reporter, community moderators, administrators.
- Claims' identifying details visible only to claimant, item reporter, moderators, administrators.
- No private evidence in notifications, logs, or public APIs.
- Audit logs record actor and action but not private evidence content.

## 4. Known limitations

- Email magic links depend on email deliverability; no SMS fallback.
- Image metadata stripping dependent on storage/edge function support; validate on upload as fallback.
- Matching engine is deterministic heuristic, not proof of ownership; human review required.
- Community isolation relies on correct RLS configuration; tested regularly.
- No end-to-end encryption; Supabase platform security applies at rest/in transit.

## 5. Security review

Required before Phase 4 integration and before any production deployment. Includes RLS policy audit, role escalation tests, upload validation tests, and penetration review of public inputs.
## 6. Release controls and verification

Use AUDIT.md for verified controls and rollout gaps. The existing migration 001 permitted clients to supply actor IDs and assign themselves privileged roles. Audit legacy profile roles and community memberships before deploying the follow-up migrations. The rollout also requires managed Auth email, configured rate limits, backup/restore verification, and retention policies.
