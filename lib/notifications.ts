import { createServerClient } from './supabase'

export async function listNotifications(supabase: Awaited<ReturnType<typeof createServerClient>>, userId: string) {
  const { data, error } = await supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(100)
  if (error) return { error: { code: 'server', message: error.message }, notifications: null }
  return { data: { notifications: data ?? [] }, error: null }
}

export async function markNotificationRead(supabase: Awaited<ReturnType<typeof createServerClient>>, notificationId: string, userId: string) {
  const { data, error } = await supabase.from('notifications').update({ read: true }).eq('id', notificationId).eq('user_id', userId).select('id').maybeSingle()
  if (error) return { error: { code: 'server', message: error.message } }
  if (!data) return { error: { code: 'not_found', message: 'Notification not found' } }
  return { data: { ok: true } }
}

