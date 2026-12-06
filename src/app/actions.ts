'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { Database } from '../../supabase/gen/types'
import { createServerClient } from '../../lib/supabase'
import { submitClaim, decideClaim } from '../../lib/claims'
import { markNotificationRead } from '../../lib/notifications'
import { updateItem, deleteItem } from '../../lib/items'
import { itemReportSchema, signinSchema, uuidSchema } from '../../lib/validations'

async function authenticated() {
  const client = await createServerClient()
  const { data: { user } } = await client.auth.getUser()
  if (!user) redirect('/signin')
  return { client, user }
}

export async function signInAction(_state: string, form: FormData) {
  const parsed = signinSchema.safeParse({ email: form.get('email') })
  if (!parsed.success) return 'Enter a valid email address.'
  const origin = process.env.NEXT_PUBLIC_SITE_URL
  if (!origin || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return 'Sign-in is unavailable until the service is configured.'
  }
  const client = await createServerClient()
  const { error } = await client.auth.signInWithOtp({
    email: parsed.data.email,
    options: { emailRedirectTo: new URL('/auth/callback', origin).toString() },
  })
  return error ? 'Unable to send a sign-in link. Try again later.' : 'Check your email for a sign-in link.'
}

export async function signOutAction() {
  const { client } = await authenticated()
  await client.auth.signOut()
  redirect('/')
}

async function detectImage(file: Blob) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const ascii = new TextDecoder().decode(bytes)
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg'
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)) return 'image/png'
  if (ascii.startsWith('RIFF') && ascii.slice(8, 12) === 'WEBP') return 'image/webp'
  return null
}

export async function reportAction(form: FormData) {
  const { client, user } = await authenticated()
  const parsed = itemReportSchema.safeParse(Object.fromEntries(form))
  const privateDetails = z.string().max(2000).safeParse(form.get('private_details') ?? '')
  const imagePaths = z.array(z.string().refine((path) => {
    const parts = path.split('/')
    return parts.length === 2 && parts[0] === user.id && uuidSchema.safeParse(parts[1]).success
  })).max(5).safeParse(form.getAll('upload'))
  if (!parsed.success || !privateDetails.success || !imagePaths.success) {
    return { error: 'Check the required fields and length limits.' }
  }

  const paths = [...new Set(imagePaths.data)]
  const bucket = client.storage.from('item-images')
  for (const path of paths) {
    const { data: image, error } = await bucket.download(path)
    if (error || !image) return { error: 'An uploaded image could not be loaded. Try again.' }
    const mime = await detectImage(image)
    if (!image.size || image.size > 5 * 1024 * 1024 || !mime) {
      return { error: 'Use valid JPEG, PNG, or WebP images under 5 MB each.' }
    }
  }

  const { data, error } = await client.rpc('report_item', {
    p_item: parsed.data, p_private_details: privateDetails.data, p_images: paths,
  }).single<Database['public']['Tables']['items']['Row']>()
  if (error || !data) {
    return { error: 'The report could not be saved. Check your community and try again.' }
  }

  revalidatePath('/')
  revalidatePath('/browse')
  redirect(`/items/${data.id}`)
}

export async function submitClaimAction(_state: string, form: FormData) {
  const { client } = await authenticated()
  const result = await submitClaim(client, Object.fromEntries(form))
  if (result.error) return result.error.message
  redirect('/dashboard')
}

export async function decideClaimAction(_state: string, form: FormData) {
  const { client, user } = await authenticated()
  const result = await decideClaim(client, String(form.get('claim_id')), Object.fromEntries(form), user.id)
  if (result.error) return result.error.message
  revalidatePath('/dashboard')
  return 'Claim updated.'
}

export async function markReadAction(form: FormData) {
  const { client, user } = await authenticated()
  const id = uuidSchema.safeParse(form.get('id'))
  if (!id.success) return
  const result = await markNotificationRead(client, id.data, user.id)
  if (result.error) throw new Error('Notification could not be marked as read.')
  revalidatePath('/dashboard')
}

export async function reportAbuseAction(_state: string, form: FormData) {
  const { client, user } = await authenticated()
  const reason = z.string().trim().min(5).max(2000).safeParse(form.get('reason'))
  const id = uuidSchema.safeParse(form.get('target'))
  const kind = z.enum(['listing', 'claim']).safeParse(form.get('kind'))
  if (!reason.success || !id.success || !kind.success) return 'Enter a valid reason for the report.'
  const { error } = await client.from('moderation_reports').insert({
    reporter_id: user.id, reason: reason.data,
    ...(kind.data === 'listing' ? { reported_item_id: id.data } : { reported_claim_id: id.data }),
  })
  return error ? 'The report could not be submitted.' : 'Report submitted for review.'
}

export async function reviewReportAction(_state: string, form: FormData) {
  const { client, user } = await authenticated()
  const id = uuidSchema.safeParse(form.get('id'))
  const status = z.enum(['reviewed', 'dismissed']).safeParse(form.get('status'))
  if (!id.success || !status.success) return 'Invalid review.'
  const { data, error } = await client.from('moderation_reports')
    .update({ status: status.data, reviewed_by: user.id }).eq('id', id.data).eq('status', 'open')
    .select('id').maybeSingle()
  if (error || !data) return 'This report could not be updated.'
  revalidatePath('/moderation')
  return 'Review saved.'
}

export async function manageItemAction(_state: string, form: FormData) {
  const { client, user } = await authenticated()
  const id = uuidSchema.safeParse(form.get('id'))
  if (!id.success) return 'Invalid listing.'
  if (form.get('status') === 'deleted') {
    const result = await deleteItem(client, id.data, user.id, false)
    if (result.error) return 'The listing could not be removed.'
  } else {
    const status = z.enum(['resolved', 'unavailable']).safeParse(form.get('status'))
    const fields = form.get('status') === 'edit'
      ? Object.fromEntries(['title', 'description', 'approximate_location'].map((key) => [key, form.get(key)]))
      : { status: status.data }
    if (form.get('status') !== 'edit' && !status.success) return 'Invalid listing status.'
    const result = await updateItem(client, id.data, fields, user.id, false)
    if (result.error) return 'The listing could not be updated.'
  }
  revalidatePath('/dashboard')
  return 'Listing updated.'
}

export async function updateProfileAction(_state: string, form: FormData) {
  const { client, user } = await authenticated()
  const name = z.string().trim().max(100).safeParse(form.get('full_name'))
  if (!name.success) return 'Enter a display name of up to 100 characters.'
  const { error } = await client.from('profiles').update({ full_name: name.data || null }).eq('id', user.id)
  if (error) return 'The profile could not be saved.'
  revalidatePath('/dashboard')
  return 'Profile updated.'
}

export async function assignRoleAction(_state: string, form: FormData) {
  const { client, user } = await authenticated()
  const id = uuidSchema.safeParse(form.get('profile_id'))
  const role = z.enum(['user', 'moderator', 'administrator']).safeParse(form.get('role'))
  if (!id.success || !role.success || id.data === user.id) return 'Select another account and a valid role.'
  const { data: actor } = await client.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (actor?.role !== 'administrator') return 'Administrator access required.'
  const { data, error } = await client.from('profiles').update({ role: role.data }).eq('id', id.data).select('id').maybeSingle()
  if (error || !data) return 'The role could not be updated.'
  revalidatePath('/moderation')
  return 'Role updated.'
}
