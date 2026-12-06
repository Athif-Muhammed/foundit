import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ActionForm } from '@/components/action-form'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { requireSession } from '@/lib/backend'
import { submitClaimAction } from '@/app/actions'
import { uuidSchema } from '../../../../lib/validations'

export default async function ClaimPage({ params }: { params: Promise<{ id: string }> }) {
  const id = uuidSchema.safeParse((await params).id).data
  const { client, user } = await requireSession()
  if (!id) notFound()
  const { data: item, error } = await client.from('items').select('title, reporter_id')
    .eq('id', id).eq('type', 'found').eq('status', 'active').maybeSingle()
  if (error) throw error
  if (!item || item.reporter_id === user.id) notFound()
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-4 px-4 py-8">
        <Link href={`/items/${id}`} className="text-primary underline">Back to listing</Link>
        <h1 className="font-heading text-2xl font-bold">Claim {item.title}</h1>
        <p>Provide identifying details only the owner would know. The reporter and authorized moderators can review your details.</p>
        <ActionForm action={submitClaimAction} className="rounded-xl border border-border bg-surface p-4">
          <input type="hidden" name="item_id" value={id} />
          <Label htmlFor="identifying_details">Private identifying details</Label>
          <Textarea id="identifying_details" name="identifying_details" required minLength={5} maxLength={2000} rows={4} />
          <Label htmlFor="evidence_notes">Additional evidence (optional)</Label>
          <Textarea id="evidence_notes" name="evidence_notes" maxLength={2000} rows={3} />
          <Button type="submit">Submit claim</Button>
        </ActionForm>
        <Link href="/safety" className="text-primary underline">Safe handover guidance</Link>
      </main>
      <Footer />
    </div>
  )
}
