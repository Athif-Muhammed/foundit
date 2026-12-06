# FoundIt — Product Requirements Document (PRD)

## 1. Overview

FoundIt is a community-powered lost-and-found platform that connects people who lose belongings with people who find them. Initial target: colleges and campuses. Architecture supports additional communities without major rewrites.

Tagline: Lost something? Let's find it.

## 2. Goals

- Fast, simple, trustworthy, accessible, mobile-first experience.
- Safe separation of public listing data from private ownership verification details.
- Deterministic matching without paid AI services.
- Secure claim workflow with role-based authorization.
- No testimonials, recovery statistics, or user counts invented or displayed.

## 3. Non-goals (out of scope for MVP)

- Paid AI/ML matching services.
- Background workers / microservices.
- Real-time chat between users.
- Monetary transactions or rewards.
- Exact residential addresses displayed publicly.

## 4. User roles

| Role | Capabilities |
|---|---|
| Public visitor | Browse approved public listings, search, filter |
| User (authenticated) | Report lost/found items, submit claims, manage own reports, view notifications |
| Community moderator | Moderate listings and claims within their community, review abuse reports |
| Platform administrator | Community management, user moderation, audit logs, cross-community oversight |

Users cannot grant themselves moderator or administrator privileges.

## 5. Core features

### 5.1 Homepage
- Logo + navigation, headline, supporting description, prominent search field.
- Primary action: I lost something. Secondary action: I found something.
- Community selection.
- Recent lost and found listings.
- How it works, privacy and safety info, minimal footer.

### 5.2 Browse page
- Keyword search, lost/found filter, category filter, community filter, approximate location filter, date filter.
- Sort by relevance or recency. Pagination or incremental loading.
- Responsive listing cards. Empty, loading, error states.
- No private item information exposed in results.

### 5.3 Item reporting (lost and found flows)
- Shared reusable components for both flows.
- Fields: title, category, description, colour, brand (when applicable), approximate location, community, date and approximate time, optional images, private identifying information, safe handover location (found items).
- Public vs private information separated. Serial numbers, complete ID numbers, private evidence, and personal contact details are not public.
- Validation and image previews. Simple and fast.

### 5.4 Item details
- Title, safe public images, category, approximate location, date, status, public description, possible matching listings, claim/contact action, share action, report inappropriate listing action.
- Handle deleted, expired, resolved, and unavailable listings.

### 5.5 Smart matching engine
- Weighted scoring: category 30, location 25, date proximity 20, description 15, colour/brand 10.
- Compare active lost vs active found items within community/location boundaries.
- Normalized text, category constraints, PostgreSQL text similarity.
- Missing attributes must not produce false positives.
- Prevent duplicate match records. Notifications for meaningful new matches.
- Threshold: 75 points for strong potential matches. Configurable and documented calibration.
- Matching never auto-approves ownership.

### 5.6 Ownership claims
- Verified users submit ownership claims with private identifying details.
- Evidence visible only to authorized parties. Reporters and moderators review claims.
- Statuses: pending, approved, rejected, cancelled, completed.
- Approval does not automatically mean returned. Require confirmation before marking returned.
- Prevent unauthorized access to private claim information. Safe handover guidance. Report suspicious claims.
- No private evidence in notifications, logs, or public APIs.

### 5.7 Authentication
- Public browsing allowed without auth.
- Auth required for reporting, claiming, managing reports.
- Supabase Auth: email magic links, optional Google sign-in.
- Server-side and database authorization policies enforced.

### 5.8 Community system
- Multiple community spaces: name, description, public identifier, approximate location, visibility, moderators, associated listings.
- Public and restricted communities with explicit membership rules.
- Begin with a single configurable campus community.

### 5.9 User dashboard
- My lost reports, my found reports, my claims, potential matches, notifications, resolved items, profile and privacy settings.
- Update permitted info, close reports, delete own data subject to retention requirements.

### 5.10 Administration
- Protected moderation interface: listing moderation, abuse reports, suspicious claims, community management, user moderation, audit logs, basic aggregate statistics.
- Restricted to authorized roles. Record moderation actions.

## 6. Acceptance criteria

| # | Criterion |
|---|---|
| A1 | Unauthenticated users can browse and search public listings. |
| A2 | Authenticated users can report a lost item and a found item end-to-end. |
| A3 | Private ownership evidence is never visible on public pages or APIs. |
| A4 | Matching engine scores deterministic pairs; no duplicates; threshold 75 default. |
| A5 | Claim statuses transition only through permitted states. |
| A6 | Moderators cannot escalate themselves to administrator. |
| A7 | All forms meet WCAG 2.2 AA contrast and keyboard navigation. |
| A8 | Pages render without horizontal overflow at 360, 390, 768, 1024, 1440px. |
| A9 | Automated tests exist for auth, CRUD, search, matching, claims, deletion, mobile. |
| A10 | No failing tests are disabled to achieve a passing build. |

## 7. Metrics (post-launch, not displayed publicly)

- Items reported vs resolved.
- Match rate (matches per reported item).
- Claim approval rate.
- Moderation action volume.

## 8. Out of scope

- Paid services, AI matching, real-time chat, payments, phone/SMS auth.