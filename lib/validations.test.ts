import { describe, it, expect } from 'vitest'
import {
  itemReportSchema, claimSubmitSchema, claimDecideSchema,
  communitySchema, signinSchema,
} from './validations'

describe('Zod validation schemas', () => {
  it('accepts a valid item report', () => {
    const result = itemReportSchema.safeParse({
      title: 'Lost keys', category: 'Keys', description: 'Car keys with fob',
      colour: 'black', approximate_location: 'Main Building',
      community_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', type: 'lost',
    })
    expect(result.success).toBe(true)
  })
  it('rejects item report missing required fields', () => {
    expect(itemReportSchema.safeParse({ title: 'x' }).success).toBe(false)
  })
  it('rejects item title too short', () => {
    const result = itemReportSchema.safeParse({
      title: 'x', category: 'Keys', description: 'Car keys with fob', colour: 'black',
      approximate_location: 'Main Building', community_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', type: 'lost',
    })
    expect(result.success).toBe(false)
  })
  it('accepts a valid claim submission', () => {
    expect(claimSubmitSchema.safeParse({
      item_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', identifying_details: 'Red scratch near the latch',
    }).success).toBe(true)
  })
  it('rejects claim with too-short identifying details', () => {
    expect(claimSubmitSchema.safeParse({ item_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', identifying_details: 'ab' }).success).toBe(false)
  })
  it('accepts valid claim decisions', () => {
    for (const status of ['approved', 'rejected', 'cancelled', 'completed']) {
      expect(claimDecideSchema.safeParse({ status }).success).toBe(true)
    }
  })
  it('rejects invalid claim status', () => {
    expect(claimDecideSchema.safeParse({ status: 'archived' }).success).toBe(false)
  })
  it('accepts a valid community', () => {
    expect(communitySchema.safeParse({ name: 'Main Campus', public_identifier: 'main-campus', visibility: 'public' }).success).toBe(true)
  })
  it('rejects community with short public identifier', () => {
    expect(communitySchema.safeParse({ name: 'X', public_identifier: 'a', visibility: 'public' }).success).toBe(false)
  })
  it('accepts a valid signin email', () => {
    expect(signinSchema.safeParse({ email: 'user@example.com' }).success).toBe(true)
  })
  it('rejects invalid signin email', () => {
    expect(signinSchema.safeParse({ email: 'not-an-email' }).success).toBe(false)
  })
})
