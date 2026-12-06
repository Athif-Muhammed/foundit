# FoundIt — Database Schema

## 1. Tables

### profiles
- id (uuid, PK, references auth.users)
- full_name (text)
- email (text)
- role (text, default 'user': user | moderator | administrator)
- created_at (timestamptz)
- updated_at (timestamptz)

### communities
- id (uuid, PK)
- name (text)
- description (text)
- public_identifier (text, unique) — e.g. "main-campus"
- approximate_location (text)
- visibility (text: public | restricted)
- created_at, updated_at

### community_memberships
- id (uuid, PK)
- community_id (FK communities)
- user_id (FK profiles)
- role (text: member | moderator)
- created_at
- unique (community_id, user_id)

### items
- id (uuid, PK)
- reporter_id (FK profiles)
- community_id (FK communities)
- title (text)
- category (text)
- description (text, public)
- colour (text)
- brand (text, nullable)
- approximate_location (text)
- date_lost_or_found (date)
- approximate_time (text, nullable)
- type (text: lost | found)
- status (text: active | resolved | expired | deleted | unavailable)
- safe_handover_location (text, nullable — found items)
- created_at, updated_at, expires_at (timestamptz)

### item_images
- id (uuid, PK)
- item_id (FK items, cascade delete)
- storage_path (text)
- is_public (boolean)
- created_at

### item_private_details
- id (uuid, PK)
- item_id (FK items, unique, cascade delete)
- serial_number (text, nullable)
- id_number (text, nullable)
- owner_contact (text, nullable)
- identifying_marks (text, nullable)
- other_evidence (text, nullable)
- updated_at

### claims
- id (uuid, PK)
- item_id (FK items)
- claimant_id (FK profiles)
- claim_type (text: ownership)
- identifying_details (text) — private claimant evidence
- evidence_notes (text, nullable)
- status (text: pending | approved | rejected | cancelled | completed)
- reviewed_by (FK profiles, nullable)
- reviewed_at (timestamptz, nullable)
- decision_reason (text, nullable)
- created_at, updated_at

### matches
- id (uuid, PK)
- lost_item_id (FK items)
- found_item_id (FK items)
- score (integer)
- category_score, location_score, date_score, description_score, colour_brand_score (integer)
- created_at
- unique (lost_item_id, found_item_id) — prevent duplicates

### notifications
- id (uuid, PK)
- user_id (FK profiles)
- type (text: match | claim_new | claim_status | recovery | expiration)
- title (text)
- body (text)
- read (boolean, default false)
- link (text, nullable)
- created_at

### moderation_reports
- id (uuid, PK)
- reporter_id (FK profiles)
- reported_item_id (FK items, nullable)
- reported_claim_id (FK claims, nullable)
- reported_user_id (FK profiles, nullable)
- reason (text)
- status (text: open | reviewed | dismissed)
- reviewed_by (FK profiles, nullable)
- created_at

### audit_logs
- id (uuid, PK)
- actor_id (FK profiles, nullable)
- action (text)
- target_type (text)
- target_id (text)
- metadata (jsonb, nullable)
- created_at

## 2. Constraints and indexes

- Foreign keys with ON DELETE CASCADE where appropriate (item_images, item_private_details, matches, notifications).
- `unique (lost_item_id, found_item_id)` on matches.
- `unique (community_id, user_id)` on community_memberships.
- Check constraints: items.type in (lost, found); items.status in (active, resolved, expired, deleted, unavailable); claims.status in (pending, approved, rejected, cancelled, completed); communities.visibility in (public, restricted); profiles.role in (user, moderator, administrator).
- Indexes: items(community_id, status), items(type, status), items(community_id, type, status), claims(item_id), claims(status), notifications(user_id, read), matches(lost_item_id), matches(found_item_id), item_images(item_id).

## 3. Row-level security (RLS)

Enable RLS on all tables. Policies:

- items: public read where status='active'; authenticated insert own; update own reports; moderators/admin update within community.
- item_images: public read for public images; insert by item reporter; delete by reporter/moderator/admin.
- item_private_details: read only by reporter, moderators of community, administrators; insert/update by reporter.
- claims: read by claimant, item reporter, community moderators, administrators; insert by authenticated claimant; update status by moderators/administrators.
- profiles: public read basic fields; update own; admin manages roles.
- communities: public read; moderators/admin manage.
- community_memberships: public read; members read own; moderators/admin manage within community.
- notifications: read own; insert by system/service role.
- moderation_reports: read by reporter, moderators/admin; insert by authenticated.
- audit_logs: read by administrators; insert by system/service role.

Never expose service-role credentials on the client.

## 4. State transitions

Item status: active → resolved | expired | deleted | unavailable. Once deleted/unavailable, not reactive.
Claim status: pending → approved | rejected | cancelled. Approved → completed (return confirmed). Rejected → cancelled allowed. Completed is terminal.

Claim approval + item resolution must be transactional. Prevent multiple approved claims per item (unique partial index on claims where status='approved' per item, or application-level transaction check).

## 5. Migrations

Numbered SQL migrations in `supabase/migrations/`. Each migration reversible where practical. Seed: one configurable campus community (no real personal data).
## 6. Workflow migrations

- 002 adds transactional matching, secured claim RPCs, recipient-only notification read updates, and return actor and time. Missing event dates can be stored as null. An item lock serializes submission and decisions for the same listing.
- 003 adds the report RPC, private Storage policies, approved claimant handover access, and moderation review auditing.
- 004 adds explicit grants, private profile email access restrictions, new-account profile provisioning, and audit logs for role changes.

The item reporter, community moderator, or administrator can review another user's claim. Claimants can cancel their own pending or rejected claim. The item becomes resolved at approval. A later authorized decision records the return on the claim. Use soft removal for listings to preserve workflow records.
