"use client";

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'

const links = [
  { href: '/browse', label: 'Browse' },
  { href: '/report/lost', label: 'Report lost' },
  { href: '/report/found', label: 'Report found' },
  { href: '/dashboard', label: 'Dashboard' },
]

export function Navbar() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-xs">
      <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-1">
          <Link
            href="/"
            className="mr-3 flex min-h-11 items-center gap-2 rounded-lg px-1 font-heading text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
              F
            </span>
            <span>FoundIt</span>
          </Link>
          {links.map(({ href, label }) => {
            const active = pathname === href || pathname?.startsWith(`${href}/`)
            return (
              <Button
                key={href}
                variant="ghost"
                className={`min-h-11 px-3 ${active ? 'bg-muted text-primary font-medium' : ''}`}
                asChild
              >
                <Link href={href} aria-current={active ? 'page' : undefined}>{label}</Link>
              </Button>
            )
          })}
        </div>
        <Button variant="outline" className="min-h-11 px-4" asChild>
          <Link href="/signin" aria-current={pathname === '/signin' ? 'page' : undefined}>Sign in</Link>
        </Button>
      </nav>
    </header>
  )
}
