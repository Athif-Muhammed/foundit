import { describe, it, expect } from 'vitest'
import {
  computeScore, matchScore, isStrongMatch, isWeakMatch, isNoMatch,
  isMatchCandidate, compatibleCommunity, MATCH_THRESHOLD_STRONG, MATCH_THRESHOLD_WEAK,
} from './matching'

type Item = Parameters<typeof matchScore>[0]

function item(overrides: Partial<Item> = {}): Item {
  return {
    id: '00000000-0000-0000-0000-000000000000',
    community_id: 'c1',
    type: 'lost',
    category: 'Keys',
    approximate_location: 'Main Building',
    date_lost_or_found: '2026-01-10',
    colour: 'black',
    brand: 'Yale',
    description: 'car keys with fob',
    status: 'active',
    title: 'Lost keys',
    reporter_id: 'reporter',
    approximate_time: null,
    safe_handover_location: null,
    created_at: '2026-01-10T00:00:00Z',
    updated_at: '2026-01-10T00:00:00Z',
    expires_at: null,
    ...overrides,
  }
}

describe('matching engine', () => {
  it('exact match scores 100', () => {
    const a = item({ id: 'a', type: 'lost' })
    const b = item({ id: 'b', type: 'found', community_id: 'c1' })
    expect(computeScore(a, b)).toBe(100)
  })

  it('different categories -> category factor 0', () => {
    const a = item({ id: 'a', type: 'lost', category: 'Keys' })
    const b = item({ id: 'b', type: 'found', category: 'Textbook', community_id: 'c1' })
    const parts = matchScore(a, b)
    expect(parts.category_score).toBe(0)
    expect(computeScore(a, b)).toBeLessThan(100)
  })

  it('keeps tied candidates and excludes dissimilar, distant, and inactive alternatives', () => {
    const lost = item({ id: 'lost' })
    const candidates = [
      item({ id: 'match-a', type: 'found' }),
      item({ id: 'match-b', type: 'found' }),
      item({ id: 'unrelated', type: 'found', category: 'Books' }),
      item({ id: 'distant', type: 'found', approximate_location: 'Other Building' }),
      item({ id: 'inactive', type: 'found', status: 'expired' }),
      item({ id: 'missing location', type: 'found', approximate_location: '   ' }),
    ]
    expect(candidates.filter((found) => isMatchCandidate(lost, found))
      .map((found) => [found.id, computeScore(lost, found)]))
      .toEqual([['match-a', 100], ['match-b', 100]])
  })

  it('different communities -> not a candidate', () => {
    const a = item({ id: 'a', type: 'lost', community_id: 'c1' })
    const b = item({ id: 'b', type: 'found', community_id: 'c2' })
    expect(isMatchCandidate(a, b)).toBe(false)
    expect(compatibleCommunity(a, b)).toBe(false)
  })

  it('same type (lost/lost) -> not a candidate', () => {
    const a = item({ id: 'a', type: 'lost' })
    const b = item({ id: 'b', type: 'lost', community_id: 'c1' })
    expect(isMatchCandidate(a, b)).toBe(false)
  })

  it('missing attributes score 0 for that factor, no false positive', () => {
    const a = item({ id: 'a', type: 'lost', colour: '', brand: null, description: '', date_lost_or_found: null })
    const b = item({ id: 'b', type: 'found', colour: 'black', brand: 'Yale', description: 'car keys', date_lost_or_found: '2026-01-10', community_id: 'c1' })
    const parts = matchScore(a, b)
    expect(parts.colour_brand_score).toBe(0)
    expect(parts.description_score).toBe(0)
    expect(parts.date_score).toBe(0)
    // category + location only = 30 + 25 = 55 (weak, below strong)
    expect(computeScore(a, b)).toBe(55)
    expect(isStrongMatch(computeScore(a, b))).toBe(false)
  })

  it('threshold boundary 74 vs 75', () => {
    expect(isStrongMatch(74)).toBe(false)
    expect(isStrongMatch(75)).toBe(true)
    expect(isWeakMatch(74)).toBe(true)
    expect(isWeakMatch(75)).toBe(false)
    expect(isNoMatch(49)).toBe(true)
    expect(isNoMatch(50)).toBe(false)
  })

  it('incomplete report missing colour/brand/date still matches on other factors', () => {
    const a = item({ id: 'a', type: 'lost', colour: '', brand: null, date_lost_or_found: null })
    const b = item({ id: 'b', type: 'found', community_id: 'c1' })
    const score = computeScore(a, b)
    expect(score).toBe(30 + 25 + 15) // category + location + description
    expect(isStrongMatch(score)).toBe(false)
  })

  it('same day date = full date score; within 3 days = half; beyond = 0', () => {
    const base = item({ id: 'a', type: 'lost', date_lost_or_found: '2026-01-10', community_id: 'c1' })
    expect(matchScore(base, item({ id: 'b', type: 'found', date_lost_or_found: '2026-01-10', community_id: 'c1' })).date_score).toBe(20)
    expect(matchScore(base, item({ id: 'b', type: 'found', date_lost_or_found: '2026-01-12', community_id: 'c1' })).date_score).toBe(10)
    expect(matchScore(base, item({ id: 'b', type: 'found', date_lost_or_found: '2026-01-14', community_id: 'c1' })).date_score).toBe(0)
  })

  it('description overlap scales score', () => {
    const a = item({ id: 'a', type: 'lost', description: 'red umbrella nylon', community_id: 'c1' })
    const b = item({ id: 'b', type: 'found', description: 'red umbrella', community_id: 'c1' })
    const high = computeScore(a, b)
    const c = item({ id: 'c', type: 'found', description: 'completely unrelated thing', community_id: 'c1' })
    const low = computeScore(a, c)
    expect(high).toBeGreaterThan(low)
  })
})

describe('thresholds', () => {
  it('defaults are 75 strong and 50 weak', () => {
    expect(MATCH_THRESHOLD_STRONG).toBe(75)
    expect(MATCH_THRESHOLD_WEAK).toBe(50)
  })
})
