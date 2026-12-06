import { redirect } from 'next/navigation'
import { createServerClient } from '../../lib/supabase'

export async function publicClient() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null
  return createServerClient()
}

export async function requireSession() {
  const client = await publicClient()
  if (!client) redirect('/signin')
  const { data: { user } } = await client.auth.getUser()
  if (!user) redirect('/signin')
  return { client, user }
}
