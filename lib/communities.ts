import { createServerClient } from './supabase'

export async function listCommunities(supabase: Awaited<ReturnType<typeof createServerClient>>) {
  const { data, error } = await supabase.from('communities').select('*').order('name')
  if (error) return { error: { code: 'server', message: error.message }, communities: null }
  return { data: { communities: data ?? [] }, error: null }
}

export async function getCommunity(supabase: Awaited<ReturnType<typeof createServerClient>>, id: string) {
  const { data, error } = await supabase.from('communities').select('*').eq('id', id).single()
  if (error) return { error: { code: 'not_found', message: 'Community not found' }, community: null }
  return { data: { community: data }, error: null }
}
