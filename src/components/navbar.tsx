import Link from 'next/link'
import { Button } from '@/components/ui/button'

const links = [
  { href: '/browse', label: 'Browse' },
  { href: '/report/lost', label: 'Report lost' },
  { href: '/report/found', label: 'Report found' },
  { href: '/dashboard', label: 'Dashboard' },
]

export function Navbar() {
  return (
    <header className="border-b border-border bg-background">
      <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-1 px-4 py-2">
        <Link href="/" className="mr-3 py-3 font-heading text-lg font-bold">FoundIt</Link>
        <div className="flex flex-wrap gap-1">
          {links.map(({ href, label }) => (
            <Button key={href} variant="ghost" className="min-h-11 px-2" asChild><Link href={href}>{label}</Link></Button>
          ))}
        </div>
      </nav>
    </header>
  )
}
