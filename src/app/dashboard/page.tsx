import Link from 'next/link'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ActionForm } from '@/components/action-form'
import { AbuseForm } from '@/components/abuse-form'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { requireSession } from '@/lib/backend'
import { decideClaimAction, manageItemAction, markReadAction, signOutAction, updateProfileAction } from '../actions'
import { listNotifications } from '../../../lib/notifications'

export default async function DashboardPage() {
  const { client, user } = await requireSession()
  const [reports, claims, notifications, membership, profile] = await Promise.all([
    client.from('items').select('id, title, type, status, description, approximate_location').eq('reporter_id', user.id)
      .neq('status', 'deleted').order('created_at', { ascending: false }).limit(100),
    client.from('claims').select('*').order('created_at', { ascending: false }).limit(100),
    listNotifications(client, user.id),
    client.from('community_memberships').select('community_id').eq('user_id', user.id).eq('role', 'moderator'),
    client.from('profiles').select('role, full_name').eq('id', user.id).maybeSingle(),
  ])
  if (reports.error || claims.error || notifications.error || membership.error || profile.error) {
    throw new Error('The dashboard could not be loaded.')
  }
  const claimItems = claims.data.length
    ? await client.from('items').select('id, title, reporter_id, community_id, safe_handover_location, status')
      .in('id', [...new Set(claims.data.map((claim) => claim.item_id))])
    : null
  const admin = profile.data?.role === 'administrator'
  const moderates = new Set(membership.data.map(({ community_id }) => community_id))

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-heading text-2xl font-bold">Dashboard</h1>
          <div className="flex items-center gap-3">
            {(admin || moderates.size > 0) && <Link href="/moderation" className="text-primary underline">Moderation</Link>}
            <form action={signOutAction}><Button variant="outline" type="submit">Sign out</Button></form>
          </div>
        </div>
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Profile</h2>
          <ActionForm action={updateProfileAction}>
            <Label htmlFor="full_name">Display name</Label>
            <input id="full_name" name="full_name" defaultValue={profile.data?.full_name ?? ''} maxLength={100}
              className="block min-h-11 w-full max-w-md rounded-md border border-input px-2" />
            <Button type="submit" variant="outline">Save profile</Button>
          </ActionForm>
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Your reports</h2>
          {reports.data.length === 0 && <p>You have no reports yet.</p>}
          {reports.data.map((item) => (
            <article key={item.id} className="space-y-2 rounded-xl border border-border bg-surface p-4">
              <h3><Link className="font-semibold text-primary underline" href={`/items/${item.id}`}>{item.title}</Link></h3>
              <p className="capitalize">{item.type} · {item.status}</p>
              <ActionForm action={manageItemAction}>
                <input name="id" type="hidden" value={item.id} />
                <div className="flex flex-wrap gap-2">
                  {item.status === 'active' && <Button type="submit" variant="outline" name="status" value="resolved">Resolve listing</Button>}
                  <Button type="submit" variant="outline" name="status" value="deleted">Remove listing</Button>
                </div>
              </ActionForm>
              {item.status === 'active' && <details>
                <summary className="cursor-pointer py-2">Edit listing</summary>
                <ActionForm action={manageItemAction}>
                  <input name="id" type="hidden" value={item.id} />
                  <Label htmlFor={`title-${item.id}`}>Title</Label>
                  <input id={`title-${item.id}`} name="title" defaultValue={item.title} required minLength={2} maxLength={200}
                    className="block min-h-11 w-full rounded-md border border-input px-2" />
                  <Label htmlFor={`location-${item.id}`}>Approximate location</Label>
                  <input id={`location-${item.id}`} name="approximate_location" defaultValue={item.approximate_location} required maxLength={200}
                    className="block min-h-11 w-full rounded-md border border-input px-2" />
                  <Label htmlFor={`description-${item.id}`}>Description</Label>
                  <textarea id={`description-${item.id}`} name="description" defaultValue={item.description} required minLength={5} maxLength={5000}
                    className="block min-h-24 w-full rounded-md border border-input p-2" />
                  <Button type="submit" variant="outline" name="status" value="edit">Save listing</Button>
                </ActionForm>
              </details>}
            </article>
          ))}
        </section>
        <section className="space-y-3" id="claims">
          <h2 className="text-xl font-semibold">Ownership claims</h2>
          {claims.data.length === 0 && <p>You have no ownership claims to review or track.</p>}
          {claims.data.map((claim) => {
            const item = claimItems?.data?.find(({ id }) => id === claim.item_id)
            const claimant = claim.claimant_id === user.id
            const canReview = !claimant && Boolean(admin || item?.reporter_id === user.id || (item && moderates.has(item.community_id)))
            const canCancel = (claimant || canReview) && ['pending', 'rejected'].includes(claim.status)
            const pending = canReview && claim.status === 'pending'
            const canConfirm = canReview && claim.status === 'approved'
            return (
              <article key={claim.id} className="space-y-3 rounded-xl border border-border bg-surface p-4">
                <h3 className="font-semibold">{item?.title ?? 'Ownership claim'}</h3>
                <p>{claim.status === 'completed' ? 'Returned' : claim.status[0].toUpperCase() + claim.status.slice(1)}</p>
                {claim.returned_at && <p>Return recorded on {claim.returned_at.slice(0, 10)}.</p>}
                {['approved', 'completed'].includes(claim.status) && item?.safe_handover_location && (
                  <p>Safe handover location {item.safe_handover_location}</p>
                )}
                <details><summary className="cursor-pointer py-2">Private evidence</summary>
                  <p className="whitespace-pre-wrap break-words">{claim.identifying_details}</p>
                  {claim.evidence_notes && <p className="whitespace-pre-wrap break-words">{claim.evidence_notes}</p>}
                  {claim.decision_reason && <p className="whitespace-pre-wrap break-words">{claim.decision_reason}</p>}
                </details>
                {(pending || canCancel || canConfirm) && <ActionForm action={decideClaimAction}>
                  <input type="hidden" name="claim_id" value={claim.id} />
                  {pending && <div className="space-y-2">
                    <Label htmlFor={`decision-${claim.id}`}>Decision reason (optional)</Label>
                    <input id={`decision-${claim.id}`} name="decision_reason" maxLength={1000} className="block min-h-11 w-full rounded-md border px-2" />
                  </div>}
                  <div className="flex flex-wrap gap-2">
                    {pending && item?.status === 'active' && <Button type="submit" name="status" value="approved">Approve claim</Button>}
                    {pending && <Button type="submit" name="status" value="rejected" variant="outline">Reject claim</Button>}
                    {canCancel && <Button type="submit" name="status" value="cancelled" variant="outline">Cancel claim</Button>}
                    {canConfirm && <Button type="submit" name="status" value="completed">Confirm item returned</Button>}
                  </div>
                </ActionForm>}
                <AbuseForm id={claim.id} kind="claim" />
              </article>
            )
          })}
        </section>
        <section className="space-y-3" id="notifications">
          <h2 className="text-xl font-semibold">Notifications</h2>
          {!notifications.data?.notifications.length && <p>You have no notifications yet.</p>}
          {notifications.data?.notifications.map((notice) => (
            <article key={notice.id} className="space-y-2 rounded-xl border border-border bg-surface p-4">
              <h3 className="font-semibold">{notice.title}{notice.read ? '' : ' · Unread'}</h3>
              <p>{notice.body}</p>
              {notice.link && /^\/(items\/[a-f0-9-]+|dashboard)$/.test(notice.link) && <Link className="mr-3 text-primary underline" href={notice.link}>View details</Link>}
              {!notice.read && (
                <form action={markReadAction} className="inline-block">
                  <input type="hidden" name="id" value={notice.id} />
                  <Button type="submit" size="sm" variant="outline">Mark as read</Button>
                </form>
              )}
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  )
}
