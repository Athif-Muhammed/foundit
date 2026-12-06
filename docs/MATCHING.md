# FoundIt — Matching Engine Specification

## 1. Overview

Deterministic matching engine. Compares active lost items against active found items within the same community and compatible location bounds. No paid AI services.

## 2. Weighted scoring (100 points total)

| Factor | Weight | Basis |
|---|---|---|
| Category similarity | 30 | Exact normalized category match = full |
| Location similarity | 25 | Same normalized approximate location = full |
| Date proximity | 20 | Same day = full; within 3 days = reduced; beyond = 0 |
| Description similarity | 15 | Jaccard overlap of distinct normalized description tokens, rounded down |
| Colour and brand similarity | 10 | Colour match + brand match (brand optional) |

## 3. Matching rules

- Only active lost vs active found items.
- Same community required (community_id equal).
- Location bounds: items must share a nonempty normalized approximate location. Radius matching requires coordinates.
- Missing attributes must not produce false positives: if a required attribute is absent on either side, its factor scores 0 (no assumption of similarity).
- Category constraint: dissimilar or missing categories exclude the pair.
- Threshold: 75 points = strong potential match (default). Configurable per deployment; documented calibration guidance.
- Prevent duplicate match records: unique constraint on (lost_item_id, found_item_id).
- Matching never auto-approves ownership. Matches are suggestions for human review.

## 4. Score interpretation

- ≥ 75: strong potential match → notify both reporters.
- 50–74: weak potential → surface in "possible matches" on item details, no notification.
- < 50: no match.

The database settings below control production thresholds. Calibration: sample historical reports, tune weights so known pairs score ≥ 75 and unrelated pairs score < 50; revisit quarterly.

## 5. Persistence

- matches table: lost_item_id, found_item_id, score, per-factor scores, created_at.
- Unique index prevents duplicates.
- Re-run matching when new found item is created (compare against active lost items) and when new lost item is created.

## 6. Notifications

- New match ≥ 75 → in-app notification to lost-item reporter and found-item reporter.
- Duplicate notifications suppressed.

## 7. Tests

Unit tests required:
- Exact match scores 100.
- Missing attributes score 0 for that factor, no false positive.
- Different categories → category factor 0.
- Different communities → no match.
- Duplicate match prevention (same pair inserted once).
- Threshold boundary (74 vs 75).
- Incomplete reports (missing colour/brand/date).
- Re-run idempotency.

## 8. Configuration

The database settings foundit.match_threshold_strong and foundit.match_threshold_weak default to 75 and 50. Set them on the deployment database with an authorized SQL session and reconnect the API pool. The weak threshold must be positive and below the strong threshold, which must be at most 100. The independent TypeScript helper reads MATCH_THRESHOLD_STRONG and MATCH_THRESHOLD_WEAK.

Matching runs automatically for new active reports. Authorized service-role callers can replay a community with the match_items RPC. Replay inserts newly eligible pairs. Existing pairs keep their original scores and alerts. Description tokens use ASCII letters and digits, with punctuation treated as a separator.
