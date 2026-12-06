import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AbuseForm } from '@/components/abuse-form'
import { publicClient } from '@/lib/backend'
import { uuidSchema } from '../../../../lib/validations'
import { listItemMatches } from '../../../../lib/matches'

export default async function ItemDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const id = uuidSchema.safeParse((await params).id).data
  if (!id) notFound()
  const client = await publicClient()
  if (!client) notFound()
  const { data: item, error } = await client.from('items').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  if (!item || item.status === 'deleted') notFound()
  const [matches, images, community] = await Promise.all([
    listItemMatches(client, id),
    client.from('item_images').select('storage_path').eq('item_id', id).eq('is_public', true).limit(5),
    client.from('communities').select('name').eq('id', item.community_id).maybeSingle(),
  ])
  const relatedIds = matches.map((match) => match.lost_item_id === id ? match.found_item_id : match.lost_item_id)
  const [related, signed] = await Promise.all([
    relatedIds.length ? client.from('items').select('id, title').eq('status', 'active').in('id', relatedIds) : null,
    images.data?.length ? client.storage.from('item-images').createSignedUrls(images.data.map((image) => image.storage_path), 300) : null,
  ])
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8">
        <Link className="text-primary underline" href="/browse">Back to browse</Link>
        <div className="space-y-2">
          <div className="flex gap-2"><Badge>{item.type === 'lost' ? 'Lost' : 'Found'}</Badge><Badge variant="outline">{item.status}</Badge></div>
          <h1 className="break-words font-heading text-3xl font-bold">{item.title}</h1>
        </div>
        {signed?.data?.some(({ signedUrl }) => signedUrl) && <div className="grid gap-4 sm:grid-cols-2">
          {signed.data.map(({ path, signedUrl }, index) => signedUrl && (
            <picture key={path}><img src={signedUrl} alt={`${item.title}, photo ${index + 1}`} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-contain" /></picture>
          ))}
        </div>}
        <dl className="grid gap-4 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2">
          {Object.entries({
            Category: item.category, Location: item.approximate_location, Date: item.date_lost_or_found ?? 'Unknown',
            Colour: item.colour, Brand: item.brand, Community: community.data?.name, 'Safe handover location': item.safe_handover_location,
          }).map(([label, value]) => value && <div key={label}><dt className="font-semibold">{label}</dt><dd className="break-words">{value}</dd></div>)}
        </dl>
        <section><h2 className="mb-2 font-semibold">Description</h2><p className="whitespace-pre-wrap break-words">{item.description}</p></section>
        <section>
          <h2 className="mb-2 font-semibold">Possible matches</h2>
          {related?.data?.length ? <ul className="space-y-2">{relatedIds.map((relatedId) => {
            const listing = related.data.find((row) => row.id === relatedId)
            return listing && <li key={listing.id}><Link href={`/items/${listing.id}`} className="text-primary underline">{listing.title}</Link></li>
          })}</ul> : <p>No matches available to view.</p>}
        </section>
        {item.status === 'active' && <Button asChild>
          {item.type === 'found' ? <Link href={`/claims/${id}`}>Claim this item</Link> : <Link href="/report/found">Report a found item</Link>}
        </Button>}
        <AbuseForm id={id} kind="listing" />
      </main>
      <Footer />
    </div>
  )
}
