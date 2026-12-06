import { describe, it, expect } from 'vitest'
import { validateItemTransition } from './items'
import { validateClaimTransition } from './claims'

describe('item state transitions', () => {
  it('allows active -> resolved | expired | deleted | unavailable', () => {
    for (const to of ['resolved', 'expired', 'deleted', 'unavailable']) expect(validateItemTransition('active', to)).toBe(true)
  })
  it('does not allow transitions out of deleted or unavailable', () => {
    for (const to of ['active', 'resolved']) {
      expect(validateItemTransition('deleted', to)).toBe(false)
      expect(validateItemTransition('unavailable', to)).toBe(false)
    }
  })
  it('rejects unknown statuses', () => expect(validateItemTransition('active', 'archived')).toBe(false)
  )
})

describe('claim state transitions', () => {
  it('allows pending -> approved | rejected | cancelled', () => {
    for (const to of ['approved', 'rejected', 'cancelled']) expect(validateClaimTransition('pending', to)).toBe(true)
  })
  it('allows approved -> completed', () => expect(validateClaimTransition('approved', 'completed')).toBe(true)
  )
  it('allows rejected -> cancelled', () => expect(validateClaimTransition('rejected', 'cancelled')).toBe(true)
  )
  it('does not allow transitions out of completed', () => {
    expect(validateClaimTransition('completed', 'pending')).toBe(false)
    expect(validateClaimTransition('completed', 'approved')).toBe(false)
  })
  it('rejects unknown transitions', () => {
    expect(validateClaimTransition('pending', 'completed')).toBe(false)
    expect(validateClaimTransition('approved', 'rejected')).toBe(false)
  })
})
