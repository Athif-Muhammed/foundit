import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'

const migration = readFileSync(
  new URL('../supabase/migrations/001_initial_schema.sql', import.meta.url),
  'utf8'
)

const tables = [
  'profiles', 'communities', 'community_memberships', 'items', 'item_images',
  'item_private_details', 'claims', 'matches', 'notifications',
  'moderation_reports', 'audit_logs',
]

describe('security boundary: schema + RLS', () => {
  it('creates all required tables', () => {
    for (const table of tables) expect(migration).toContain(`create table ${table} (`)
  })
  it('enables RLS on every table', () => {
    for (const table of tables) expect(migration).toContain(`alter table ${table} enable row level security`)
  })
  it('defines policies for every table', () => {
    const policyTables = new Set()
    const policyRegex = /create policy (\w+) on (\w+)\s/g
    let m
    while ((m = policyRegex.exec(migration))) policyTables.add(m[2])
    for (const table of tables) expect(policyTables.has(table), `missing policy for ${table}`).toBe(true)
  })
  it('defines check constraints for item type/status', () => {
    expect(migration).toContain("check (type in ('lost','found'))")
    expect(migration).toContain("check (status in ('active','resolved','expired','deleted','unavailable'))")
  })
  it('defines check constraints for claims status, communities visibility, profiles role', () => {
    expect(migration).toContain("check (status in ('pending','approved','rejected','cancelled','completed'))")
    expect(migration).toContain("check (visibility in ('public','restricted'))")
    expect(migration).toContain("check (role in ('user','moderator','administrator'))")
  })
  it('defines unique indexes preventing duplicates', () => {
    expect(migration).toContain('unique (lost_item_id, found_item_id)')
    expect(migration).toContain('unique (community_id, user_id)')
    expect(migration).toContain("where status = 'approved'")
  })
  it('uses ON DELETE CASCADE on dependent tables', () => {
    expect(migration).toContain('references items on delete cascade')
    expect(migration).toContain('references profiles on delete cascade')
    expect(migration).toContain('references communities on delete cascade')
  })
  it('seeds a campus community without personal data', () => {
    expect(migration).toContain("'main-campus'")
    expect(migration).toContain('public_identifier')
    expect(migration).not.toMatch(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
  })
  it('creates the public item-images storage bucket and policies', () => {
    expect(migration).toContain("('item-images', 'item-images', true)")
    expect(migration).toContain('storage_item_images_public_read')
    expect(migration).toContain('storage_item_images_insert_auth')
  })
  it('defines the transactional claim_decide function', () => {
    expect(migration).toContain('create or replace function public.claim_decide')
    expect(migration).toContain('language plpgsql security definer')
  })
  it('does not expose service-role credentials or real personal data', () => {
    expect(migration).not.toMatch(/SUPABASE_SERVICE_ROLE_KEY/)
    expect(migration).not.toMatch(/sk_live|sk_test/)
  })
})
