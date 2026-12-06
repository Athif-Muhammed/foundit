import { z } from 'zod'

export const uuidSchema = z.string().uuid()

export const itemReportSchema = z.object({
  title: z.string().min(2).max(200),
  category: z.string().min(1).max(100),
  description: z.string().min(5).max(5000),
  colour: z.string().min(1).max(50),
  brand: z.string().max(100).optional().nullable(),
  approximate_location: z.string().min(1).max(200),
  community_id: z.string().uuid(),
  date_lost_or_found: z.union([z.string().date(), z.string().datetime()]).optional(),
  approximate_time: z.string().max(50).optional().nullable(),
  type: z.enum(['lost', 'found']),
  safe_handover_location: z.string().max(200).optional().nullable(),
  images: z.array(z.string().uuid()).max(5).optional(),
})

export const itemUpdateSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  category: z.string().min(1).max(100).optional(),
  description: z.string().min(5).max(5000).optional(),
  colour: z.string().min(1).max(50).optional(),
  brand: z.string().max(100).optional().nullable(),
  approximate_location: z.string().min(1).max(200).optional(),
  date_lost_or_found: z.union([z.string().date(), z.string().datetime()]).optional(),
  approximate_time: z.string().max(50).optional().nullable(),
  status: z.enum(['active', 'resolved', 'expired', 'unavailable']).optional(),
  safe_handover_location: z.string().max(200).optional().nullable(),
})

export const claimSubmitSchema = z.object({
  item_id: z.string().uuid(),
  identifying_details: z.string().trim().min(5).max(2000),
  evidence_notes: z.string().max(2000).optional().nullable(),
})

export const claimDecideSchema = z.object({
  status: z.enum(['approved', 'rejected', 'cancelled', 'completed']),
  decision_reason: z.string().max(1000).optional().nullable(),
})

export const communitySchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().max(1000).optional().nullable(),
  public_identifier: z.string().min(2).max(100),
  approximate_location: z.string().max(200).optional().nullable(),
  visibility: z.enum(['public', 'restricted']),
})

export const signinSchema = z.object({
  email: z.string().email(),
})

export type ItemReportInput = z.infer<typeof itemReportSchema>
export type ItemUpdateInput = z.infer<typeof itemUpdateSchema>
export type ClaimSubmitInput = z.infer<typeof claimSubmitSchema>
export type ClaimDecideInput = z.infer<typeof claimDecideSchema>
export type CommunityInput = z.infer<typeof communitySchema>
export type SigninInput = z.infer<typeof signinSchema>
