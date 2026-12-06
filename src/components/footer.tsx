import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface pt-10 pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center text-primary-foreground text-xs font-heading font-semibold">
              F
            </div>
            <span className="font-heading font-semibold text-lg">FoundIt</span>
          </div>
          <nav className="flex items-center gap-6 text-sm text-secondary-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <Link href="/browse" className="hover:text-foreground transition-colors">
              Browse
            </Link>
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link href="/safety" className="hover:text-foreground transition-colors">
              Safety
            </Link>
          </nav>
        </div>
        <p className="mt-6 text-xs text-secondary-foreground text-center">
          FoundIt &mdash; Lost something? Let&rsquo;s find it.
        </p>
      </div>
    </footer>
  );
}
