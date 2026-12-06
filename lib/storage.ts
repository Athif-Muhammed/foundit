import { createServiceRoleClient } from './supabase'

export async function getSignedImageUrl(storagePath: string) {
  const supabase = createServiceRoleClient()
  const { data, error } = await supabase.storage.from('item-images').createSignedUrl(storagePath, 60 * 60)
  if (error) return { error: { code: 'server', message: error.message }, url: null }
  return { data: { url: data.signedUrl }, error: null }
}
