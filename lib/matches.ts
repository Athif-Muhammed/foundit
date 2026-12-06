import type { createServerClient, createServiceRoleClient } from './supabase'

export async function runMatchingForCommunity(
  supabase: ReturnType<typeof createServiceRoleClient>,
  communityId: string
) {
  const { data, error } = await supabase.rpc('match_items', { p_community_id: communityId })
  if (error) return { error: { code: 'server', message: error.message } }
  return { data: { inserted: Number(data) }, error: null }
}

export async function listItemMatches(supabase: Awaited<ReturnType<typeof createServerClient>>, itemId: string) {
  const { data, error } = await supabase.from('matches').select('lost_item_id, found_item_id, score')
    .or(`lost_item_id.eq.${itemId},found_item_id.eq.${itemId}`)
    .order('score', { ascending: false }).order('id').limit(20)
  if (error) throw error
  return data ?? []
}

export { computeScore, matchScore, isStrongMatch, isWeakMatch, MATCH_THRESHOLD_STRONG, MATCH_THRESHOLD_WEAK } from './matching'
