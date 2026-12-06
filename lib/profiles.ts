import { createServerClient } from './supabase'

export async function upsertProfile(supabase: Awaited<ReturnType<typeof createServerClient>>, userId: string, updates: { full_name?: string; email?: string }) {
  const { data, error } = await supabase.from('profiles').upsert({ id: userId, ...updates }).select('id, full_name, role, created_at, updated_at').single()
  if (error) return { error: { code: 'server', message: error.message }, profile: null }
  return { data: { profile: data }, error: null }
}

export async function setRole(supabase: Awaited<ReturnType<typeof createServerClient>>, userId: string, role: 'user' | 'moderator' | 'administrator', actorRole: string) {
  if (actorRole !== 'administrator') return { error: { code: 'forbidden', message: 'Only administrators can assign roles' } }
  const { data, error } = await supabase.from('profiles').update({ role }).eq('id', userId).select('id, full_name, role, created_at, updated_at').single()
  if (error) return { error: { code: 'server', message: error.message }, profile: null }
  return { data: { profile: data }, error: null }
}
