import Link from 'next/link'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ListingCard } from '@/components/listing-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { publicClient } from '@/lib/backend'
import { listItems } from '../../../lib/items'
import { uuidSchema } from '../../../lib/validations'

export default async function Browse({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : ''
  const type = params.type === 'lost' || params.type === 'found' ? params.type : undefined
  const community = uuidSchema.safeParse(params.community).data
  const category = typeof params.category === 'string' ? params.category.slice(0, 100) : ''
  const pageNumber = typeof params.page === 'string' ? Number(params.page) : 1
  const page = Number.isSafeInteger(pageNumber) ? Math.min(Math.max(pageNumber, 1), 500) : 1
  const client = await publicClient()
  const [result, communityResult] = client ? await Promise.all([
    listItems(client, { q, type, category, page, community }),
    client.from('communities').select('id, name').order('name'),
  ]) : [null, null]
  const items = result?.data?.items ?? []
  const filterParams = new URLSearchParams({ q, type: type ?? '', category, community: community ?? '' })

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="mb-6 font-heading text-2xl font-bold">Browse listings</h1>
        <form className="mb-6 grid gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-2"><Label htmlFor="q">Search listings</Label><Input id="q" name="q" defaultValue={q} maxLength={100} placeholder="Keywords, colour, brand..." /></div>
          <div className="space-y-2"><Label htmlFor="type">Report type</Label>
            <select id="type" name="type" defaultValue={type ?? ''} className="block h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="">All</option><option value="lost">Lost</option><option value="found">Found</option>
            </select>
          </div>
          <div className="space-y-2"><Label htmlFor="category">Category</Label><Input id="category" name="category" defaultValue={category} maxLength={100} placeholder="e.g. Electronics" /></div>
          <div className="space-y-2"><Label htmlFor="community">Community</Label>
            <select id="community" name="community" defaultValue={community ?? ''} className="block h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="">All communities</option>
              {communityResult?.data?.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </div>
          <Button type="submit" className="min-h-11 self-end">Search</Button>
        </form>
        {!result || result.error ? <p role="status">Listings are temporarily unavailable.</p> : (
          <>
            {items.length === 0 && <p>No listings match your search.</p>}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => <ListingCard key={item.id} id={item.id} title={item.title} type={item.type}
                category={item.category} location={item.approximate_location} date={item.date_lost_or_found} status={item.status}
                community={communityResult?.data?.find(({ id }) => id === item.community_id)?.name} />)}
            </div>
            <nav aria-label="Listing pages" className="mt-5 flex gap-4">
              {page > 1 && <Link href={`?${filterParams}&page=${page - 1}`} className="p-2 underline">Previous page</Link>}
              {(result.data?.total ?? 0) > page * 20 && page < 500 && (
                <Link href={`?${filterParams}&page=${page + 1}`} className="p-2 underline">Next page</Link>
              )}
            </nav>
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
