import type { createServerClient } from './supabase'
import { claimSubmitSchema, claimDecideSchema, uuidSchema } from './validations'
import type { Database } from '../supabase/gen/types'

type Claim = Database['public']['Tables']['claims']['Row']
type Client = Awaited<ReturnType<typeof createServerClient>>

export async function submitClaim(supabase: Client, input: unknown) {
  const parsed = claimSubmitSchema.safeParse(input)
  if (!parsed.success) return { error: { code: 'validation', message: 'Invalid claim', fields: parsed.error.flatten().fieldErrors } }
  const { data, error } = await supabase.rpc('claim_submit', {
    p_item_id: parsed.data.item_id,
    p_identifying_details: parsed.data.identifying_details,
    p_evidence_notes: parsed.data.evidence_notes ?? null,
  })
  if (error) return { error: claimError(error.code) }
  return { data: { claim: data as Claim }, error: null }
}

export async function decideClaim(supabase: Client, claimId: string, input: unknown, reviewerId: string) {
  const parsed = claimDecideSchema.safeParse(input)
  if (!parsed.success || !uuidSchema.safeParse(claimId).success) {
    return { error: { code: 'validation', message: 'Invalid decision' } }
  }
  const { error } = await supabase.rpc('claim_decide', {
    p_claim_id: claimId, p_status: parsed.data.status, p_reviewed_by: reviewerId,
    p_decision_reason: parsed.data.decision_reason ?? null,
  })
  if (error) return { error: claimError(error.code) }
  return { data: { ok: true }, error: null }
}

function claimError(code: string) {
  switch (code) {
    case '42501': return { code: 'forbidden', message: 'You do not have access to perform this claim action.' }
    case '23505': return { code: 'conflict', message: 'The item already has a claim in progress or a recorded return.' }
    case '22023': return { code: 'validation', message: 'The claim details or requested status are invalid.' }
    default: return { code: 'server', message: 'The claim could not be saved.' }
  }
}

export const claimStatuses = ['pending', 'approved', 'rejected', 'cancelled', 'completed'] as const
export function validateClaimTransition(from: string, to: string) {
  const allowed: Record<string, string[]> = {
    pending: ['approved', 'rejected', 'cancelled'], approved: ['completed'], rejected: ['cancelled'], cancelled: [], completed: [],
  }
  return allowed[from]?.includes(to) ?? false
}
