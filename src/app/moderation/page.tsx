import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ActionForm } from '@/components/action-form'
import { Button } from '@/components/ui/button'
import { requireSession } from '@/lib/backend'
import { assignRoleAction, reviewReportAction } from '../actions'

export default async function ModerationPage() {
  const { client, user } = await requireSession()
  const [profile, membership] = await Promise.all([
    client.from('profiles').select('role').eq('id', user.id).maybeSingle(),
    client.from('community_memberships').select('id').eq('user_id', user.id).eq('role', 'moderator').limit(1),
  ])
  if (profile.error || membership.error) throw new Error('Unable to check moderation access.')
  const admin = profile.data?.role === 'administrator'
  if (!admin && !membership.data.length) notFound()

  const { data: reports, error } = await client.from('moderation_reports')
    .select('id, reason, reported_item_id, reported_claim_id, created_at')
    .eq('status', 'open').order('created_at').limit(100)
  if (error) throw error
  const [audit, accounts, listings, completed] = admin ? await Promise.all([
    client.from('audit_logs').select('id, action, created_at, target_type').order('created_at', { ascending: false }).limit(50),
    client.from('profiles').select('id, full_name, role').neq('id', user.id).order('created_at', { ascending: false }).limit(50),
    client.from('items').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    client.from('claims').select('id', { count: 'exact', head: true }).eq('status', 'completed'),
  ]) : [null, null, null, null]

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8">
        <h1 className="font-heading text-2xl font-bold">Moderation</h1>
        <section className="space-y-3">
          <h2 className="font-semibold">Open reports</h2>
          {!reports.length && <p>There are no open reports in your queue.</p>}
          {reports.map((report) => (
            <article key={report.id} className="space-y-2 rounded-xl border border-border bg-surface p-4">
              <h3 className="font-semibold">{report.reported_claim_id ? 'Ownership claim' : 'Listing'}</h3>
              <p className="whitespace-pre-wrap break-words">{report.reason}</p>
              {report.reported_item_id && <Link href={`/items/${report.reported_item_id}`} className="text-primary underline">View listing</Link>}
              {report.reported_claim_id && <Link href="/dashboard#claims" className="text-primary underline">Review claims</Link>}
              <ActionForm action={reviewReportAction}>
                <input name="id" type="hidden" value={report.id} />
                <div className="flex flex-wrap gap-2">
                  <Button name="status" value="reviewed" type="submit">Mark reviewed</Button>
                  <Button name="status" value="dismissed" type="submit" variant="outline">Dismiss</Button>
                </div>
              </ActionForm>
            </article>
          ))}
        </section>
        {accounts && <section className="space-y-3">
          <h2 className="font-semibold">Recent accounts</h2>
          <p>Active listings {listings?.count ?? 'unavailable'} · Recorded returns {completed?.count ?? 'unavailable'}</p>
          {accounts.error && <p>The account list could not be loaded.</p>}
          {accounts.data?.map((account) => (
            <article key={account.id} className="rounded-xl border border-border bg-surface p-4">
              <h3 className="break-words font-semibold">{account.full_name || account.id}</h3>
              <ActionForm action={assignRoleAction}>
                <input type="hidden" name="profile_id" value={account.id} />
                <label htmlFor={`role-${account.id}`}>Platform role</label>
                <select id={`role-${account.id}`} name="role" defaultValue={account.role}
                  className="mx-2 min-h-11 rounded-md border border-input px-2">
                  <option value="user">User</option><option value="moderator">Moderator</option>
                  <option value="administrator">Administrator</option>
                </select>
                <Button type="submit" variant="outline">Save role</Button>
              </ActionForm>
            </article>
          ))}
        </section>}
        {audit && <section className="space-y-3">
          <h2 className="font-semibold">Recent audit activity</h2>
          {audit.error ? <p>Audit activity could not be loaded.</p> : (
            <ul>{audit.data.map((record) => <li key={record.id}>{record.created_at.slice(0, 10)} · {record.action} · {record.target_type}</li>)}</ul>
          )}
        </section>}
      </main>
      <Footer />
    </div>
  )
}
