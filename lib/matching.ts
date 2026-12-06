import type { Database } from '../supabase/gen/types'

type Item = Database['public']['Tables']['items']['Row']
type MatchResult = {
  category_score: number
  location_score: number
  date_score: number
  description_score: number
  colour_brand_score: number
}

const WEIGHTS = {
  category: 30,
  location: 25,
  date: 20,
  description: 15,
  colour_brand: 10,
}

const MATCH_THRESHOLD_STRONG = Number(process.env.MATCH_THRESHOLD_STRONG ?? 75)
const MATCH_THRESHOLD_WEAK = Number(process.env.MATCH_THRESHOLD_WEAK ?? 50)

function normalize(text: string): string {
  return text
    .replace(/[A-Z]/g, (character) => character.toLowerCase())
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function tokens(text: string): Set<string> {
  return new Set(normalize(text).split(' ').filter(Boolean))
}

function sameAttribute(a: string | null, b: string | null): boolean {
  const value = normalize(a ?? '')
  return value !== '' && value === normalize(b ?? '')
}

function categoryScore(a: Item, b: Item): number {
  if (!a.category || !b.category) return 0
  return sameAttribute(a.category, b.category) ? WEIGHTS.category : 0
}

function locationScore(a: Item, b: Item): number {
  if (!a.approximate_location || !b.approximate_location) return 0
  return sameAttribute(a.approximate_location, b.approximate_location) ? WEIGHTS.location : 0
}

function dateScore(a: Item, b: Item): number {
  if (!a.date_lost_or_found || !b.date_lost_or_found) return 0
  const da = new Date(a.date_lost_or_found)
  const db = new Date(b.date_lost_or_found)
  const diffMs = Math.abs(da.getTime() - db.getTime())
  const diffDays = diffMs / (1000 * 60 * 60 * 24)
  if (diffDays === 0) return WEIGHTS.date
  if (diffDays <= 3) return Math.floor(WEIGHTS.date / 2)
  return 0
}

function descriptionScore(a: Item, b: Item): number {
  if (!a.description || !b.description) return 0
  const ta = tokens(a.description)
  const tb = tokens(b.description)
  if (ta.size === 0 || tb.size === 0) return 0
  let intersection = 0
  for (const t of ta) if (tb.has(t)) intersection++
  const union = ta.size + tb.size - intersection
  const jaccard = union === 0 ? 0 : intersection / union
  return Math.floor(WEIGHTS.description * jaccard)
}

function colourBrandScore(a: Item, b: Item): number {
  let score = 0
  if (sameAttribute(a.colour, b.colour)) score += 5
  if (sameAttribute(a.brand, b.brand)) score += 5
  return score
}

export function matchScore(lost: Item, found: Item): MatchResult {
  return {
    category_score: categoryScore(lost, found),
    location_score: locationScore(lost, found),
    date_score: dateScore(lost, found),
    description_score: descriptionScore(lost, found),
    colour_brand_score: colourBrandScore(lost, found),
  }
}

export function computeScore(lost: Item, found: Item): number {
  const parts = matchScore(lost, found)
  return parts.category_score + parts.location_score + parts.date_score + parts.description_score + parts.colour_brand_score
}

export function isStrongMatch(score: number): boolean {
  return score >= MATCH_THRESHOLD_STRONG
}

export function isWeakMatch(score: number): boolean {
  return score >= MATCH_THRESHOLD_WEAK && score < MATCH_THRESHOLD_STRONG
}

export function isNoMatch(score: number): boolean {
  return score < MATCH_THRESHOLD_WEAK
}

export function compatibleCommunity(lost: Item, found: Item): boolean {
  return Boolean(lost.community_id && found.community_id && lost.community_id === found.community_id)
}

export function isMatchCandidate(lost: Item, found: Item): boolean {
  return lost.type === 'lost' && found.type === 'found'
    && lost.status === 'active' && found.status === 'active'
    && compatibleCommunity(lost, found)
    && locationScore(lost, found) > 0 && categoryScore(lost, found) > 0
}

export { MATCH_THRESHOLD_STRONG, MATCH_THRESHOLD_WEAK, WEIGHTS }
