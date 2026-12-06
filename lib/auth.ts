import { createServerClient } from './supabase'
import { signinSchema } from './validations'

export async function signInWithMagicLink(formData: FormData) {
  const supabase = await createServerClient()
  const raw = Object.fromEntries(formData.entries())
  const parsed = signinSchema.safeParse(raw)
  if (!parsed.success) return { error: { code: 'validation', message: 'Invalid email', fields: parsed.error.flatten().fieldErrors } }
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: { emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || ''}/auth/callback` },
  })
  if (error) return { error: { code: 'auth', message: error.message } }
  return { data: { ok: true } }
}

export async function signOut() {
  const supabase = await createServerClient()
  const { error } = await supabase.auth.signOut()
  if (error) return { error: { code: 'auth', message: error.message } }
  return { data: { ok: true } }
}

export async function getCurrentUser() {
  const supabase = await createServerClient()
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) return { error: { code: 'auth', message: 'Unauthenticated' }, user: null }
  return { data: { user: data.user }, error: null }
}

export async function getProfile(supabase: Awaited<ReturnType<typeof createServerClient>>, userId: string) {
  const { data, error } = await supabase.from('profiles').select('id, full_name, role, created_at, updated_at').eq('id', userId).single()
  if (error) return { error: { code: 'not_found', message: 'Profile not found' }, profile: null }
  return { data: { profile: data }, error: null }
}
