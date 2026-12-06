# FoundIt — API Contracts

All mutating operations are Next.js Server Actions. Public reads use Server Components with Supabase RLS. No separate REST API is planned; if one is added later it follows these contracts.

## 1. Authentication

- POST /api/auth/signin (magic link email) — Supabase Auth
- POST /api/auth/signout
- GET /api/auth/user — current session profile

## 2. Items

### GET /items (browse)
Query params: q, type (lost|found), category, community, location, date_from, date_to, sort (relevance|recency), page, page_size.
Response: list of public listing summaries (id, title, category, colour, brand, approximate_location, date, status, community), total count. No private fields.

### GET /items/[id]
Response: public item details + safe public images. 404 if deleted/unavailable and not authorized.

### POST /items (report lost or found)
Body (Zod): title, category, description, colour, brand?, approximate_location, community_id, date, time?, images (file refs), safe_handover_location? (found), private_details (separate insert).
Auth required. Returns created item id.

### PATCH /items/[id]
Auth required. Reporter or moderator/admin. Updatable: title, description, colour, brand, location, date, status (active→resolved/expired), images.

### DELETE /items/[id]
Auth required. Reporter or moderator/admin. Soft delete (status=deleted).

## 3. Claims

### POST /claims
Body: item_id, identifying_details (private), evidence_notes?. Auth required. Returns claim id.

### PATCH /claims/[id]
Body: status (approved|rejected|cancelled), decision_reason?. Auth required: item reporter, community moderator, administrator. Transactional with item status update. Prevent duplicate approved claims per item.

### GET /claims/[id]
Auth required: claimant, item reporter, moderators, administrators. Private evidence included only for authorized viewers.

## 4. Communities

### GET /communities
Public list: id, name, description, public_identifier, approximate_location, visibility.

### POST /communities | PATCH | DELETE
Administrator only.

## 5. Notifications

### GET /notifications
Authenticated user's notifications. Mark read endpoint.

## 6. Moderation (admin/moderator)

### GET /admin/reports (abuse reports)
### PATCH /admin/reports/[id] (review/dismiss)
### GET /admin/audit-logs (administrator only)
### GET /admin/stats (administrator only — aggregates, no personal data)

## 7. Validation

All inputs validated with Zod at Server Action entrypoint. Reject invalid with field-level errors. Rate limiting applied at middleware or edge config.

## 8. Error format

{ error: { code, message, fields? } }

HTTP status: 400 validation, 401 unauthenticated, 403 unauthorized, 404 not found, 429 rate limited, 500 server error.
## 9. Implemented workflow

The current UI calls Server Actions and uses authenticated Supabase sessions. The claim form is at /claims/[item-id], and claim review and recovery are on /dashboard. The claim RPCs derive or verify the caller through auth.uid(). Return confirmation is submitted as a transition to completed after approval. The dashboard also lists notifications and marks individual alerts read.
