import { createServerClient } from './supabase'
import { itemReportSchema, itemUpdateSchema } from './validations'
import type { Database } from '../supabase/gen/types'

type Item = Database['public']['Tables']['items']['Row']
type ItemInsert = Database['public']['Tables']['items']['Insert']

export async function listItems(supabase: Awaited<ReturnType<typeof createServerClient>>, filters?: {
  q?: string
  type?: 'lost' | 'found'
  category?: string
  community?: string
  page?: number
  pageSize?: number
}) {
  const page = filters?.page ?? 1
  const pageSize = Math.min(filters?.pageSize ?? 20, 50)
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  let query = supabase.from('items').select('*', { count: 'exact' }).eq('status', 'active')
  if (filters?.type) query = query.eq('type', filters.type)
  if (filters?.category) query = query.ilike('category', `%${filters.category}%`)
  if (filters?.community) query = query.eq('community_id', filters.community)
  if (filters?.q) {
    const pattern = `%${filters.q.replace(/[%_\\]/g, '\\$&')}%`
    const literal = JSON.stringify(pattern)
    query = query.or(`title.ilike.${literal},category.ilike.${literal},approximate_location.ilike.${literal}`)
  }
  query = query.order('created_at', { ascending: false }).order('id').range(from, to)
  const { data, error, count } = await query
  if (error) return { error: { code: 'server', message: error.message }, items: null, total: 0 }
  return { data: { items: (data ?? []) as Item[], total: count ?? 0 }, error: null }
}

export async function getItem(supabase: Awaited<ReturnType<typeof createServerClient>>, id: string) {
  const { data, error } = await supabase.from('items').select('*').eq('id', id).single()
  if (error) return { error: { code: 'not_found', message: 'Item not found' }, item: null }
  return { data: { item: data as Item }, error: null }
}

export async function reportItem(supabase: Awaited<ReturnType<typeof createServerClient>>, input: unknown, reporterId: string) {
  const parsed = itemReportSchema.safeParse(input)
  if (!parsed.success) {
    return { error: { code: 'validation', message: 'Invalid item report', fields: parsed.error.flatten().fieldErrors } }
  }
  const insert: ItemInsert = {
    reporter_id: reporterId, community_id: parsed.data.community_id, title: parsed.data.title,
    category: parsed.data.category, description: parsed.data.description, colour: parsed.data.colour,
    brand: parsed.data.brand ?? null, approximate_location: parsed.data.approximate_location,
    date_lost_or_found: parsed.data.date_lost_or_found ?? null,
    approximate_time: parsed.data.approximate_time ?? null, type: parsed.data.type, status: 'active',
    safe_handover_location: parsed.data.safe_handover_location ?? null,
  }
  const { data, error } = await supabase.from('items').insert(insert).select().single()
  if (error) return { error: { code: 'server', message: error.message }, item: null }
  return { data: { item: data as Item }, error: null }
}

export async function updateItem(supabase: Awaited<ReturnType<typeof createServerClient>>, id: string, input: unknown, userId: string, isModeratorOrAdmin: boolean) {
  const parsed = itemUpdateSchema.safeParse(input)
  if (!parsed.success) return { error: { code: 'validation', message: 'Invalid update', fields: parsed.error.flatten().fieldErrors } }
  const { data: existing } = await supabase.from('items').select('reporter_id').eq('id', id).single()
  if (!existing) return { error: { code: 'not_found', message: 'Item not found' }, item: null }
  if (existing.reporter_id !== userId && !isModeratorOrAdmin) return { error: { code: 'forbidden', message: 'Not authorized' }, item: null }
  const { data, error } = await supabase.from('items').update(parsed.data).eq('id', id).select().single()
  if (error) return { error: { code: 'server', message: error.message }, item: null }
  return { data: { item: data as Item }, error: null }
}

export async function deleteItem(supabase: Awaited<ReturnType<typeof createServerClient>>, id: string, userId: string, isModeratorOrAdmin: boolean) {
  const { data: existing } = await supabase.from('items').select('reporter_id').eq('id', id).single()
  if (!existing) return { error: { code: 'not_found', message: 'Item not found' } }
  if (existing.reporter_id !== userId && !isModeratorOrAdmin) return { error: { code: 'forbidden', message: 'Not authorized' } }
  const { error } = await supabase.from('items').update({ status: 'deleted' }).eq('id', id)
  if (error) return { error: { code: 'server', message: error.message } }
  return { data: { ok: true } }
}

export const activeStatuses = ['active', 'resolved', 'expired', 'deleted', 'unavailable'] as const
export function validateItemTransition(from: string, to: string) {
  if (!activeStatuses.some((status) => status === to)) return false
  if (from === 'deleted' || from === 'unavailable') return false
  return true
}
